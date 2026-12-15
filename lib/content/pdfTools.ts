import type { Landing } from './landing';

// English content for the PDF tools (PDF to image, merge, split, sign).

function pdfToImageLanding(fmt: 'JPG' | 'PNG'): Landing {
  const jpg = fmt === 'JPG';
  return {
    id: jpg ? 'pdf-to-jpg' : 'pdf-to-png',
    metaTitle: jpg ? 'PDF to JPG Converter – Free Online, High Quality, No Upload' : 'PDF to PNG Converter – Free Online, High Quality, No Upload',
    metaDescription: jpg
      ? 'Convert PDF to JPG free in your browser. Turn every page or only the pages you pick into high-quality JPG images at up to 300 DPI. No upload, no sign-up.'
      : 'Convert PDF to PNG free. Save PDF pages as sharp, lossless PNG images at 72, 150 or 300 DPI. Runs in your browser: no upload, no watermark.',
    h1: jpg ? 'PDF to JPG: Convert PDF Pages to Images' : 'PDF to PNG: Save PDF Pages as PNG Images',
    subtitle: jpg
      ? 'Turn a PDF into JPG images, one image per page. Pick the pages and the resolution, then download them one by one or together as a ZIP.'
      : 'Save PDF pages as crisp PNG images for slides, documents and websites. Text and line art stay sharp because PNG is lossless.',
    chips: ['100% free', 'Up to 300 DPI', 'Pick the pages', 'No upload'],
    privacy: 'browser',
    privacyNote: 'Your PDF is opened and rendered inside your browser. It is never uploaded to a server.',
    stepsTitle: jpg ? 'How to convert a PDF to JPG' : 'How to convert a PDF to PNG',
    steps: [
      { title: 'Add your PDF', desc: 'Drop a PDF up to 100 MB. Password-protected files work too: you type the password in your browser.' },
      { title: 'Choose pages and quality', desc: 'Keep all pages or click the ones you want. Pick 150 DPI for screens or 300 DPI for print.' },
      { title: 'Convert and download', desc: 'Download a single image, or every page together in one ZIP file.' },
    ],
    sections: [
      {
        title: jpg ? 'JPG or PNG?' : 'PNG or JPG?',
        bullets: [
          'JPG makes smaller files and is best for scanned pages and pages full of photos.',
          'PNG is lossless, so text, charts and diagrams keep perfectly sharp edges. Files are larger.',
          'Uploading a page to a form that only accepts images? JPG at 150 DPI is usually small enough.',
        ],
      },
      {
        title: 'Which resolution should I pick?',
        paragraphs: [
          '72 DPI matches the page size on screen and gives small files for previews. 150 DPI is sharp on phones and laptops and is a good default. 300 DPI is print quality and makes small print readable when you zoom in, at about four times the file size of 150 DPI.',
        ],
      },
      {
        title: 'Private by design',
        paragraphs: [
          'Most PDF converters upload your document to their servers. This one uses pdf.js, the PDF engine built into Firefox, to draw each page inside your browser. Contracts, bank statements and IDs never leave your device.',
        ],
      },
    ],
    table: {
      title: 'Image size of one A4 / Letter page',
      headers: ['Resolution', 'Pixels (approx.)', 'Good for'],
      rows: [
        ['72 DPI', '600 × 840', 'Thumbnails and previews'],
        ['150 DPI', '1,240 × 1,750', 'Screens, email, web forms'],
        ['300 DPI', '2,480 × 3,510', 'Printing and small text'],
      ],
    },
    faqs: [
      { q: `How do I convert a PDF to ${fmt}?`, a: `Add the PDF, keep all pages or select the ones you need, choose a resolution and click Convert. Each page becomes one ${fmt} image.` },
      { q: 'Can I convert only some pages?', a: 'Yes. Click page thumbnails to select them, or type ranges such as 1-3, 7, 10-.' },
      { q: 'Is my PDF uploaded?', a: 'No. Pages are rendered in your browser, so the file never leaves your device.' },
      { q: 'Does it work with password-protected PDFs?', a: 'Yes, if you know the password. You type it in your browser and it is only used to open the file.' },
      { q: 'How many pages can I convert?', a: 'There is no page limit. Very long PDFs at 300 DPI take longer and need more memory, so convert them in parts on older phones.' },
    ],
    related: jpg
      ? ['pdf-to-png', 'jpg-to-pdf', 'merge-pdf', 'split-pdf', 'image-compressor', 'sign-pdf']
      : ['pdf-to-jpg', 'png-to-pdf', 'merge-pdf', 'split-pdf', 'png-to-jpg', 'sign-pdf'],
  };
}

export const PDF_TO_JPG = pdfToImageLanding('JPG');
export const PDF_TO_PNG = pdfToImageLanding('PNG');

export const MERGE_PDF: Landing = {
  id: 'merge-pdf',
  metaTitle: 'Merge PDF Files Online Free – Combine PDFs Into One',
  metaDescription: 'Merge PDF files online free. Combine up to 50 PDFs into one document in the order you choose. Runs in your browser: no upload, no watermark, no sign-up.',
  h1: 'Merge PDF: Combine PDF Files Into One',
  subtitle: 'Put several PDFs together into a single document. Set the order with the arrows and download the merged file in seconds.',
  chips: ['100% free', 'Up to 50 files', 'No upload', 'No watermark'],
  privacy: 'browser',
  privacyNote: 'PDFs are merged inside your browser. Your files are never uploaded.',
  stepsTitle: 'How to merge PDF files',
  steps: [
    { title: 'Add your PDFs', desc: 'Drop up to 50 PDF files, 100 MB each. The page count of each file is shown.' },
    { title: 'Set the order', desc: 'Use the up and down arrows. The files are joined from top to bottom.' },
    { title: 'Merge and download', desc: 'Click Merge PDFs and download one file with every page.' },
  ],
  sections: [
    {
      title: 'What stays the same',
      bullets: [
        'Pages are copied exactly: text stays selectable and searchable, and images keep their quality.',
        'Page sizes and orientation are kept, so A4 and Letter pages can sit in the same file.',
        'Nothing is added: no watermark, no cover page, no branding.',
      ],
    },
    {
      title: 'Common uses',
      bullets: [
        'Sending a job application as one file: cover letter, CV and references.',
        'Combining monthly statements, invoices or receipts for an accountant.',
        'Putting scanned pages back together into one document.',
      ],
    },
    {
      title: 'Need to remove pages first?',
      paragraphs: [
        'Use Split PDF to keep only the pages you need from a file, then merge the results here. To add photos to the bundle, turn them into a PDF with JPG to PDF first.',
      ],
    },
  ],
  faqs: [
    { q: 'How do I merge PDF files?', a: 'Add two or more PDFs, put them in order with the arrows and click Merge PDFs. Then download the combined file.' },
    { q: 'Is there a file limit?', a: 'Up to 50 files per merge and 100 MB per file. There is no daily limit.' },
    { q: 'Are my files uploaded?', a: 'No. The merge happens in your browser with pdf-lib, so your documents never leave your device.' },
    { q: 'Can I merge password-protected PDFs?', a: 'Not while they are locked. Open the file, save or print a copy without the password, then merge that copy.' },
    { q: 'Will the merged PDF be searchable?', a: 'Yes. Pages are copied as they are, so text that was selectable before stays selectable.' },
  ],
  related: ['split-pdf', 'jpg-to-pdf', 'pdf-to-jpg', 'sign-pdf', 'png-to-pdf', 'image-compressor'],
};

export const SPLIT_PDF: Landing = {
  id: 'split-pdf',
  metaTitle: 'Split PDF Online Free – Extract Pages or Split Into Files',
  metaDescription: 'Split PDF files free in your browser. Extract the pages you pick, split into multiple files, or split by page ranges. No upload, no watermark, no sign-up.',
  h1: 'Split PDF: Extract Pages or Split Into Separate Files',
  subtitle: 'Take the pages you need out of a PDF, or cut it into several smaller PDFs. Click thumbnails or type page ranges.',
  chips: ['100% free', 'Visual page picker', 'Ranges & every N pages', 'No upload'],
  privacy: 'browser',
  privacyNote: 'Your PDF is split inside your browser. It is never uploaded.',
  stepsTitle: 'How to split a PDF',
  steps: [
    { title: 'Add your PDF', desc: 'Drop a PDF up to 100 MB. Page previews appear so you can see what you are picking.' },
    { title: 'Choose how to split', desc: 'Pick pages, split every N pages, or type ranges such as 1-3, 4-10.' },
    { title: 'Download', desc: 'Get one PDF, or a ZIP with one PDF per part.' },
  ],
  sections: [
    {
      title: 'Three ways to split',
      bullets: [
        'Pick pages: click thumbnails (or type 2, 5-7) to copy just those pages into a new PDF. Tick the option to save each one as its own file.',
        'Every N pages: cut a long file into equal parts, for example every page on its own or every 10 pages.',
        'Ranges: type exactly which parts you want, one file each, for example 1-4, 5-12, 13-.',
      ],
    },
    {
      title: 'Removing pages from a PDF',
      paragraphs: [
        'To delete pages, select all the pages you want to keep and extract them. The new file has everything except the pages you left out. Your original file is not changed.',
      ],
    },
  ],
  faqs: [
    { q: 'How do I extract pages from a PDF?', a: 'Add the PDF, keep “Pick pages” selected, click the pages you want and press Extract pages.' },
    { q: 'How do I save every page as a separate PDF?', a: 'Choose “Every N” and keep 1 page per file. You get a ZIP with one PDF per page.' },
    { q: 'Does splitting reduce quality?', a: 'No. Pages are copied as they are, without re-compressing text or images.' },
    { q: 'Is my PDF uploaded?', a: 'No. Splitting happens in your browser and the file never leaves your device.' },
    { q: 'Can I split a password-protected PDF?', a: 'Remove the password first (open the file and save a copy without one), then split the copy.' },
  ],
  related: ['merge-pdf', 'pdf-to-jpg', 'sign-pdf', 'jpg-to-pdf', 'pdf-to-png', 'png-to-pdf'],
};

export const SIGN_PDF: Landing = {
  id: 'sign-pdf',
  metaTitle: 'Sign PDF Online Free – Add Your Signature to a PDF',
  metaDescription: 'Sign a PDF free without an account. Draw, type or upload your signature, add your name and the date, drag it into place and download. No upload, no watermark.',
  h1: 'Sign PDF: Add Your Signature to a PDF for Free',
  subtitle: 'Draw your signature with a mouse or finger, type it in a handwriting font, or upload a photo of it. Then place it on the page and download the signed PDF.',
  chips: ['100% free', 'Draw, type or upload', 'Add name & date', 'No sign-up'],
  privacy: 'browser',
  privacyNote: 'The PDF and your signature stay in your browser. Nothing is uploaded or stored.',
  stepsTitle: 'How to sign a PDF',
  steps: [
    { title: 'Add the PDF', desc: 'Drop the document you need to sign. Use Prev and Next to find the signature line.' },
    { title: 'Create your signature', desc: 'Draw it, type your name and pick a style, or upload a photo of your signature on paper.' },
    { title: 'Place it and download', desc: 'Drag the signature to the right spot, resize it, add the date if needed, then click Sign PDF.' },
  ],
  sections: [
    {
      title: 'Three ways to create a signature',
      bullets: [
        'Draw: sign with a mouse, trackpad, stylus or your finger on a phone.',
        'Type: write your name and choose one of four handwriting styles.',
        'Upload: take a photo of your signature on white paper. The paper background is removed so only the ink shows.',
      ],
    },
    {
      title: 'Is an electronic signature legal?',
      paragraphs: [
        'In the US (ESIGN Act and UETA), the UK (Electronic Communications Act 2000) and Canada (PIPEDA and provincial laws), an electronic signature is generally valid for most everyday agreements, forms and contracts. Some documents, such as wills or certain property deeds, may still need a wet-ink or witnessed signature. If you are unsure, check with the person asking for the signature.',
      ],
    },
    {
      title: 'Visible signature, not a certificate',
      paragraphs: [
        'This tool adds your signature as an image on the page, which is what most forms and agreements ask for. It does not add a certificate-based digital signature (the kind that shows a verified badge in Adobe Acrobat). Use a dedicated e-signature service when that is specifically required.',
      ],
    },
  ],
  faqs: [
    { q: 'How do I sign a PDF for free?', a: 'Add the PDF, draw or type your signature, drag it to the signature line and click Sign PDF. Download the signed copy. There is no account and no watermark.' },
    { q: 'Can I sign on my phone?', a: 'Yes. Draw your signature with your finger, then drag it into place on the page.' },
    { q: 'Can I add the date and my printed name?', a: 'Yes. Use “Add today’s date”, or type any text such as your name or initials and place it like a signature.' },
    { q: 'Is my document uploaded?', a: 'No. The PDF is rendered and signed in your browser, so it never leaves your device.' },
    { q: 'Can I sign several pages?', a: 'Yes. Move to another page and add the signature again from “Add again”. Every placed item is saved in the final PDF.' },
  ],
  related: ['merge-pdf', 'split-pdf', 'pdf-to-jpg', 'jpg-to-pdf', 'remove-background', 'compress-to-100kb'],
};
