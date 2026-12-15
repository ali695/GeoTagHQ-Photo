'use client';

// Browser-side PDF helpers built on two open-source libraries:
// - pdf.js (Mozilla, Apache-2.0) to read and render pages
// - pdf-lib (MIT) to create, merge, split and stamp PDFs
// Both are loaded on demand, so pages without PDF tools never download them.
// Worker, fonts and decoders are served from /vendor/pdfjs (see scripts/copy-vendor.mjs).

import type { PDFDocumentProxy } from 'pdfjs-dist';

export const PDF_ACCEPT = { 'application/pdf': ['.pdf'] };
export const MAX_PDF_BYTES = 100 * 1024 * 1024;

const VENDOR = '/vendor/pdfjs/';

let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null;
/** pdf.js "legacy" build: includes polyfills, so it also works in older Safari and Chrome. */
export function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist/legacy/build/pdf.mjs').then((m) => {
      const lib = m as unknown as typeof import('pdfjs-dist');
      lib.GlobalWorkerOptions.workerSrc = `${VENDOR}pdf.worker.min.mjs`;
      return lib;
    });
  }
  return pdfjsPromise;
}

export const loadPdfLib = () => import('pdf-lib');

export class PdfPasswordError extends Error {}

/** Opens a PDF with pdf.js. Throws PdfPasswordError for protected files without (or with a wrong) password. */
export async function openPdf(file: Blob, password?: string): Promise<PDFDocumentProxy> {
  const pdfjs = await loadPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({
    data,
    password,
    isEvalSupported: false, // the site's CSP doesn't allow eval
    cMapUrl: `${VENDOR}cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${VENDOR}standard_fonts/`,
    iccUrl: `${VENDOR}iccs/`,
    wasmUrl: `${VENDOR}wasm/`,
  } as Parameters<typeof pdfjs.getDocument>[0]);
  try {
    return await task.promise;
  } catch (e: any) {
    if (e?.name === 'PasswordException') throw new PdfPasswordError(e.code === 2 ? 'Wrong password.' : 'This PDF is password protected.');
    if (e?.name === 'InvalidPDFException') throw new Error('This file is not a valid PDF or it is damaged.');
    throw e;
  }
}

/** Renders one page (1-based) to a canvas at the given scale (1 = 72 dpi). */
export async function renderPage(doc: PDFDocumentProxy, pageNumber: number, scale: number, background = '#ffffff'): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  // Browsers cap canvas size (about 16k px a side / 268M pixels); stay well inside it.
  const maxSide = 12000;
  const shrink = Math.min(1, maxSide / Math.max(viewport.width, viewport.height));
  const vp = shrink < 1 ? page.getViewport({ scale: scale * shrink }) : viewport;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available in this browser.');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport: vp, canvas } as any).promise;
  page.cleanup();
  return canvas;
}

/**
 * Parses a page selection like "1-3, 5, 8-" into sorted unique 1-based page numbers.
 * Returns null when the text is invalid or selects nothing.
 */
export function parsePageRanges(text: string, pageCount: number): number[] | null {
  const out = new Set<number>();
  const parts = text.split(/[,;\s]+/).filter(Boolean);
  if (!parts.length) return null;
  for (const part of parts) {
    const m = part.match(/^(\d*)\s*-\s*(\d*)$/) || part.match(/^(\d+)$/);
    if (!m) return null;
    let a: number, b: number;
    if (m.length === 2) a = b = Number(m[1]);
    else {
      a = m[1] ? Number(m[1]) : 1;
      b = m[2] ? Number(m[2]) : pageCount;
    }
    if (!a || !b || a > b) return null;
    for (let p = a; p <= Math.min(b, pageCount); p++) out.add(p);
  }
  return out.size ? [...out].sort((x, y) => x - y) : null;
}

/** Groups page numbers back into a compact label: [1,2,3,5] -> "1-3, 5". */
export function rangesLabel(pages: number[]): string {
  const parts: string[] = [];
  for (let i = 0; i < pages.length; i++) {
    let j = i;
    while (j + 1 < pages.length && pages[j + 1] === pages[j] + 1) j++;
    parts.push(i === j ? `${pages[i]}` : `${pages[i]}-${pages[j]}`);
    i = j;
  }
  return parts.join(', ');
}

/** Opens a PDF with pdf-lib for editing. Encrypted files are reported clearly. */
export async function loadForEdit(file: Blob) {
  const { PDFDocument } = await loadPdfLib();
  const bytes = await file.arrayBuffer();
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (e: any) {
    if (/encrypt/i.test(e?.message || '')) throw new PdfPasswordError('This PDF is password protected. Remove the password first, then try again.');
    throw new Error('This file is not a valid PDF or it is damaged.');
  }
}

export const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' });
export const baseName = (name: string) => name.replace(/\.[^.]+$/, '') || 'document';
