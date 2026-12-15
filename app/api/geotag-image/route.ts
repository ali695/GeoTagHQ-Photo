import { guard } from '@/lib/rateLimit';
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { contentDisposition } from "@/lib/contentDisposition";
import { z } from "zod";
import piexif from "piexifjs";

// Utility for GPS
function degToDmsRational(degrees: number): [[number, number], [number, number], [number, number]] {
  const d = Math.abs(degrees);
  const deg = Math.floor(d);
  const min = Math.floor((d - deg) * 60);
  const sec = (d - deg - min / 60) * 3600;
  return [
    [deg, 1],
    [min, 1],
    [Math.round(sec * 10000), 10000],
  ];
}

// EXIF dates have no time zone: they are the photo's local time. The browser sends
// "YYYY:MM:DD HH:MM:SS" (or an <input type="datetime-local"> value), which is copied
// field by field. Parsing it with new Date() would shift it into the server's time zone.
function toExifDate(value: string): string | null {
  const m = value.trim().match(/^(\d{4})[:-](\d{2})[:-](\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return null;
  const [, y, mo, d, h, mi, s = '00'] = m;
  if (+mo < 1 || +mo > 12 || +d < 1 || +d > 31 || +h > 23 || +mi > 59 || +s > 59) return null;
  return `${y}:${mo}:${d} ${h}:${mi}:${s}`;
}

// Convert string to UCS-2 byte array for Windows XP tags
function toUCS2ByteArray(str: string): number[] {
  const arr = [];
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    arr.push(code & 0xff);
    arr.push(code >> 8);
  }
  arr.push(0);
  arr.push(0);
  return arr;
}

const SEOSchema = z.object({
  title: z.string().max(120).optional(),
  description: z.string().max(300).optional(),
  keywords: z.string().max(1000).optional(),
  businessName: z.string().max(80).optional(),
  serviceCategory: z.string().max(80).optional(),
  city: z.string().max(80).optional(),
  district: z.string().max(80).optional(),
  country: z.string().max(80).optional(),
  streetAddress: z.string().max(120).optional(),
  postalCode: z.string().max(20).optional(),
  stateRegion: z.string().max(80).optional(),
  countryCode: z.string().max(2).optional(),
  websiteUrl: z.union([z.string().url(), z.literal('')]).optional(),
  schemaMarkup: z.string().max(20000).optional(),
  ogTags: z.string().max(5000).optional(),
  hreflang: z.string().max(5000).optional(),
  semanticClusters: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  const limited = guard(req, 'geotag', 150, 10 * 60 * 1000);
  if (limited) return limited;
  try {
    const formData = await req.formData();
    
    const file = formData.get("file") as File | null;
    const lat = formData.get("lat")?.toString();
    const lng = formData.get("lng")?.toString();
    const make = formData.get("cameraMake")?.toString().slice(0, 100);
    const model = formData.get("cameraModel")?.toString().slice(0, 100);
    const dateTaken = formData.get("dateTaken")?.toString();
    const forceJpgConversion = formData.get("bestCompatibility") === "true";

    // Extract SEO fields
    const seoDataRaw = {
      title: formData.get("title")?.toString() || undefined,
      description: formData.get("description")?.toString() || undefined,
      keywords: formData.get("keywords")?.toString() || undefined,
      businessName: formData.get("businessName")?.toString() || undefined,
      serviceCategory: formData.get("serviceCategory")?.toString() || undefined,
      city: formData.get("city")?.toString() || undefined,
      district: formData.get("district")?.toString() || undefined,
      country: formData.get("country")?.toString() || undefined,
      streetAddress: formData.get("streetAddress")?.toString() || undefined,
      postalCode: formData.get("postalCode")?.toString() || undefined,
      stateRegion: formData.get("stateRegion")?.toString() || undefined,
      countryCode: formData.get("countryCode")?.toString() || undefined,
      websiteUrl: formData.get("websiteUrl")?.toString() || undefined,
      schemaMarkup: formData.get("schemaMarkup")?.toString() || undefined,
      ogTags: formData.get("ogTags")?.toString() || undefined,
      hreflang: formData.get("hreflang")?.toString() || undefined,
      semanticClusters: formData.get("semanticClusters")?.toString() || undefined,
    };

    const parsedSeo = SEOSchema.safeParse(seoDataRaw);
    if (!parsedSeo.success) {
      const field = parsedSeo.error.issues[0]?.path.join('.') || 'metadata';
      return NextResponse.json({ error: `The ${field} field is too long or invalid.` }, { status: 400 });
    }
    const seoData = parsedSeo.data;

    if (!file) {
      return NextResponse.json({ error: "Missing uploaded file." }, { status: 400 });
    }
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json({ error: "File is larger than 25 MB." }, { status: 413 });
    }
    if (file.type && !/^image\//.test(file.type)) {
      return NextResponse.json({ error: "Only image files are supported." }, { status: 415 });
    }
    
    if (lat && !lng) {
      return NextResponse.json({ error: "Longitude missing but Latitude was provided." }, { status: 400 });
    }
    if (!lat && lng) {
      return NextResponse.json({ error: "Latitude missing but Longitude was provided." }, { status: 400 });
    }

    if (!lat && !lng && Object.keys(seoData).every(k => !seoData[k as keyof typeof seoData]) && !make && !model && !dateTaken) {
      return NextResponse.json({ error: "No metadata provided to write. Require at least one of: lat/lng, SEO fields, or Camera fields." }, { status: 400 });
    }

    let latitude: number | undefined;
    let longitude: number | undefined;

    if (lat && lng) {
      latitude = parseFloat(lat);
      longitude = parseFloat(lng);
      
      if (isNaN(latitude) || latitude < -90 || latitude > 90) {
         return NextResponse.json({ error: "Invalid latitude: " + lat }, { status: 400 });
      }
      if (isNaN(longitude) || longitude < -180 || longitude > 180) {
         return NextResponse.json({ error: "Invalid longitude: " + lng }, { status: 400 });
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const originalExt = file.name.split('.').pop()?.toLowerCase() || '';
    
    let processedBuffer: Buffer = buffer;
    
    const compressionMode = formData.get("compressionMode")?.toString() || 'none';
    const targetFormat = formData.get("exportFormat")?.toString() || 'original';

    // Intermediate JPG quality for metadata
    let quality = 95;
    if (compressionMode === 'low') quality = 60;
    else if (compressionMode === 'medium') quality = 75;
    else if (compressionMode === 'high') quality = 90;

    // HEIC/HEIF (HEVC) can't be decoded by sharp. The browser converts these to
    // JPEG before upload, so this only triggers if that step was skipped.
    if (['heic', 'heif'].includes(originalExt) || /image\/hei[cf]/i.test(file.type)) {
      return NextResponse.json({ error: "HEIC photos must be converted to JPG first. Please re-add the photo." }, { status: 415 });
    }

    // Convert to JPG first, because piexifjs ONLY works with JPGs.
    const isJpg = ['jpg', 'jpeg'].includes(originalExt) || file.type === 'image/jpeg';

    // Keep the original EXIF (camera, date, etc.) from JPEG input so recompressing
    // doesn't throw it away.
    let originalExif: any = null;
    if (isJpg) {
      try {
        originalExif = piexif.load("data:image/jpeg;base64," + buffer.toString('base64'));
      } catch {
        originalExif = null;
      }
    }

    let reencoded = false;
    // Re-encode when the input isn't JPEG, when compressing, or when exporting to another
    // format, so the pixels get the EXIF rotation applied (PNG/WebP viewers often ignore the tag).
    const exportsOtherFormat = targetFormat !== 'original' && !['jpg', 'jpeg'].includes(targetFormat);
    if (!isJpg || compressionMode !== 'none' || exportsOtherFormat) {
       // rotate() applies the EXIF orientation to the pixels, so phone photos stay upright
       // once the orientation tag is reset below.
       processedBuffer = Buffer.from(await sharp(buffer).rotate().jpeg({ quality, mozjpeg: true }).toBuffer());
       reencoded = true;
    }

    // Now processedBuffer is definitely a JPEG. We can modify its EXIF via piexifjs!
    const jpegDataStr = "data:image/jpeg;base64," + processedBuffer.toString('base64');
    let exifObject: any = { '0th': {}, 'Exif': {}, 'GPS': {}, 'Interop': {}, '1st': {}, 'thumbnail': null };
    
    try {
      const loadedExif = reencoded && originalExif ? originalExif : piexif.load(jpegDataStr);
      exifObject = { ...exifObject, ...loadedExif };
    } catch (e) {
      // no existing exif, ignore
    }
    if (reencoded) {
      // Pixels are already upright and the old embedded thumbnail may be rotated or stale.
      exifObject['0th'][piexif.ImageIFD.Orientation] = 1;
      exifObject['1st'] = {};
      exifObject['thumbnail'] = null;
    }

    // Set GPS
    if (latitude !== undefined && longitude !== undefined) {
      exifObject.GPS = {
        ...exifObject.GPS,
        [piexif.GPSIFD.GPSLatitudeRef]: latitude >= 0 ? "N" : "S",
        [piexif.GPSIFD.GPSLatitude]: degToDmsRational(latitude),
        [piexif.GPSIFD.GPSLongitudeRef]: longitude >= 0 ? "E" : "W",
        [piexif.GPSIFD.GPSLongitude]: degToDmsRational(longitude),
        [piexif.GPSIFD.GPSVersionID]: [2, 2, 0, 0],
      };
    }

    // Set Camera attributes
    if (make) exifObject['0th'][piexif.ImageIFD.Make] = make;
    if (model) exifObject['0th'][piexif.ImageIFD.Model] = model;
    const dateStr = dateTaken ? toExifDate(dateTaken) : null;
    if (dateStr) {
       exifObject['Exif'][piexif.ExifIFD.DateTimeOriginal] = dateStr;
       exifObject['Exif'][piexif.ExifIFD.DateTimeDigitized] = dateStr;
       exifObject['0th'][piexif.ImageIFD.DateTime] = dateStr;
    }

    // Set SEO Data into EXIF using available fields
    if (seoData.title) {
       exifObject['0th'][piexif.ImageIFD.ImageDescription] = seoData.title;
       exifObject['0th'][40091] = toUCS2ByteArray(seoData.title); // XPTitle
    }
    if (seoData.description) {
       exifObject['0th'][40092] = toUCS2ByteArray(seoData.description); // XPComment
    }
    if (seoData.keywords) {
       exifObject['0th'][40094] = toUCS2ByteArray(seoData.keywords); // XPKeywords
    }
    if (seoData.businessName) {
       exifObject['0th'][piexif.ImageIFD.Artist] = seoData.businessName;
       exifObject['0th'][40093] = toUCS2ByteArray(seoData.businessName); // XPAuthor
    }

    // Extended SEO tags into UserComment for discovery
    const extendedInfo = [];
    if (seoData.serviceCategory) extendedInfo.push(`Service: ${seoData.serviceCategory}`);
    if (seoData.city) extendedInfo.push(`City: ${seoData.city}`);
    if (seoData.country) extendedInfo.push(`Country: ${seoData.country}`);
    if (seoData.websiteUrl) extendedInfo.push(`Website: ${seoData.websiteUrl}`);
    if (seoData.schemaMarkup) extendedInfo.push(`Schema: ${seoData.schemaMarkup.substring(0, 1000)}`);
    if (seoData.semanticClusters) extendedInfo.push(`Topics: ${seoData.semanticClusters}`);
    
    if (extendedInfo.length > 0) {
      const comment = extendedInfo.join(' | ');
      // UserComment is in Exif IFD
      exifObject['Exif'][piexif.ExifIFD.UserComment] = [0, 0, 0, 0, 0, 0, 0, 0, ...Buffer.from(comment, 'utf8')];
    }

    // Since we only use piexifjs, we cannot easily set XMP/IPTC without binary manipulation.
    // However, EXIF tags (ImageDescription, XPTitle, XPKeywords) cover main Local SEO signals.

    let finalBuffer = processedBuffer;
    try {
      const exifBytes = piexif.dump(exifObject);
      const newJpegData = piexif.insert(exifBytes, jpegDataStr);
      const base64Data = newJpegData.split(',')[1];
      finalBuffer = Buffer.from(base64Data, 'base64');
    } catch (e: any) {
      console.error("piexifjs error:", e);
      return NextResponse.json({ error: "The metadata could not be written into this image. Try shorter text fields or export as JPG." }, { status: 422 });
    }

    let formatToConvert = targetFormat === 'original' ? (['jpg', 'jpeg'].includes(originalExt) ? 'jpg' : originalExt) : targetFormat;
    let mimeType = 'image/jpeg';
    let ext = 'jpg';
    let convertedFormat = false;

    try {
       if (formatToConvert === 'png') {
          mimeType = 'image/png';
          ext = 'png';
          convertedFormat = originalExt !== 'png';
          finalBuffer = await sharp(finalBuffer).withMetadata().png().toBuffer();
       } else if (formatToConvert === 'webp') {
          mimeType = 'image/webp';
          ext = 'webp';
          convertedFormat = originalExt !== 'webp';
          finalBuffer = await sharp(finalBuffer).withMetadata().webp({ quality }).toBuffer();
       } else if (formatToConvert === 'avif') {
          mimeType = 'image/avif';
          ext = 'avif';
          convertedFormat = originalExt !== 'avif';
          finalBuffer = await sharp(finalBuffer).withMetadata().avif({ quality }).toBuffer();
       } else if (formatToConvert === 'tiff') {
          mimeType = 'image/tiff';
          ext = 'tiff';
          convertedFormat = originalExt !== 'tiff';
          finalBuffer = await sharp(finalBuffer).withMetadata().tiff().toBuffer();
       } else if (formatToConvert === 'gif') {
          mimeType = 'image/gif';
          ext = 'gif';
          convertedFormat = originalExt !== 'gif';
          finalBuffer = await sharp(finalBuffer).withMetadata().gif().toBuffer();
       } else {
          // Defaults to jpg which is our intermediate format
          convertedFormat = originalExt !== 'jpg' && originalExt !== 'jpeg';
       }
    } catch (e) {
       console.error("Sharp conversion error after EXIF:", e);
       // Fallback to jpeg
       mimeType = 'image/jpeg';
       ext = 'jpg';
       convertedFormat = originalExt !== 'jpg' && originalExt !== 'jpeg';
    }

    const newFileName = file.name.replace(/\.[^/.]+$/, "") + "-geotagged." + ext;
    
    return new NextResponse(finalBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": contentDisposition(newFileName),
        "X-Converted": convertedFormat ? "true" : "false"
      }
    });

  } catch (error: any) {
    console.error("Geotagging error:", error);
    return NextResponse.json({ error: "This image could not be processed. It may be damaged or in an unsupported format." }, { status: 500 });
  }
}
