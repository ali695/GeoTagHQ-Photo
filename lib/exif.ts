import { parseExifAny } from './exifAny';
import piexif from 'piexifjs';
import { ImageMetadata } from '@/types/image';

export async function readImageMetadata(file: File): Promise<ImageMetadata> {
  try {
    // parseExifAny also reads WebP, which exifr alone can't.
    const data = await parseExifAny(file, { tiff: true, exif: true, gps: true }).catch(() => undefined);
    
    // Fallbacks
    let width, height;
    
    // We try to grab the dimension from the browser if it's an image
    if (typeof window !== 'undefined') {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.src = url;
      await new Promise<void>((resolve) => {
        img.onload = () => {
          width = img.width;
          height = img.height;
          resolve();
        };
        img.onerror = () => resolve();
      });
      URL.revokeObjectURL(url);
    }

    return {
      fileName: file.name,
      fileSize: file.size,
      format: file.type,
      width: data?.ImageWidth || data?.ExifImageWidth || width,
      height: data?.ImageHeight || data?.ExifImageHeight || height,
      cameraMake: data?.Make,
      cameraModel: data?.Model,
      dateTaken: data?.DateTimeOriginal || data?.CreateDate,
      gps: Number.isFinite(data?.latitude) && Number.isFinite(data?.longitude) ? {
        lat: data.latitude,
        lng: data.longitude
      } : undefined,
      hasExif: !!data,
    };
  } catch (error) {
    console.error("Error reading EXIF:", error);
    return {
      fileName: file.name,
      fileSize: file.size,
      format: file.type,
      hasExif: false,
    };
  }
}

const blobToDataUrl = (b: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });

/**
 * Copies the EXIF block of `source` (a JPEG) into `target` (a JPEG re-encoded by the
 * photo editor), so cropping or adjusting a photo keeps its camera, date and lens data.
 * The editor already drew the pixels upright, so Orientation is reset to 1, and the old
 * thumbnail and pixel dimensions (which no longer match) are removed.
 * Returns `target` unchanged if the source has no readable EXIF.
 */
export async function copyJpegExif(source: Blob, target: Blob): Promise<Blob> {
  try {
    const exif = piexif.load(await blobToDataUrl(source));
    exif['0th'] = { ...(exif['0th'] || {}), [piexif.ImageIFD.Orientation]: 1 };
    if (exif.Exif) {
      delete exif.Exif[piexif.ExifIFD.PixelXDimension];
      delete exif.Exif[piexif.ExifIFD.PixelYDimension];
    }
    exif['1st'] = {};
    (exif as any).thumbnail = null;
    const out = piexif.insert(piexif.dump(exif), await blobToDataUrl(target));
    const bin = atob(out.split(',')[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: 'image/jpeg' });
  } catch {
    return target;
  }
}

/** EXIF date text ("YYYY:MM:DD HH:MM:SS") in the photo's own local time. */
export function exifDateString(value: Date | string | undefined): string | undefined {
  if (!value) return undefined;
  if (typeof value === 'string' && /^\d{4}:\d{2}:\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) return value;
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return undefined;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}:${p(d.getMonth() + 1)}:${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
