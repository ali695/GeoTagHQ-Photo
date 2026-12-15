'use client';

import { useState } from 'react';
import { Download, Loader2, Scissors } from 'lucide-react';
import FileDrop from '../FileDrop';
import { downloadBlob, downloadZip, formatBytes } from '@/lib/imageIO';
import { baseName, loadForEdit, loadPdfLib, MAX_PDF_BYTES, parsePageRanges, PDF_ACCEPT, pdfBlob, rangesLabel } from '@/lib/pdfTools';
import { FileHeader, PagePicker, panel, PrimaryButton, Segmented, usePdfDoc } from './shared';

type Mode = 'extract' | 'every' | 'ranges';
type Part = { name: string; label: string; blob: Blob };

/** Plans the output files: each entry is the list of 1-based pages for one PDF. */
export function planSplit(mode: Mode, pageCount: number, opts: { selected: number[]; every: number; ranges: string; separate: boolean }): number[][] | string {
  if (mode === 'extract') {
    if (!opts.selected.length) return 'Select at least one page.';
    return opts.separate ? opts.selected.map((p) => [p]) : [opts.selected];
  }
  if (mode === 'every') {
    const n = Math.max(1, Math.floor(opts.every) || 1);
    const parts: number[][] = [];
    for (let s = 1; s <= pageCount; s += n) parts.push(Array.from({ length: Math.min(n, pageCount - s + 1) }, (_, i) => s + i));
    return parts;
  }
  const groups = opts.ranges.split(/[,;]+/).map((g) => g.trim()).filter(Boolean);
  if (!groups.length) return 'Type at least one range, like 1-3, 4-8.';
  const parts: number[][] = [];
  for (const g of groups) {
    const pages = parsePageRanges(g, pageCount);
    if (!pages) return `“${g}” is not a valid range for a ${pageCount}-page PDF.`;
    parts.push(pages);
  }
  return parts;
}

/** Splits a PDF into several files, or extracts pages into a new one (pdf-lib). */
export default function SplitPdf() {
  const [file, setFile] = useState<File | null>(null);
  const { doc, loading, error: openError, needsPassword, reset } = usePdfDoc(file);
  const [mode, setMode] = useState<Mode>('extract');
  const [selected, setSelected] = useState<number[]>([]);
  const [separate, setSeparate] = useState(false);
  const [every, setEvery] = useState(1);
  const [ranges, setRanges] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parts, setParts] = useState<Part[]>([]);

  const n = doc?.numPages || 0;
  const plan = doc ? planSplit(mode, n, { selected, every, ranges, separate }) : 'Add a PDF first.';
  const changed = () => setParts([]);

  const clear = () => {
    setFile(null);
    setSelected([]);
    setParts([]);
    setError(null);
    reset();
  };

  const split = async () => {
    if (!file || typeof plan === 'string') return;
    setBusy(true);
    setError(null);
    try {
      const { PDFDocument } = await loadPdfLib();
      const src = await loadForEdit(file);
      const base = baseName(file.name);
      const out: Part[] = [];
      for (const pages of plan) {
        const d = await PDFDocument.create({ updateMetadata: false });
        const copied = await d.copyPages(src, pages.map((p) => p - 1));
        copied.forEach((p) => d.addPage(p));
        d.setProducer('PinPixl');
        const label = rangesLabel(pages);
        out.push({ name: `${base}-${label.replace(/,\s*/g, '_')}.pdf`, label, blob: pdfBlob(await d.save({ useObjectStreams: true })) });
      }
      setParts(out);
    } catch (e: any) {
      setError(e?.message || 'Could not split this PDF.');
    } finally {
      setBusy(false);
    }
  };

  if (!file) {
    return <FileDrop onFiles={(f) => setFile(f[0])} accept={PDF_ACCEPT} multiple={false} maxSize={MAX_PDF_BYTES} title="Drop a PDF here or click to choose" />;
  }

  const fileCount = typeof plan === 'string' ? 0 : plan.length;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        <FileHeader file={file} pages={n || undefined} onClear={clear} />
        {needsPassword && (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="alert">
            This PDF is password protected. Remove the password first (open it and save or print a copy without one), then split it here.
          </p>
        )}
        {openError && !needsPassword && <p className="text-sm font-medium text-red-600" role="alert">{openError}</p>}
        {loading && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Opening PDF…</p>}
        {doc && mode === 'extract' && <PagePicker doc={doc} selected={selected} onChange={(p) => { setSelected(p); changed(); }} />}
        {doc && mode !== 'extract' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm font-bold text-slate-900">Files that will be created</p>
            {typeof plan === 'string' ? (
              <p className="mt-2 text-sm text-slate-500">{plan}</p>
            ) : (
              <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                {plan.slice(0, 60).map((pages, i) => (
                  <li key={i} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    <span className="font-mono text-xs font-bold text-slate-400">{i + 1}.</span> Pages {rangesLabel(pages)}
                  </li>
                ))}
              </ol>
            )}
            {typeof plan !== 'string' && plan.length > 60 && <p className="mt-2 text-xs text-slate-500">…and {plan.length - 60} more.</p>}
          </div>
        )}
      </div>

      <aside className={panel}>
        <Segmented label="How to split" value={mode} options={[['extract', 'Pick pages'], ['every', 'Every N'], ['ranges', 'Ranges']]} onChange={(v) => { setMode(v); changed(); }} />
        {mode === 'extract' && (
          <label className="flex items-start gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={separate} onChange={(e) => { setSeparate(e.target.checked); changed(); }} className="mt-0.5 h-4 w-4 accent-blue-600" />
            <span>Save each selected page as its own PDF</span>
          </label>
        )}
        {mode === 'every' && (
          <div>
            <label htmlFor="split-every" className="text-sm font-bold text-slate-900">Pages per file</label>
            <input id="split-every" type="number" min={1} max={Math.max(1, n)} value={every} onChange={(e) => { setEvery(Number(e.target.value)); changed(); }} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400" />
            <p className="mt-1.5 text-xs text-slate-500">1 saves every page as a separate PDF.</p>
          </div>
        )}
        {mode === 'ranges' && (
          <div>
            <label htmlFor="split-ranges" className="text-sm font-bold text-slate-900">Ranges (one file each)</label>
            <input id="split-ranges" value={ranges} placeholder={n ? `1-${Math.ceil(n / 2)}, ${Math.ceil(n / 2) + 1}-${n}` : '1-3, 4-8'} onChange={(e) => { setRanges(e.target.value); changed(); }} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-blue-400" />
            <p className="mt-1.5 text-xs text-slate-500">Separate files with commas. Example: 1-3, 4-10, 11-</p>
          </div>
        )}

        <PrimaryButton busy={busy} disabled={!doc || typeof plan === 'string'} onClick={split} icon={<Scissors className="h-5 w-5" aria-hidden />}>
          {fileCount > 1 ? `Split into ${fileCount} PDFs` : 'Extract pages'}
        </PrimaryButton>
        {doc && typeof plan === 'string' && mode !== 'every' && <p className="-mt-2 text-xs text-slate-500">{plan}</p>}
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

        {parts.length > 0 && (
          <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
            <p className="text-sm font-semibold text-slate-800">
              {parts.length} {parts.length === 1 ? 'PDF' : 'PDFs'} · {formatBytes(parts.reduce((s, p) => s + p.blob.size, 0))}
            </p>
            <button
              type="button"
              onClick={() => (parts.length === 1 ? downloadBlob(parts[0].blob, parts[0].name) : downloadZip(parts, `${baseName(file.name)}-split.zip`))}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-bold text-white hover:bg-emerald-700"
            >
              <Download className="h-5 w-5" aria-hidden /> {parts.length === 1 ? 'Download PDF' : 'Download all (ZIP)'}
            </button>
            {parts.length > 1 && (
              <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto">
                {parts.map((p, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600">Pages {p.label} · {formatBytes(p.blob.size)}</span>
                    <button type="button" onClick={() => downloadBlob(p.blob, p.name)} className="font-bold text-emerald-700 hover:underline">Download</button>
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
