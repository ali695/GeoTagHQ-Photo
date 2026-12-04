// AI-related guides. Same rules as blog.ts: plain words, no invented numbers,
// and anything a platform can change is dated or hedged.
import type { BlogPost } from './blog';

export const AI_POSTS: BlogPost[] = [
  {
    slug: 'how-to-tell-if-a-photo-is-ai-generated',
    title: 'How to Tell If a Photo Is AI-Generated (and When You Can’t)',
    metaTitle: 'How to Tell If a Photo Is AI-Generated: Checks That Work',
    description:
      'Check the file, check for a watermark, find the source, then look closely. A practical order of checks for spotting AI images, and why no single test can prove a photo is real.',
    category: 'AI & photos',
    published: '2026-12-05',
    updated: '2026-12-05',
    answer:
      'Check the file before you trust your eyes. Metadata such as Content Credentials or an IPTC “digital source type” can say outright that an image was made or edited with AI, and Google’s SynthID Detector can find invisible watermarks from several AI tools. After that, trace where the image first appeared and look for visual mistakes. A label proves AI was used; the lack of one proves nothing.',
    takeaways: [
      'Metadata is the fastest check, but most images online have had it stripped.',
      'A watermark checker only finds watermarks from the companies that use them.',
      'Finding the earliest copy of an image tells you more than staring at pixels.',
      'Online “AI detector” scores are guesses. Don’t accuse anyone on a score alone.',
    ],
    intro: [
      'A few years ago you could spot most AI images by counting fingers. That trick barely works now. Current image models get hands, text and lighting right most of the time, and a compressed copy on social media hides whatever small mistakes are left.',
      'What still works is a habit: look at the file first, then the source, and only then the picture itself. Here is the order we use, what each check can and can’t tell you, and where people go wrong.',
    ],
    sections: [
      {
        title: 'Start with the file, not your eyes',
        paragraphs: [
          'Many AI tools now write a note into the image file saying how it was made. Open the image in an [EXIF viewer](/exif-viewer) and look for these fields:',
        ],
        bullets: [
          '**Digital Source Type** (IPTC). A value like “trained algorithmic media” means the image was generated. “Composite with trained algorithmic media” or “edited using generative AI” means a real photo was changed with AI.',
          '**Credit** or **Software**. Google Photos writes “Edited with Google AI” after Magic Editor or Magic Eraser, and “Made by Google AI” for images from Pixel Studio or Gemini.',
          '**Content Credentials** (C2PA). A signed record of which app created or edited the file. Adobe’s generative features add one, as do several AI image generators. We explain these in [our guide to Content Credentials](/blog/ai-generated-images-content-credentials-c2pa).',
          '**Camera details**. A photo straight from a phone or camera usually has a make, model, lens, exposure and capture time. Their presence is a mild sign of a real photo, not proof.',
        ],
        tip:
          'Empty metadata is normal. Screenshots, WhatsApp, Instagram, Facebook and X all strip most of it, so “no data” only tells you the file has been passed around.',
      },
      {
        title: 'Check for an invisible watermark',
        paragraphs: [
          'Some companies hide a watermark in the pixels themselves, which survives where metadata does not. Google’s SynthID is the best known. Google opened its SynthID Detector to the public in October 2026, and it can find watermarks from Google’s own tools and from partners that have adopted SynthID, including OpenAI and NVIDIA.',
          'Read the result carefully. A match is strong evidence. No match only means no SynthID watermark was found; the image could still come from a tool that doesn’t use one.',
        ],
      },
      {
        title: 'Find where the image first appeared',
        paragraphs: [
          'This is the check that settles the most cases, and it has nothing to do with AI. Run a reverse image search with Google Lens, Bing Visual Search or TinEye and sort the results by date.',
        ],
        bullets: [
          'If the earliest copy comes from an account that posts AI art, you have your answer.',
          'If a “breaking news” photo has no copies from news agencies or people at the scene, be suspicious.',
          'If the picture shows up years before the event it supposedly shows, it is real but recycled, which is a different kind of fake.',
        ],
      },
      {
        title: 'Then look closely',
        paragraphs: [
          'Visual tells still catch older or cheaper models, so they are worth a minute. Zoom in on the parts image models find hard:',
        ],
        bullets: [
          '**Text.** Shop signs, labels, number plates and posters in the background often turn into near-letters.',
          '**Edges and small objects.** Earrings that don’t match, glasses that melt into hair, fingers fused around a cup.',
          '**Light and reflections.** Shadows pointing different ways, a mirror that shows the wrong scene, eyes with different reflections.',
          '**Crowds and patterns.** Background people with smeared faces, tiles or windows that repeat without making sense.',
          '**Skin and texture.** A smooth, airbrushed finish across the whole frame, even where a real camera would show noise.',
        ],
        tip:
          'A clean result here means little. Plenty of AI images pass every visual check, and plenty of real photos have odd shadows.',
      },
      {
        title: 'Ask whether the story fits',
        paragraphs: [
          'An image always makes a claim: this happened, here, on this day. Test the claim. Was the weather right? Does the street layout match a map? Are the landmarks in the right place? If the original file still has GPS data, our [Photo Location Finder](/photo-location-finder) shows exactly where it was taken, which you can compare with where it is said to be from.',
        ],
      },
      {
        title: 'What doesn’t work well',
        paragraphs: [
          'Websites that give an image a percentage score, like “87% AI”, are the weakest check on this list. They are trained on yesterday’s models, they often flag real photos that were edited or heavily compressed, and they disagree with each other.',
          'Use them, if at all, as one hint among several. Never use one to accuse a student, a photographer or a seller. And remember that metadata can be removed by anyone in seconds, so a missing label is never proof that a photo is real.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can I tell if a photo is AI-generated from its EXIF data?',
        a: 'Sometimes. If the file has an IPTC digital source type, an AI credit line or Content Credentials, it tells you directly. Most images online have had their metadata stripped, though, so in practice EXIF often shows nothing either way. Check with an [EXIF viewer](/exif-viewer).',
      },
      {
        q: 'If there is no AI label, is the photo real?',
        a: 'No. Labels are easy to remove, many tools never add one, and social apps strip metadata on upload. A label is evidence of AI use; its absence is not evidence of anything.',
      },
      {
        q: 'Are AI image detectors accurate?',
        a: 'Watermark checkers like SynthID Detector are reliable for the watermarks they know about. General “AI or not” detectors that score any image are much less reliable and produce false positives on real photos.',
      },
      {
        q: 'Can someone remove AI metadata from an image?',
        a: 'Yes. Saving through another app, taking a screenshot or using a metadata remover clears it. That is why metadata is only one of several checks. Invisible watermarks are harder to remove, but cropping and heavy edits can weaken them.',
      },
    ],
    tools: ['exif-viewer', 'photo-location-finder', 'remove-exif'],
  },
  {
    slug: 'instagram-ai-info-label-on-photos',
    title: 'Why Instagram Put an “AI info” Label on Your Photo',
    metaTitle: 'Instagram “AI info” Label: Why Real Photos Get It',
    description:
      'Instagram and Facebook add an “AI info” label when they detect AI signals in an image, even on real photos with a small edit. What triggers it, how to check a file before posting, and what to do.',
    category: 'AI & photos',
    published: '2026-12-05',
    updated: '2026-12-05',
    answer:
      'Meta adds “AI info” when it finds signs that an image was made or changed with AI. The main signs are metadata written by editing apps (Content Credentials or an IPTC “digital source type”), invisible watermarks from AI generators, and your own disclosure. A real photo can get the label after one generative edit, such as removing an object with Photoshop’s Generative Fill. You can see what your file carries by opening it in an EXIF viewer before you post.',
    takeaways: [
      'The label comes from signals inside the file, not from Meta judging the picture by eye.',
      'One generative edit can be enough, even on a photo that is otherwise untouched.',
      'Ordinary edits like exposure, colour and cropping don’t write AI metadata.',
      'If AI changed something that matters, the label is doing its job. Leave it.',
    ],
    intro: [
      'In 2024 a lot of photographers opened Instagram and found “Made with AI” under pictures they had taken themselves. Some had removed a stray bin or a power line. Some had only straightened a horizon. Meta renamed the label to “AI info” that summer after the complaints, but the way it works has not changed much.',
      'So what does Meta actually look for, why do real photos get caught, and how can you check a file before it goes up? Here is what we know.',
    ],
    sections: [
      {
        title: 'How the label changed',
        bullets: [
          '**May 2024:** Meta starts tagging images “Made with AI” on Facebook, Instagram and Threads.',
          '**July 2024:** after complaints that real photos were being tagged, the label becomes “AI info”. Meta said at the time it was changing the wording, not the detection.',
          '**September 2024:** for images that were only edited with AI, rather than generated, Meta moves the label into the post’s menu. Fully AI-generated images keep the visible label.',
        ],
        paragraphs: [
          'Meta can change this again at any time, so treat the details as how it worked when we wrote this.',
        ],
      },
      {
        title: 'What Meta looks for',
        paragraphs: [
          'Meta hasn’t published a full list, but it has said it reads industry signals. In practice that means three things:',
        ],
        steps: [
          '**Metadata in the file.** Content Credentials (the C2PA standard) and the IPTC digital source type field. Adobe’s generative tools, Google Photos’ AI edits and many AI image generators write these.',
          '**Invisible watermarks.** Marks hidden in the pixels by AI generators, such as Google’s SynthID.',
          '**Your disclosure.** Meta asks people to label realistic AI images and video themselves, and can add a label when they do.',
        ],
      },
      {
        title: 'Why real photos get the label',
        paragraphs: [
          'The label tracks the tool, not how much of the picture changed. Remove a small sign with a generative tool and the file can be marked the same way as an image made from scratch.',
          'Common triggers we see people ask about:',
        ],
        bullets: [
          'Removing or extending something with **Generative Fill** or **Generative Expand** in Photoshop.',
          'Using **Magic Eraser** or **Magic Editor** in Google Photos, which writes “Edited with Google AI” into the file.',
          'Running a photo through an AI upscaler or “enhance” app that adds its own credentials.',
          'Exporting from an app that attaches Content Credentials by default.',
        ],
        tip:
          'Not every AI-looking tool writes metadata. In 2024 PetaPixel found that Lightroom’s Generative Remove did not add C2PA data while Photoshop’s Generative Fill did. That kind of inconsistency is why two similar edits can end up treated differently.',
      },
      {
        title: 'Check your file before you post',
        steps: [
          'Export the final version you plan to upload.',
          'Open it in our [EXIF viewer](/exif-viewer). It runs in your browser, so the photo isn’t uploaded anywhere.',
          'Look for a **Digital Source Type** mentioning generative AI or algorithmic media, a **Credit** line such as “Edited with Google AI”, or Content Credentials.',
          'If you see them, expect Meta to add a label.',
        ],
      },
      {
        title: 'What to do about it',
        paragraphs: [
          'If AI added, removed or changed something a viewer would care about, the label is accurate. Keep it. Meta’s rules ask for disclosure of realistic AI content, and so do many contests, agencies and clients.',
          'If the change was trivial and you would rather not have the label, the honest fix is to make the edit another way: the classic healing brush, clone stamp or a crop do the same job without generative AI. Stripping metadata to hide a meaningful AI edit doesn’t really work anyway, since Meta also looks for watermarks, and it leaves viewers with a wrong impression.',
          'There is a separate, good reason to clean metadata before posting: privacy. Photos straight from a phone can carry GPS coordinates and the time they were taken. Our [EXIF remover](/remove-exif-data) clears that in your browser.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does the “AI info” label reduce reach?',
        a: 'Meta hasn’t said that it does, and we haven’t seen reliable evidence either way. Treat claims about reach penalties with caution.',
      },
      {
        q: 'Will editing in Lightroom or Snapseed trigger the label?',
        a: 'Normal adjustments such as exposure, colour, contrast and cropping don’t write AI metadata. Generative features are what add it, and even then it depends on the app and version.',
      },
      {
        q: 'Does Facebook use the same label?',
        a: 'Yes. Meta uses the same approach on Facebook, Instagram and Threads.',
      },
      {
        q: 'How do I see what AI metadata my photo has?',
        a: 'Open the file in an [EXIF viewer](/exif-viewer) and check the Digital Source Type, Credit and Software fields, plus any Content Credentials.',
      },
    ],
    tools: ['exif-viewer', 'remove-exif', 'photo-location-finder'],
  },
  {
    slug: 'phone-ai-photo-edits-metadata',
    title: 'Magic Eraser, Clean Up and Galaxy AI: How Phone AI Edits Mark Your Photos',
    metaTitle: 'Do Phone AI Edits Mark Your Photos? Google, Apple, Samsung',
    description:
      'Google Photos, Apple’s Clean Up and Samsung’s Galaxy AI all leave a trace when you edit a photo with AI. What each one adds, how to check it, and what survives when you share the picture.',
    category: 'AI & photos',
    published: '2026-12-05',
    updated: '2026-12-05',
    answer:
      'Yes, all three mark AI edits, in different ways. Google Photos writes “Edited with Google AI” and an IPTC digital source type into photos changed with Magic Editor, Magic Eraser or Zoom Enhance. Apple labels Clean Up edits in Photos and in the file’s metadata. Samsung adds a small visible watermark and metadata to generative edits. Metadata is often stripped when you share, but invisible watermarks such as SynthID are designed to survive.',
    takeaways: [
      'The marks are there to tell viewers a photo was changed, not to track you.',
      'Metadata labels disappear easily: messaging apps and screenshots remove them.',
      'Invisible watermarks are harder to remove and some platforms read them.',
      'For contests, listings, claims or news, say what you edited regardless of labels.',
    ],
    intro: [
      'Removing a stranger from the background used to take skill and ten minutes in a desktop editor. Now it is a tap. Google, Apple and Samsung all put AI erasers and generative editors in their phone galleries, and all three have decided those edits should be marked in some way.',
      'Here is what each one does to the file, how to see it for yourself, and why it matters more for some photos than others.',
    ],
    sections: [
      {
        title: 'Google Photos',
        paragraphs: [
          'Since late 2024, Google Photos writes IPTC metadata into images edited with **Magic Editor**, **Magic Eraser** and **Zoom Enhance**. The Credit field reads “Edited with Google AI”, and the Digital Source Type says the image was edited using generative AI. Images created from scratch in Pixel Studio or Gemini are credited “Made by Google AI”.',
          'You can see it in the app: open the photo, swipe up for details, and look for the AI info section. Google also adds its SynthID watermark to generative edits, which Google Search and Lens can detect. Google’s own help page notes that the metadata can be edited or removed.',
        ],
      },
      {
        title: 'Apple Photos (Clean Up)',
        paragraphs: [
          'Apple’s Clean Up tool, part of Apple Intelligence, removes objects from a photo. Apple has taken a more cautious line than its rivals: Clean Up removes things but doesn’t invent new scenes. Edited photos show a note in the Photos app saying they were modified with Clean Up, and a label is written into the image metadata.',
          'Apple has also said that newer versions of its software add an invisible SynthID watermark to some Apple Intelligence edits, Clean Up included. Earlier reports found the metadata label was not always kept when the photo was shared to other apps.',
        ],
      },
      {
        title: 'Samsung Galaxy AI',
        paragraphs: [
          'Samsung’s **Generative Edit**, introduced with the Galaxy S24, lets you move, resize or remove objects and fill in the gaps. Images saved after a generative edit get a small visible watermark in the bottom-left corner and metadata saying they were edited with AI.',
          'The visible mark is easy to crop out, which reviewers pointed out at launch. The metadata goes the same way as anyone else’s once the photo is sent through a messaging app.',
        ],
      },
      {
        title: 'How to check a photo yourself',
        steps: [
          'Get the original file: from the phone, or shared as a file or document, not through a chat app that compresses it.',
          'Don’t convert it first. Most browser converters, including our [HEIC to JPG converter](/heic-to-jpg), drop metadata, so check the original HEIC or JPG.',
          'Open it in an [EXIF viewer](/exif-viewer) and look at Credit, Software and Digital Source Type.',
        ],
      },
      {
        title: 'What survives when you share',
        bullets: [
          '**Messaging apps** such as WhatsApp strip most metadata from photos sent normally. Sending as a document keeps it.',
          '**Social networks** remove metadata from the copy viewers download, but they can read it when you upload. That is how Instagram and Facebook decide on their “AI info” label ([why that happens](/blog/instagram-ai-info-label-on-photos)).',
          '**Screenshots** start a fresh file with none of the original metadata.',
          '**Invisible watermarks** are built to survive compression and screenshots, though heavy cropping and editing can weaken them.',
        ],
      },
      {
        title: 'When it matters',
        paragraphs: [
          'For holiday photos, none of this matters much. Removing a photobomber is nobody’s business.',
          'It matters when a photo is evidence of something. A property listing, a car you are selling, an insurance claim, a damage report, a contest entry, a news photo. Removing a crack in a wall or a dent in a door with AI can be misleading even if nobody would spot it, and some contests and platforms ban generative edits outright. In those cases, say what you changed. Don’t rely on a label that may or may not survive.',
        ],
        tip:
          'If you share photos publicly, location data is the bigger privacy risk than AI labels. Phones often store exact GPS coordinates. Our [EXIF remover](/remove-exif-data) strips them in your browser.',
      },
    ],
    faqs: [
      {
        q: 'Does Magic Eraser add metadata to my photo?',
        a: 'Yes. Google Photos writes “Edited with Google AI” into the Credit field and marks the Digital Source Type as edited with generative AI after Magic Eraser, Magic Editor or Zoom Enhance.',
      },
      {
        q: 'Can I remove the Galaxy AI watermark?',
        a: 'The visible mark can be cropped out, and metadata is easy to remove. If the photo will be used as evidence or in a sale, removing it can mislead people, so disclose the edit instead.',
      },
      {
        q: 'Do normal phone edits add an AI label?',
        a: 'Brightness, colour, cropping and filters don’t. The labels are for AI tools that remove, add or generate content.',
      },
      {
        q: 'Why doesn’t my edited photo show any AI data?',
        a: 'Usually because the copy you have was shared through an app that strips metadata, or it is a screenshot. Check the original file from the phone.',
      },
    ],
    tools: ['exif-viewer', 'heic-to-jpg', 'remove-exif'],
  },
  {
    slug: 'before-you-upload-a-photo-to-chatgpt',
    title: 'Before You Upload a Photo to ChatGPT or Gemini: What the File Gives Away',
    metaTitle: 'Uploading Photos to ChatGPT or Gemini? What the File Reveals',
    description:
      'A photo you give an AI chatbot carries more than the picture: GPS, time, device and whatever is in the background. What to check before uploading, and the settings worth changing.',
    category: 'Privacy',
    published: '2026-12-05',
    updated: '2026-12-05',
    answer:
      'When you upload a photo to an AI chatbot, the service receives the file as you send it. That can include GPS coordinates, the time it was taken and your phone model, plus everything visible in the frame. Strip the metadata first, crop out anything you wouldn’t post publicly, and check whether your chats are used to train the model.',
    takeaways: [
      'Assume the whole file reaches the service, metadata included.',
      'Visible clues can give away a location even with no GPS data at all.',
      'Other people’s faces, documents and screens are the easiest things to overshare.',
      'Training settings are separate from deleting a chat. Check both.',
    ],
    intro: [
      'People upload photos to ChatGPT, Gemini and Claude all day: a rash, a bill, a plant, a broken washing machine, a screenshot of a contract. That is often genuinely useful. It is also easy to send more than you meant to.',
      'In April 2025 a trend went around where people asked ChatGPT to guess where a photo was taken. It was often right, from the view alone. That is a good reminder that a picture says a lot, and the file around it can say even more.',
    ],
    sections: [
      {
        title: 'What is inside the file',
        paragraphs: [
          'A photo straight from a phone usually carries EXIF metadata. Depending on your settings it can include:',
        ],
        bullets: [
          '**Exact GPS coordinates** of where it was taken, often accurate to a few metres.',
          '**Date and time**, down to the second.',
          '**Phone make and model**, lens and camera settings.',
          'Sometimes an **owner or artist name**, if your camera or software was set up with one.',
        ],
      },
      {
        title: 'Does the chatbot read that data?',
        paragraphs: [
          'The companies don’t clearly document what their models do with photo metadata. Reporting on the 2025 geolocation trend found the models mostly worked from what was visible, and in some tests they placed photos correctly even after the location data had been removed.',
          'The safe assumption is simple: the file you send is the file they get. If it contains your home coordinates, those coordinates are now on someone else’s server, whether or not the model looks at them.',
        ],
      },
      {
        title: 'What the picture itself shows',
        paragraphs: [
          'Removing metadata doesn’t touch the pixels. Before uploading, look at the edges and the background as if you were a stranger:',
        ],
        bullets: [
          'House numbers, street signs, shop names, the view from your window.',
          'Other people, especially children, who didn’t agree to be in an AI chat.',
          'Documents on a desk, letters with your address, boarding passes and their barcodes.',
          'Screens behind you showing emails, chats or bank details.',
          'Car number plates and parking permits.',
        ],
      },
      {
        title: 'A quick checklist before you upload',
        steps: [
          'Work on a copy, not the original in your gallery.',
          'Crop to the part the AI actually needs to see. A photo of a rash doesn’t need your bedroom in it.',
          'Remove the metadata. Our [EXIF remover](/remove-exif-data) does it in your browser without uploading the photo to us.',
          'If you want to see what was in the file first, open it in the [EXIF viewer](/exif-viewer).',
          'For screenshots, check the status bar and notifications along the top.',
        ],
      },
      {
        title: 'Settings worth checking',
        paragraphs: [
          'Most chatbots let you choose whether your conversations can be used to improve their models. In ChatGPT it is under Settings › Data controls › “Improve the model for everyone”. Gemini and Claude have similar controls in their privacy or activity settings. Names and menus change, so look for anything about training, activity or model improvement.',
          'Turning that off is not the same as deleting a chat, and deleting a chat is not always instant deletion from the company’s systems. If a photo is sensitive enough that this worries you, the better answer is not to upload it, or to crop it until it isn’t sensitive any more.',
        ],
      },
      {
        title: 'Photos at work',
        paragraphs: [
          'Photos of whiteboards, product prototypes, customer documents and site visits are easy to drop into a chatbot to get a summary. Check your employer’s policy first. Many companies only allow AI tools they have a contract with, because a contract controls what happens to the data and a personal account does not.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does ChatGPT see the GPS location in my photo?',
        a: 'OpenAI hasn’t clearly documented how its models use photo metadata. Assume the file reaches the service as sent, and remove location data first with an [EXIF remover](/remove-exif-data) if it matters to you.',
      },
      {
        q: 'Can AI find my location from a photo without GPS data?',
        a: 'Often, yes. Models can recognise landmarks, signs, plants, road markings and architecture. We explain how in [Can AI find where a photo was taken?](/blog/can-ai-find-where-a-photo-was-taken)',
      },
      {
        q: 'Is it safe to upload photos of documents to AI chatbots?',
        a: 'It depends on the document and your settings. Avoid IDs, passports, bank cards and medical records unless you are comfortable with the provider storing them. Crop or cover anything you don’t need help with.',
      },
      {
        q: 'Does taking a screenshot remove metadata?',
        a: 'A screenshot creates a new file without the original photo’s GPS data, but it captures everything visible on screen, including the status bar and notifications.',
      },
    ],
    tools: ['remove-exif', 'exif-viewer', 'photo-location-finder'],
  },
];
