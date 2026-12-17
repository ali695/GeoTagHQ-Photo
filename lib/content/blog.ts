// Blog articles (English). Inline links use [text](/path); **text** is bold.
// Keep claims verifiable: no invented statistics, hedge anything platforms may change.
import { AI_POSTS } from './blog-ai';
import { MCP_POSTS } from './blog-mcp';

export type BlogSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  steps?: string[];
  /** Optional comparison table, shown after the lists. Cells support the same markup. */
  table?: { head: string[]; rows: string[][] };
  /** Optional code or config snippet, shown as-is. */
  code?: { label: string; text: string };
  /** Optional call-out box at the end of the section. */
  tip?: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  category: 'AI & photos' | 'Privacy' | 'Guides' | 'AI connectors';
  published: string; // YYYY-MM-DD
  updated: string;
  /** 2–4 sentence direct answer shown first (for readers and answer engines). */
  answer: string;
  takeaways: string[];
  intro: string[];
  sections: BlogSection[];
  faqs: { q: string; a: string }[];
  /** Tool ids from lib/tools.ts. */
  tools: string[];
};

export const BLOG_POSTS: BlogPost[] = [
  ...AI_POSTS,
  {
    slug: 'can-ai-find-where-a-photo-was-taken',
    title: 'Can AI Find Where a Photo Was Taken? How AI Photo Geolocation Works',
    metaTitle: 'Can AI Find Where a Photo Was Taken? How It Works',
    description:
      'AI can often guess where a photo was taken from what is in it, and anyone can read exact GPS from its metadata. How both work, where AI fails, and how to protect your photos.',
    category: 'AI & photos',
    published: '2026-12-04',
    updated: '2026-12-04',
    answer:
      'Often, yes. AI models can estimate a location from what is in the frame (signs, buildings, plants, road markings), sometimes down to the street. Separately, many photos carry exact GPS coordinates in their metadata, which anyone can read without any AI at all. Removing metadata fixes the second problem. Only what you choose to show in the picture fixes the first.',
    takeaways: [
      'There are two ways a photo gives away a location: hidden GPS metadata (exact) and visual clues (an estimate).',
      'AI chatbots and research models have become good at the visual estimate, but they still make confident mistakes.',
      'Stripping EXIF data removes exact coordinates in seconds. It does nothing about what is visible in the picture.',
      'Before posting, check the background for house numbers, street signs, car plates and recognisable landmarks.',
    ],
    intro: [
      'Paste a holiday photo into ChatGPT, ask where it was taken, and there is a fair chance it names the town. In April 2025 that turned into a viral game, and it unsettled people for a good reason: the same trick works on a photo of your street.',
      'Location leaks from a photo in two quite different ways, and each needs a different fix. Below is how both work, where AI still gets it wrong, and what actually protects you.',
    ],
    sections: [
      {
        title: 'Two ways a photo reveals its location',
        bullets: [
          '**Metadata (EXIF GPS).** When location is turned on, your phone writes latitude and longitude into the image file. Anyone with the original file can read it with a free tool like our [Photo Location Finder](/photo-location-finder), no AI needed, and it is usually accurate to a few metres.',
          '**Visual clues.** Even without metadata, the picture itself contains hints: the language on signs, driving side, road markings, power poles, architecture, plants, the angle of the sun. This is what AI geolocation models read.',
        ],
        paragraphs: [
          'The difference matters. Metadata gives a precise, machine-readable answer. Visual clues give an estimate that ranges from “somewhere in Southern Europe” to “this exact café”, depending on how distinctive the scene is.',
        ],
      },
      {
        title: 'How AI estimates a location from the image',
        paragraphs: [
          'These models have seen huge numbers of photos, many of them with known locations, and they pick up which details go with which places: the shape of a kerb, a bus-stop design, a kind of tree, the colour of number plates.',
          'Given a new photo, the model weighs those clues and produces its best guess, often with an explanation (“the bollards and signage suggest France; the architecture looks like Lyon”). Research systems built specifically for this task, such as Stanford’s PIGEON project, have performed at the level of top human GeoGuessr players on street-level images.',
          'ChatGPT, Gemini and the like aren’t built for geolocation, but they reason about the same clues, and anyone can use them for free.',
        ],
      },
      {
        title: 'Where AI geolocation goes wrong',
        bullets: [
          'Indoor photos, close-ups and generic scenes (a beach, a forest, a modern office) have few clues, so guesses are vague or wrong.',
          'Models can sound certain while being wrong. A confident answer is not proof.',
          'Similar-looking places, such as suburbs in different countries, are easy to confuse.',
          'Results vary between models and even between attempts with the same model.',
        ],
        tip: 'If you are verifying a photo, for example for journalism or a marketplace listing, treat an AI guess as a lead to check, not an answer.',
      },
      {
        title: 'How to protect your photos',
        steps: [
          'Remove the metadata before sharing. Our [EXIF remover](/remove-exif-data) deletes GPS, camera and date details from up to 20 photos at once, in your browser.',
          'Check what a photo contains first with the [EXIF Viewer](/exif-viewer), so you know whether there is a location in it at all.',
          'Look at the background: house numbers, street names, school logos, car plates, the view from your window, distinctive buildings.',
          'Watch reflections in windows, mirrors and sunglasses.',
          'For your home, consider posting later rather than in real time, and avoid a pattern of photos from the same spot.',
          'Turn off camera location if you rarely need it (see our guide to [removing location on iPhone and Android](/blog/remove-location-from-photos-iphone-android)).',
        ],
      },
      {
        title: 'What our Photo Location Finder does, and doesn’t do',
        paragraphs: [
          'The [Photo Location Finder](/photo-location-finder) reads the GPS coordinates stored in a photo’s metadata and shows them on a map with the nearest address. It does not guess a location from what is in the picture. If a photo has no GPS data, for example because a social network stripped it, the tool will tell you so rather than invent an answer.',
        ],
      },
    ],
    faqs: [
      { q: 'Can ChatGPT or other AI chatbots tell where a photo was taken?', a: 'They can often make a good guess from what is visible. OpenAI and the other providers haven’t clearly documented whether their models use photo metadata, so assume the whole file reaches them. Accuracy depends on how distinctive the scene is, and answers can be confidently wrong. More in [what a photo gives away when you upload it to a chatbot](/blog/before-you-upload-a-photo-to-chatgpt).' },
      { q: 'Does removing EXIF data stop AI from finding the location?', a: 'It stops anyone reading exact GPS coordinates from the file. It does not hide what is visible in the image, so AI can still estimate the location from the scene.' },
      { q: 'Do Instagram and WhatsApp remove photo location?', a: 'Most large social platforms strip EXIF metadata when you upload, but the picture itself is still visible. Files sent by email, cloud links, AirDrop or as a “document” in messaging apps usually keep their metadata.' },
      { q: 'How accurate is the GPS data in a photo?', a: 'Usually within about 5–20 metres outdoors with a good signal. Indoors or between tall buildings it can be further off.' },
    ],
    tools: ['photo-location-finder', 'remove-exif', 'exif-viewer'],
  },
  {
    slug: 'ai-generated-images-content-credentials-c2pa',
    title: 'AI-Generated Images and Metadata: Content Credentials (C2PA) Explained',
    metaTitle: 'AI Images and Metadata: Content Credentials (C2PA) Explained',
    description:
      'Some AI image generators label their output with Content Credentials and IPTC metadata. What these labels are, how to check them, and why missing metadata proves nothing.',
    category: 'AI & photos',
    published: '2026-12-04',
    updated: '2026-12-04',
    answer:
      'Content Credentials are a signed record, built on the open C2PA standard, that sits inside an image file and says where it came from and how it was edited. Several AI tools add one, or an IPTC “digital source type”, to what they generate. When it is there, it is useful. But screenshots, most social uploads and metadata removers strip it, so an image without one could still be AI-made.',
    takeaways: [
      'C2PA is an open standard for attaching a tamper-evident origin record to media files; Content Credentials is its user-facing name.',
      'Some generators, including OpenAI’s and Adobe Firefly, attach Content Credentials to images they create.',
      'IPTC metadata has a field that can mark an image as created by a trained algorithm.',
      'Metadata is fragile. Absence of a label is not evidence that an image is authentic.',
    ],
    intro: [
      'Telling an AI image from a photo by eye gets harder every year. So the industry is trying something else: have the file carry its own history, written by the app that made it and signed so nobody can quietly change it.',
      'That history is called Content Credentials. It lives in the same hidden layer as camera settings and GPS. Here is what it records, who adds it, how to read it, and why you shouldn’t lean on it too hard.',
    ],
    sections: [
      {
        title: 'What C2PA and Content Credentials are',
        paragraphs: [
          'The Coalition for Content Provenance and Authenticity (C2PA) publishes an open technical standard for recording the origin and edit history of a media file. Its members include large technology and media companies such as Adobe, Microsoft, Google and OpenAI.',
          'A C2PA record, shown to people as **Content Credentials**, is embedded in the file and cryptographically signed. It can say which app or camera created the image, whether AI was used, and which edits were made. If someone alters the image after signing, the signature no longer matches, which makes tampering detectable.',
        ],
      },
      {
        title: 'Which AI tools label their images',
        bullets: [
          'OpenAI has added C2PA metadata to images generated with its image models.',
          'Adobe Firefly attaches Content Credentials to images it generates.',
          'Some camera makers and phone makers have started signing photos at capture, so a genuine photo can carry its own proof of origin.',
          'Google uses SynthID, an invisible watermark in the pixels rather than in metadata. Its SynthID Detector opened to the public in October 2026 and also recognises watermarks from partners such as OpenAI and NVIDIA.',
        ],
        paragraphs: [
          'Policies change quickly, so check each tool’s current documentation if you rely on a specific label.',
        ],
      },
      {
        title: 'The IPTC “digital source type” field',
        paragraphs: [
          'Separately from C2PA, the IPTC photo metadata standard includes a field called Digital Source Type. One of its values describes media created by a trained algorithm, in other words generated by AI. Some generators and editing apps write this value, and some platforms have said they read signals like this, along with C2PA, when deciding whether to label a post as AI-made.',
        ],
      },
      {
        title: 'How to check an image for AI labels',
        steps: [
          'Upload the original file, not a screenshot, to the official Content Credentials verify site (contentcredentials.org/verify) to read and validate a C2PA record.',
          'Use a metadata viewer such as our [EXIF Viewer](/exif-viewer) to see what other metadata the file contains, such as camera model, software and dates.',
          'Look for platform labels (“AI info”, “Made with AI”) where the image was posted, keeping in mind that they rely on the same fragile metadata.',
        ],
        tip: 'A genuine camera photo with full EXIF (camera model, lens, exposure settings) is a good sign, but EXIF can be edited too. Treat metadata as evidence, not proof.',
      },
      {
        title: 'Why missing metadata proves nothing',
        paragraphs: [
          'Metadata is easy to lose. Taking a screenshot creates a new file without it. Many social platforms strip metadata on upload. Converting or compressing an image in many tools drops it. Metadata removers, including ours, are designed to delete hidden data, and can remove provenance records along with GPS and camera details.',
          'So an image with Content Credentials tells you something useful about its origin. An image without them tells you almost nothing: it may be AI-made with the label stripped, or a real photo that was simply re-saved. For the other checks worth running, see [how to tell if a photo is AI-generated](/blog/how-to-tell-if-a-photo-is-ai-generated).',
        ],
      },
      {
        title: 'Privacy or provenance: what should you keep?',
        bullets: [
          'Sharing personal photos? Privacy usually wins. Remove GPS and personal details with the [EXIF remover](/remove-exif-data).',
          'Publishing your own creative work or journalism? Keep Content Credentials, and avoid running those files through metadata removers or converters that drop them.',
          'Need both? Remove only the location on your device (see our [iPhone and Android guide](/blog/remove-location-from-photos-iphone-android)) and leave other metadata in place.',
        ],
      },
    ],
    faqs: [
      { q: 'Can I tell if an image is AI-generated from its metadata?', a: 'Sometimes. If it carries Content Credentials or an IPTC digital source type marking it as AI-generated, that is a strong signal. If it carries nothing, you can’t conclude anything, because metadata is often stripped.' },
      { q: 'Does a screenshot remove Content Credentials?', a: 'Yes. A screenshot is a new image file and does not carry over the original’s metadata or signed record.' },
      { q: 'Is a watermark like SynthID the same as metadata?', a: 'No. SynthID is embedded in the pixels and is designed to survive common edits, while metadata sits alongside the image data and is easily removed. They are complementary approaches.' },
      { q: 'Will removing EXIF data delete Content Credentials?', a: 'It can. Metadata removers are built to delete hidden data, so don’t run files through one if you want to keep their provenance record.' },
    ],
    tools: ['exif-viewer', 'remove-exif', 'photo-location-finder'],
  },
  {
    slug: 'remove-location-from-photos-iphone-android',
    title: 'How to Remove Location from Photos on iPhone and Android Before Sharing',
    metaTitle: 'Remove Location from Photos on iPhone and Android (2026)',
    description:
      'Step-by-step: remove GPS location from a photo on iPhone and Android, stop your camera saving it, and know which apps strip location for you and which don’t.',
    category: 'Privacy',
    published: '2026-12-04',
    updated: '2026-12-04',
    answer:
      'On iPhone, tap Share › Options and turn off Location before sending, or open the photo, tap the info (i) button and choose Adjust › No Location. On Android, open the photo in Google Photos, swipe up and remove the location, or turn off location tags in the Camera app. To clean many photos at once, use a browser-based EXIF remover.',
    takeaways: [
      'Your phone stores GPS coordinates inside every photo while camera location is on.',
      'Both iPhone and Android let you remove location per photo or turn it off at the source.',
      'Big social platforms strip location on upload, but email, AirDrop, cloud links and “send as file” usually keep it.',
      'For batches, or to also remove camera and date details, use an EXIF remover.',
    ],
    intro: [
      'Selling a sofa online? The photo you took in your living room very likely has your home’s coordinates inside it, accurate to a few metres. Phones add location by default, and most people never notice, because the gallery only shows it as a small map.',
      'Removing it takes a few taps on either platform. Below are the exact steps, how to stop it being added in the first place, and how to check it’s gone.',
    ],
    sections: [
      {
        title: 'iPhone: remove location before you share',
        steps: [
          'Open the photo in Photos and tap the Share button.',
          'Tap Options at the top of the share sheet.',
          'Turn off Location, then tap Done and share as usual.',
        ],
        paragraphs: [
          'This removes the location from the copy you send; the photo in your library keeps it. To remove it from the photo itself, open it, tap the info (i) button (or swipe up), tap Adjust next to the location and choose No Location.',
        ],
      },
      {
        title: 'iPhone: stop the camera saving location',
        steps: [
          'Open Settings › Privacy & Security › Location Services.',
          'Tap Camera.',
          'Choose Never.',
        ],
        tip: 'You lose the map view in Photos for new pictures. If you like that feature, keep location on and remove it only when sharing.',
      },
      {
        title: 'Android: remove location from a photo',
        paragraphs: [
          'Menus differ between phone makers and Android versions, but in Google Photos the steps are usually:',
        ],
        steps: [
          'Open the photo and swipe up (or tap the three-dot menu) to see its details.',
          'Tap the location.',
          'Choose the option to remove it.',
        ],
      },
      {
        title: 'Android: stop the camera saving location',
        paragraphs: [
          'Open the Camera app, go to its settings, and turn off the option to save or tag location. On Samsung phones it is usually called Location tags; on Google Pixel it is Save location. Google Photos also has a sharing setting to hide location data from photos you share by link.',
        ],
      },
      {
        title: 'Which apps remove location for you?',
        bullets: [
          '**Usually removed on upload:** Facebook, Instagram, WhatsApp (as a normal photo), X and most large social platforms.',
          '**Usually kept:** email attachments, AirDrop, cloud-storage links, many forums and websites, and photos sent as a “document” or file in messaging apps.',
          'Platforms change their behaviour, so if location really matters, remove it yourself before sending.',
        ],
      },
      {
        title: 'Remove location from many photos at once',
        paragraphs: [
          'Phone menus work one photo at a time and usually remove only the location. To clean a whole batch, and also remove the camera model, dates and other details, drop up to 20 photos into our [EXIF remover](/remove-exif-data). It runs in your browser, so the photos are never uploaded, and it confirms each file is clean.',
        ],
      },
      {
        title: 'How to check the location is gone',
        paragraphs: [
          'Open the cleaned photo in our [Photo Location Finder](/photo-location-finder) or [EXIF Viewer](/exif-viewer). If there is no GPS data, it will say so. On iPhone you can also swipe up on a photo: if no map appears, there is no location stored.',
        ],
      },
    ],
    faqs: [
      { q: 'Does turning off location for the camera remove it from old photos?', a: 'No. It only affects new photos. Remove location from existing photos individually, or clean them in a batch with an EXIF remover.' },
      { q: 'Does WhatsApp send my photo’s location?', a: 'Photos sent normally are compressed and stripped of metadata. Photos sent as a document keep the original file, including any location.' },
      { q: 'Does a screenshot remove location?', a: 'A screenshot doesn’t carry the original’s GPS data, but it lowers quality and adds its own details. Removing the metadata keeps the full-quality photo.' },
      { q: 'Is removing location enough to stay private?', a: 'It removes exact coordinates, but the picture can still give the place away. Check backgrounds for house numbers, street signs and landmarks.' },
    ],
    tools: ['remove-exif', 'photo-location-finder', 'exif-viewer'],
  },
  {
    slug: 'does-converting-heic-to-jpg-remove-gps',
    title: 'Does Converting HEIC to JPG Remove GPS and EXIF Data?',
    metaTitle: 'Does Converting HEIC to JPG Remove GPS and EXIF Data?',
    description:
      'It depends on the converter. Which methods keep location and camera data when you convert iPhone HEIC photos to JPG, which remove it, and how to check.',
    category: 'Guides',
    published: '2026-12-04',
    updated: '2026-12-04',
    answer:
      'It depends on how you convert. Browser-based converters that redraw the image, including PinPixl’s, usually output only the picture, so GPS, dates and camera details are dropped. Desktop apps and the iPhone’s own automatic conversion generally keep the metadata. Check the result with an EXIF viewer if it matters.',
    takeaways: [
      'HEIC photos from an iPhone usually contain GPS location, date taken and camera details.',
      'Whether a converter keeps that data depends on how it works, not on the file format.',
      'PinPixl’s HEIC to JPG converter does not carry metadata over, which suits sharing.',
      'Need the location back? Add it with a geotagging tool after converting.',
    ],
    intro: [
      'Your iPhone saves photos as HEIC, and sooner or later something refuses to open one: a Windows laptop, a job portal, a relative’s old tablet. So you convert to JPG. What few people think about is the hidden data that comes along: where the photo was taken, when, and on which phone.',
      'Whether that data survives depends entirely on the tool. Sometimes losing it is exactly what you want, and sometimes it isn’t.',
    ],
    sections: [
      {
        title: 'What metadata an iPhone HEIC photo contains',
        bullets: [
          'GPS coordinates, if camera location was on.',
          'Date and time the photo was taken.',
          'Device model, lens and camera settings.',
          'Orientation, and sometimes edit information from the Photos app.',
        ],
      },
      {
        title: 'Converters that remove metadata',
        paragraphs: [
          'Many online converters decode the HEIC image and draw it again as a new JPG. Because only the pixels are drawn, the metadata is not copied across. Our [HEIC to JPG converter](/heic-to-jpg) works this way, in your browser: the JPG you download contains the image only.',
          'That is usually what people want when sharing: a photo that opens everywhere and doesn’t reveal where it was taken.',
        ],
      },
      {
        title: 'Methods that usually keep metadata',
        bullets: [
          'The iPhone’s own conversion when you transfer photos to a computer with the Automatic setting (Settings › Photos › Transfer to Mac or PC).',
          'Exporting from desktop apps such as Preview or Photos on a Mac.',
          'Some server-based converters and image editors, depending on their settings.',
        ],
        paragraphs: [
          'Behaviour can change between versions, so if keeping or removing the data matters, check the result rather than assuming.',
        ],
      },
      {
        title: 'How to check what your JPG kept',
        steps: [
          'Open the converted JPG in our [EXIF Viewer](/exif-viewer).',
          'Look for GPS coordinates, date taken and camera model.',
          'If GPS is there and you don’t want it, run the file through the [EXIF remover](/remove-exif-data).',
        ],
      },
      {
        title: 'Want to keep the location?',
        paragraphs: [
          'If you converted with a tool that dropped the metadata but you need the location, for example for a photo library or project records, add it back with the [Geo Tagging Tool](/free-geo-tagging-tool): upload the JPG, pin the place on the map and download the geotagged photo.',
        ],
      },
    ],
    faqs: [
      { q: 'Does PinPixl’s HEIC to JPG converter keep the location?', a: 'No. It outputs the image only, so GPS, date taken and camera details are not carried over. Use the Geo Tagging Tool afterwards if you want to add a location.' },
      { q: 'Does converting HEIC to JPG reduce quality?', a: 'JPG is lossy, but at high quality settings the difference is very hard to see. Choose HEIC to PNG if you need a lossless copy for editing.' },
      { q: 'Why does my converted photo appear sideways?', a: 'Orientation is stored as metadata. Good converters apply the rotation to the pixels before saving, so the JPG displays upright even without the tag.' },
    ],
    tools: ['heic-to-jpg', 'exif-viewer', 'geotag'],
  },
  {
    slug: 'compress-image-to-20kb-50kb-100kb-for-online-forms',
    title: 'How to Compress a Photo to 20KB, 50KB or 100KB for Online Forms',
    metaTitle: 'Compress a Photo to 20KB, 50KB or 100KB for Online Forms',
    description:
      'Exam, job and government forms often reject photos over a size limit. How to get a clear photo or signature under 20KB, 50KB or 100KB, and why uploads still get rejected.',
    category: 'Guides',
    published: '2026-12-04',
    updated: '2026-12-04',
    answer:
      'Crop the photo to what the form asks for, save it as JPG, then use a compress-to-size tool set to the exact limit, such as 20KB, 50KB or 100KB. Also check the form’s pixel dimensions and minimum size, because many uploads are rejected for those rather than for being too large.',
    takeaways: [
      'KB is file size; pixels are dimensions. Forms often limit both.',
      'Crop first: a smaller area compresses to a clear image at a lower KB.',
      'JPG is the format almost every form expects for photos and signatures.',
      'Some portals also set a minimum size, so a file can be rejected for being too small.',
    ],
    intro: [
      'You have the form open, the photo ready, and the portal says “file size must not exceed 50KB”. Your phone photo is 3MB. Exam boards, job portals and visa sites all do this, and they rarely tell you how to fix it.',
      'Getting under the limit is easy. Getting under it with a face that is still recognisable takes a little more care. This is the order that works.',
    ],
    sections: [
      {
        title: 'Read the requirements first',
        bullets: [
          'Maximum file size (for example 50KB) and, sometimes, a minimum (for example 10KB).',
          'Format, almost always JPG or JPEG.',
          'Dimensions in pixels or centimetres, for example a specific width and height.',
          'Background colour and how much of the face should show.',
        ],
        tip: 'Requirements differ between portals and change from year to year. Always follow the official notice for the form you are filling in.',
      },
      {
        title: 'Step by step',
        steps: [
          'Take the photo against a plain, light background in even light, or scan the signature on white paper in dark ink.',
          'Crop it to the shape the form asks for. Use our [Image Resizer](/image-resizer) if exact pixel dimensions are required.',
          'Make sure it is a JPG. Convert HEIC or PNG files with the [image converter](/image-converter) if needed.',
          'Open the matching tool: [compress to 20KB](/compress-image-to-20kb), [50KB](/compress-image-to-50kb), [100KB](/compress-image-to-100kb) or [200KB](/compress-image-to-200kb).',
          'Download the result and check it is still sharp enough to recognise the face or read the signature.',
        ],
      },
      {
        title: 'Why your upload is still rejected',
        bullets: [
          '**Wrong dimensions:** the KB is fine but the width and height don’t match what the form expects.',
          '**Too small:** some portals reject files below a minimum size.',
          '**Wrong format:** a PNG or HEIC renamed to .jpg is still not a real JPG. Convert it properly.',
          '**Unclear image:** compressed too far, the face or signature becomes unreadable and may be rejected on review.',
        ],
      },
      {
        title: 'Tips for a clear image at a small size',
        bullets: [
          'Crop tightly. Fewer pixels of background means more quality for the face.',
          'Plain backgrounds compress far better than busy ones.',
          'Avoid shadows and dark lighting, which add noise and make files bigger.',
          'Resize to the required dimensions before compressing; a 4000-pixel photo squeezed to 20KB looks worse than a 400-pixel one.',
        ],
      },
      {
        title: 'Privacy',
        paragraphs: [
          'Our compress-to-size tools run in your browser, so your photo and signature are never uploaded. That matters for identity documents. If you are sharing the original elsewhere, consider removing its metadata with the [EXIF remover](/remove-exif-data).',
        ],
      },
    ],
    faqs: [
      { q: 'How do I reduce a photo to 20KB without losing quality?', a: 'Some quality loss is unavoidable at 20KB, but you can keep the face clear by cropping tightly, using a plain background and resizing to the required dimensions before compressing.' },
      { q: 'What is the difference between KB and pixels?', a: 'KB measures file size (how much storage the file takes). Pixels measure dimensions (width × height). A form can limit both, so check each one.' },
      { q: 'Why does the form say my file is too small?', a: 'Some portals set a minimum file size to avoid unreadable images. Compress to a value just under the maximum rather than as small as possible.' },
      { q: 'Is it safe to compress my ID photo online?', a: 'With PinPixl’s compress-to-size tools the file never leaves your browser. With other sites, check their privacy policy before uploading identity documents.' },
    ],
    tools: ['compress-to-20kb', 'compress-to-50kb', 'image-resizer'],
  },
  ...MCP_POSTS,
];

export const postBySlug = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);
