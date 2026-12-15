'use client';

import { useState } from 'react';
import { Download, FileImage, Loader2 } from 'lucide-react';
import FileDrop from '../FileDrop';
import { downloadBlob, downloadZip, encodeCanvas, formatBytes } from '@/lib/imageIO';
import { baseName, MAX_PDF_BYTES, PDF_ACCEPT, renderPage } from '@/lib/pdfTools';
import { FileHeader, PagePicker, panel, PasswordPrompt, PrimaryButton, Segmented, usePdfDoc } from './shared';

type Fmt = 'jpg' | 'png';
type Result = { page: number; name: string; blob: Blob };

/** Turns PDF pages into JPG or PNG images, entirely in the browser (pdf.js). */
export default function PdfToImage({ format = 'jpg' }: { format?: Fmt }) {
  const [file, setFile] = useState<File | null>(null);
  const { doc, loading, error: openError, needsPassword, submitPassword, reset } = usePdfDoc(file);
  const [selected, setSelected] = useState<number[] | null>(null);
  const [fmt, setFmt] = useState<Fmt>(format);
  const [dpi, setDpi] = useState(150);
  const [quality, setQuality] = useState(90);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Result[]>([]);

  const pages = selected ?? (doc ? Array.from({ length: doc.numPages }, (_, i) => i + 1) : []);
  const changed = () => setResults([]);

  const clear = () => {
    setFile(null);
    setSelected(null);
    setResults([]);
    setError(null);
    reset();
  };

  const convert = async () => {
    if (!doc || !file) return;
    setBusy(true);
    setError(null);
    setResults([]);
    setProgress(0);
    const out: Result[] = [];
    const pad = String(doc.numPages).length;
    try {
      for (const p of pages) {
        const canvas = await renderPage(doc, p, dpi / 72);
        const blob = await encodeCanvas(canvas, fmt === 'png' ? 'image/png' : 'image/jpeg', quality / 100);
        canvas.width = canvas.height = 0; // free the memory right away
        out.push({ page: p, name: `${baseName(file.name)}-page-${String(p).padStart(pad, '0')}.${fmt}`, blob });
        setProgress(out.length);
      }
      setResults(out);
    } catch (e: any) {
      setError(e?.message || 'Could not convert this PDF.');
    } finally {
      setBusy(false);
    }
  };

  const total = results.reduce((s, r) => s + r.blob.size, 0);

  if (!file) {
    return <FileDrop onFiles={(f) => setFile(f[0])} accept={PDF_ACCEPT} multiple={false} maxSize={MAX_PDF_BYTES} title="Drop a PDF here or click to choose" />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        <FileHeader file={file} pages={doc?.numPages} onClear={clear} />
        {needsPassword && !doc && <PasswordPrompt error={openError} onSubmit={submitPassword} />}
        {openError && !needsPassword && <p className="text-sm font-medium text-red-600" role="alert">{openError}</p>}
        {loading && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Opening PDF…</p>}
        {doc && <PagePicker doc={doc} selected={pages} onChange={(p) => { setSelected(p); changed(); }} />}
      </div>

      <aside className={panel}>
        <Segmented label="Image format" value={fmt} options={[['jpg', 'JPG'], ['png', 'PNG']]} onChange={(v) => { setFmt(v); changed(); }} />
        <Segmented
          label="Resolution"
          value={dpi}
          options={[[72, '72 DPI'], [150, '150 DPI'], [300, '300 DPI']]}
          onChange={(v) => { setDpi(v); changed(); }}
        />
        <p className="-mt-3 text-xs text-slate-500">150 DPI suits screens and email. Pick 300 DPI for printing or reading small text.</p>
        {fmt === 'jpg' && (
          <div>
            <label htmlFor="pdf-q" className="flex items-center justify-between text-sm font-bold text-slate-900">
              JPG quality <span className="font-mono text-xs text-blue-700">{quality}%</span>
            </label>
            <input id="pdf-q" type="range" min={50} max={100} value={quality} onChange={(e) => { setQuality(Number(e.target.value)); changed(); }} className="mt-2 w-full accent-blue-600" />
          </div>
        )}

        <PrimaryButton busy={busy} disabled={!doc || !pages.length} onClick={convert} icon={<FileImage className="h-5 w-5" aria-hidden />}>
          {busy ? `Converting ${progress + 1} of ${pages.length}…` : `Convert ${pages.length || ''} ${pages.length === 1 ? 'page' : 'pages'} to ${fmt.toUpperCase()}`}
        </PrimaryButton>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

        {results.length > 0 && (
          <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
            <p className="text-sm font-semibold text-slate-800">
              {results.length} {results.length === 1 ? 'image' : 'images'} · {formatBytes(total)}
            </p>
            <button
              type="button"
              onClick={() => (results.length === 1 ? downloadBlob(results[0].blob, results[0].name) : downloadZip(results, `${baseName(file.name)}-${fmt}.zip`))}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-bold text-white hover:bg-emerald-700"
            >
              <Download className="h-5 w-5" aria-hidden /> {results.length === 1 ? `Download ${fmt.toUpperCase()}` : 'Download all (ZIP)'}
            </button>
            {results.length > 1 && (
              <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto">
                {results.map((r) => (
                  <li key={r.page} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600">Page {r.page} · {formatBytes(r.blob.size)}</span>
                    <button type="button" onClick={() => downloadBlob(r.blob, r.name)} className="font-bold text-emerald-700 hover:underline">Download</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
