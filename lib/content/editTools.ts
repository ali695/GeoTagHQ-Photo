import type { Landing } from './landing';

// English content for the background remover, crop/rotate/flip, QR code generator and radius map.

export const REMOVE_BACKGROUND: Landing = {
  id: 'remove-background',
  metaTitle: 'Remove Background From Image Free – AI, No Upload, Full Size',
  metaDescription: 'Remove the background from any photo free with AI that runs in your browser. Download a full-resolution transparent PNG or pick a white or coloured background. No sign-up.',
  h1: 'Remove Background From an Image, Free and Private',
  subtitle: 'Cut out people, products, pets and objects automatically. Get a transparent PNG at full resolution, or put the cut-out on white or any colour.',
  chips: ['100% free', 'Full resolution', 'Transparent PNG', 'No upload'],
  privacy: 'browser',
  privacyNote: 'The AI model runs in your browser, so your photo is never uploaded. Only the model itself is downloaded once, from Hugging Face.',
  stepsTitle: 'How to remove a background',
  steps: [
    { title: 'Add a photo', desc: 'Drop a JPG, PNG, WebP or iPhone HEIC photo. The first time, the AI model downloads and is then cached.' },
    { title: 'Let the AI cut it out', desc: 'The subject is found and the background removed automatically, usually in a few seconds.' },
    { title: 'Pick a background and download', desc: 'Keep it transparent (PNG) or choose white, black or any colour (JPG).' },
  ],
  sections: [
    {
      title: 'What it is good at',
      bullets: [
        'Product photos for Amazon, eBay, Etsy and Shopify listings on a clean white background.',
        'Profile pictures and headshots for LinkedIn, CVs and team pages.',
        'Cut-outs for thumbnails, slides, flyers and social posts.',
        'Pets, cars, furniture, food and objects, not just people.',
      ],
    },
    {
      title: 'Full size, with no catch',
      paragraphs: [
        'Many background removers give you a small preview for free and charge for the full-resolution file. Here the mask is scaled to your original photo, so the download keeps its full size (up to 4,096 pixels on the longest side), with no credits, watermark or sign-up.',
      ],
    },
    {
      title: 'Why does the first run take longer?',
      paragraphs: [
        'The background is removed by open-source AI models that run on your own device: BiRefNet (MIT licence, about 115 MB) when your browser can use the graphics chip, and the lighter ormbg (Apache-2.0, about 45 MB) on the processor otherwise. Your browser downloads the model once and keeps it in its cache, so later photos start in seconds. It runs fastest in up-to-date Chrome and Edge.',
      ],
    },
  ],
  table: {
    title: 'Common marketplace image rules',
    headers: ['Platform', 'Main image background', 'Suggested size'],
    rows: [
      ['Amazon', 'Pure white (#FFFFFF)', '1,600 px or more on the longest side'],
      ['eBay', 'White or light grey recommended', 'At least 500 px, 1,600 px ideal'],
      ['Etsy', 'Any; clean backgrounds convert best', '2,000 px on the shortest side'],
      ['Shopify', 'Consistent across products', '2,048 × 2,048 px square'],
    ],
    note: 'Platforms update their rules from time to time; check their seller help pages before uploading.',
  },
  faqs: [
    { q: 'Is it really free?', a: 'Yes. There are no credits, no watermark and no sign-up, and you can download at full resolution.' },
    { q: 'Are my photos uploaded?', a: 'No. The AI runs in your browser, so your photo never leaves your device. Only the AI model is downloaded, once.' },
    { q: 'How do I make the background white?', a: 'After the background is removed, pick the white swatch. The download is then a JPG with a pure white background.' },
    { q: 'Why is it slow on my computer?', a: 'Without a modern graphics chip the model runs on the processor, which can take 10 to 30 seconds per photo. Updating Chrome or Edge usually enables the faster GPU mode.' },
    { q: 'What about hair and fine edges?', a: 'Edges are kept soft so hair and fur look natural. Busy backgrounds with colours close to the subject are the hardest cases.' },
  ],
  related: ['crop-image', 'image-resizer', 'image-compressor', 'heic-to-jpg', 'qr-code-generator', 'sign-pdf'],
};

function transformLanding(kind: 'crop' | 'rotate' | 'flip'): Landing {
  const common = {
    privacy: 'browser' as const,
    privacyNote: 'Your photo is edited inside your browser. It is never uploaded.',
  };
  if (kind === 'crop') {
    return {
      ...common,
      id: 'crop-image',
      metaTitle: 'Crop Image Online Free – 1:1, 16:9, 4:5 & Custom Crop',
      metaDescription: 'Crop images online free. Drag to crop or pick a ratio like 1:1 for Instagram, 16:9 for YouTube or 4:5 for portrait posts. Rotate and straighten too. No upload.',
      h1: 'Crop Image: Cut Photos to Any Size or Ratio',
      subtitle: 'Drag the frame to crop any part of a photo, or lock a ratio like 1:1, 16:9 or 4:5. Straighten a tilted horizon and save as JPG, PNG or WebP.',
      chips: ['100% free', 'Ratio presets', 'Full resolution', 'No upload'],
      stepsTitle: 'How to crop an image',
      steps: [
        { title: 'Add a photo', desc: 'Drop a JPG, PNG, WebP or iPhone HEIC photo.' },
        { title: 'Drag the crop frame', desc: 'Pick Free or a ratio like 1:1, then drag the corners. The exact output size is shown in pixels.' },
        { title: 'Apply and download', desc: 'Choose JPG, PNG or WebP and download the cropped image.' },
      ],
      sections: [
        {
          title: 'Which ratio for which platform?',
          bullets: [
            '1:1 square: Instagram feed, profile pictures, marketplace listings.',
            '4:5 portrait: the tallest photo Instagram shows in the feed.',
            '16:9: YouTube thumbnails, presentations and website banners.',
            '9:16: Stories, Reels, TikTok and Shorts.',
            '3:2 and 4:3: standard camera and phone photo shapes, good for prints.',
          ],
        },
        {
          title: 'Crop vs resize',
          paragraphs: [
            'Cropping cuts away the edges to change what is in the picture and its shape. Resizing keeps the whole picture and changes its pixel dimensions. To hit an exact size like 1080 × 1080, crop to 1:1 here first, then use the Image Resizer.',
          ],
        },
      ],
      faqs: [
        { q: 'How do I crop a photo to a square?', a: 'Add the photo, pick 1:1 and drag the frame over the part you want. Click Apply and download.' },
        { q: 'Does cropping reduce quality?', a: 'No. Cropping keeps the original pixels of the area you keep. Saving as PNG keeps it lossless.' },
        { q: 'Can I crop an iPhone photo?', a: 'Yes. HEIC photos are opened in your browser and saved as JPG, PNG or WebP.' },
        { q: 'Are my photos uploaded?', a: 'No. Cropping happens in your browser.' },
        { q: 'Can I see the exact size?', a: 'Yes. The output size in pixels is shown under the image while you crop.' },
      ],
      related: ['image-resizer', 'rotate-image', 'flip-image', 'remove-background', 'image-compressor', 'heic-to-jpg'],
    };
  }
  if (kind === 'rotate') {
    return {
      ...common,
      id: 'rotate-image',
      metaTitle: 'Rotate Image Online Free – Turn Photos 90°, 180° or Any Angle',
      metaDescription: 'Rotate images online free. Turn a photo left or right by 90°, flip it upside down, or straighten it by any angle. Works with iPhone photos. No upload, no watermark.',
      h1: 'Rotate Image: Turn Photos Left, Right or Any Angle',
      subtitle: 'Fix sideways and upside-down photos in one click, or straighten a tilted horizon with the fine-angle slider. Save at full resolution.',
      chips: ['100% free', '90° steps & fine angle', 'Full resolution', 'No upload'],
      stepsTitle: 'How to rotate an image',
      steps: [
        { title: 'Add a photo', desc: 'Drop a JPG, PNG, WebP or HEIC photo.' },
        { title: 'Rotate it', desc: 'Click Left 90° or Right 90°, or use Straighten for small angles up to 45°.' },
        { title: 'Apply and download', desc: 'Pick a format and download the rotated photo.' },
      ],
      sections: [
        {
          title: 'Why do photos show up sideways?',
          paragraphs: [
            'Phones save photos in one direction and add an “orientation” note in the EXIF data. Some websites and apps ignore that note, so the photo appears sideways. Rotating here applies the turn to the pixels themselves, so the photo looks right everywhere.',
          ],
        },
        {
          title: 'Straightening a tilted photo',
          paragraphs: [
            'Use the Straighten slider to level a horizon or a building. The canvas grows to fit the turned photo; turn on Crop afterwards to trim the corners.',
          ],
        },
      ],
      faqs: [
        { q: 'How do I rotate a picture 90 degrees?', a: 'Add the photo and click Right 90° (clockwise) or Left 90° (counter-clockwise), then Apply and download.' },
        { q: 'Does rotating reduce quality?', a: '90° turns move pixels without blurring. Small-angle straightening needs resampling, which is done at high quality.' },
        { q: 'What happens to the corners when I straighten?', a: 'They are filled with white for JPG, or left transparent for PNG and WebP. Use Crop to trim them.' },
        { q: 'Are my photos uploaded?', a: 'No. Rotation happens in your browser.' },
        { q: 'Can I rotate a PDF page?', a: 'This tool is for images. Convert the page with PDF to JPG first if you need an image.' },
      ],
      related: ['flip-image', 'crop-image', 'image-resizer', 'remove-exif', 'heic-to-jpg', 'image-compressor'],
    };
  }
  return {
    ...common,
    id: 'flip-image',
    metaTitle: 'Flip Image Online Free – Mirror a Photo Horizontally or Vertically',
    metaDescription: 'Flip images online free. Mirror a photo horizontally (like a selfie) or flip it vertically, then rotate or crop if needed. No upload, full resolution.',
    h1: 'Flip Image: Mirror a Photo Horizontally or Vertically',
    subtitle: 'Mirror a selfie so the text reads the right way, or flip a picture upside down. Rotate and crop in the same place.',
    chips: ['100% free', 'Horizontal & vertical', 'Full resolution', 'No upload'],
    stepsTitle: 'How to flip an image',
    steps: [
      { title: 'Add a photo', desc: 'Drop a JPG, PNG, WebP or HEIC photo.' },
      { title: 'Flip it', desc: 'Click Horizontal for a mirror image, or Vertical to flip it upside down.' },
      { title: 'Apply and download', desc: 'Pick JPG, PNG or WebP and download.' },
    ],
    sections: [
      {
        title: 'Horizontal or vertical?',
        bullets: [
          'Horizontal flip swaps left and right, like looking in a mirror. It fixes mirrored selfies where text appears backwards.',
          'Vertical flip swaps top and bottom, for reflections and design work.',
          'Flipping both ways is the same as rotating 180°.',
        ],
      },
      {
        title: 'Mirrored selfies',
        paragraphs: [
          'Front cameras often save a mirrored photo, so writing on clothes or signs reads backwards. One horizontal flip makes it read correctly again.',
        ],
      },
    ],
    faqs: [
      { q: 'How do I mirror an image?', a: 'Add the photo and click Horizontal. Then click Apply changes and download.' },
      { q: 'Does flipping reduce quality?', a: 'No. Flipping only moves pixels, so the image stays as sharp as the original.' },
      { q: 'Can I flip and rotate at the same time?', a: 'Yes. Rotate, flip and crop controls are all on the same page.' },
      { q: 'Are my photos uploaded?', a: 'No. Flipping happens in your browser.' },
      { q: 'Does it work with transparent PNGs?', a: 'Yes. Save as PNG or WebP to keep the transparency.' },
    ],
    related: ['rotate-image', 'crop-image', 'image-resizer', 'remove-background', 'image-converter', 'heic-to-jpg'],
  };
}

export const CROP_IMAGE = transformLanding('crop');
export const ROTATE_IMAGE = transformLanding('rotate');
export const FLIP_IMAGE = transformLanding('flip');

export const QR_CODE_GENERATOR: Landing = {
  id: 'qr-code-generator',
  metaTitle: 'Free QR Code Generator – No Sign-Up, Never Expires, PNG & SVG',
  metaDescription: 'Create free QR codes for websites, Wi-Fi, contacts, email, phone and SMS. Add your logo and colours, download PNG or SVG. Static codes that never expire and don’t track.',
  h1: 'Free QR Code Generator: Codes That Never Expire',
  subtitle: 'Make a QR code for a link, Wi-Fi network, contact card, email, phone number, SMS or text. Pick colours, add a logo, and download PNG or SVG.',
  chips: ['100% free', 'Never expires', 'Logo & colours', 'PNG & SVG'],
  privacy: 'browser',
  privacyNote: 'QR codes are made in your browser. What you type, including Wi-Fi passwords, is never sent anywhere.',
  stepsTitle: 'How to make a QR code',
  steps: [
    { title: 'Choose the type', desc: 'Website, Text, Wi-Fi, Email, Phone, SMS or Contact.' },
    { title: 'Fill in the details', desc: 'The preview updates as you type. Change colours or add your logo if you like.' },
    { title: 'Download', desc: 'Save a PNG for documents and social, or an SVG for print at any size.' },
  ],
  sections: [
    {
      title: 'Free, static and private',
      bullets: [
        'Static QR codes contain your information directly, so they keep working forever with no subscription.',
        'Many “free” generators make dynamic codes that point to their own server and stop working when a trial ends. These don’t.',
        'No scan tracking and no redirects: phones go straight to your link.',
      ],
    },
    {
      title: 'Tips for codes that scan every time',
      bullets: [
        'Keep a dark code on a light background with strong contrast. Light-on-dark codes fail on some phones.',
        'Print at least 2 × 2 cm (0.8 × 0.8 in); bigger for posters scanned from a distance.',
        'Keep the quiet zone (the empty border) so cameras can find the code.',
        'Short links make simpler codes that scan faster.',
        'With a logo, error correction is set to maximum automatically so the code still reads.',
      ],
    },
    {
      title: 'Wi-Fi QR codes for guests',
      paragraphs: [
        'Enter your network name and password and print the code for your home, office, café or rental. Guests point their phone camera at it and join, without typing the password. iPhone and Android cameras both support it.',
      ],
    },
  ],
  table: {
    title: 'What each QR type does when scanned',
    headers: ['Type', 'What happens'],
    rows: [
      ['Website', 'Opens the link in the browser'],
      ['Wi-Fi', 'Offers to join the network'],
      ['Contact', 'Offers to save the contact card'],
      ['Email', 'Opens a new email with the address, subject and message filled in'],
      ['Phone', 'Offers to call the number'],
      ['SMS', 'Opens a text message to the number'],
      ['Text', 'Shows the text'],
    ],
  },
  faqs: [
    { q: 'Do these QR codes expire?', a: 'No. They are static codes with your content inside, so they work as long as the link or details are valid.' },
    { q: 'Is it free for business use?', a: 'Yes. Use the codes on menus, packaging, flyers and business cards without paying or crediting us.' },
    { q: 'Can I add my logo?', a: 'Yes. Upload a logo and it is placed in the middle. Error correction is raised to maximum so the code still scans.' },
    { q: 'PNG or SVG?', a: 'PNG works everywhere, from documents to social posts. SVG is a vector that stays sharp at any print size.' },
    { q: 'Can I change where the code points later?', a: 'No. Static codes can’t be edited after printing. If you need that, point the code to a page on your own website that you can update.' },
  ],
  related: ['radius-map', 'remove-background', 'sign-pdf', 'lat-long-finder', 'crop-image', 'image-resizer'],
};

export const RADIUS_MAP: Landing = {
  id: 'radius-map',
  metaTitle: 'Radius Map Tool – Draw a Radius Around a Location (Miles or km)',
  metaDescription: 'Draw a radius on a map around any address, city or ZIP code. Set the distance in miles, km, meters or feet, add several circles, share a link or export KML for Google Earth.',
  h1: 'Radius Map: Draw a Circle Around Any Location',
  subtitle: 'Search an address or click the map, set a radius in miles or kilometres, and see the area it covers. Add more circles, share the map with a link, or export to Google Earth.',
  chips: ['100% free', 'Miles, km, m, ft', 'Multiple circles', 'KML & GeoJSON export'],
  privacy: 'mixed',
  privacyNote: 'The map runs in your browser. Only the place names you search are sent to our server to find them on the map. Nothing is stored.',
  stepsTitle: 'How to draw a radius on a map',
  steps: [
    { title: 'Find the centre', desc: 'Search an address, city, ZIP or postcode, paste coordinates, click the map, or use your location.' },
    { title: 'Set the distance', desc: 'Type the radius and choose miles, kilometres, meters or feet. The map zooms to fit.' },
    { title: 'Compare and share', desc: 'Add more circles in other colours, copy the share link, or download KML or GeoJSON.' },
  ],
  sections: [
    {
      title: 'What people use a radius map for',
      bullets: [
        'Service areas: show which towns are within 25 miles of your business, for a website or Google Business Profile.',
        'House hunting: see what is within a 10-minute walk (about 0.5 mi) or 5 miles of work or school.',
        'Delivery zones for restaurants, shops and couriers.',
        'Rules with distance limits, such as non-compete clauses, school catchments, drone flights or travel restrictions.',
        'Planning events, sales territories and ad targeting radiuses.',
      ],
    },
    {
      title: 'How accurate is it?',
      paragraphs: [
        'Circles are calculated on the curved Earth, not on the flat map, so a 500-mile circle looks slightly egg-shaped on the map but is correct on the ground. Area uses the exact formula for a circle on a sphere. Keep in mind this is a straight-line (“as the crow flies”) distance; driving distance is usually 20–40% longer.',
      ],
    },
    {
      title: 'Exporting to Google Earth and Google My Maps',
      paragraphs: [
        'Download the KML file and open it in Google Earth, or import it into a Google My Maps layer to share the circle with others in Google Maps. The GeoJSON download works with QGIS, Mapbox, Leaflet and most GIS software.',
      ],
    },
  ],
  table: {
    title: 'Distance conversions',
    headers: ['Miles', 'Kilometres', 'Typical meaning'],
    rows: [
      ['0.5 mi', '0.8 km', 'About a 10-minute walk'],
      ['5 mi', '8 km', 'Local neighbourhood or short drive'],
      ['10 mi', '16 km', 'A city and its suburbs'],
      ['25 mi', '40 km', 'Common service-area radius'],
      ['50 mi', '80 km', 'Regional service area'],
      ['100 mi', '161 km', 'Day-trip range'],
    ],
  },
  faqs: [
    { q: 'How do I draw a radius on Google Maps?', a: 'Google Maps has no radius tool. Draw the circle here, download the KML file and import it into Google My Maps, which displays it on Google Maps.' },
    { q: 'Can I draw several circles?', a: 'Yes, up to 10, each with its own centre, radius and colour. Click a circle to select it.' },
    { q: 'How do I share my radius map?', a: 'Click Share link. The link reopens the same circles, distances and colours.' },
    { q: 'Is the radius driving distance?', a: 'No. It is straight-line distance. Roads usually make the real trip longer.' },
    { q: 'Can I use coordinates?', a: 'Yes. Paste coordinates like 51.5074, -0.1278 into the search box. Use the Lat Long Finder to look them up.' },
  ],
  related: ['lat-long-finder', 'photo-location-finder', 'geotag', 'qr-code-generator', 'exif-viewer', 'remove-exif'],
};
