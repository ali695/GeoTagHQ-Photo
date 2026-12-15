'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Combine, Download, FileText, Trash2, X } from 'lucide-react';
import FileDrop from '../FileDrop';
import { downloadBlob, formatBytes } from '@/lib/imageIO';
import { baseName, loadForEdit, loadPdfLib, MAX_PDF_BYTES, PDF_ACCEPT, pdfBlob } from '@/lib/pdfTools';
import { panel, PrimaryButton } from './shared';

type Item = { id: string; file: File; pages?: number; error?: string };
const MAX_FILES = 50;

/** Combines several PDFs into one, in the browser (pdf-lib). */
export default function MergePdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  const add = (files: File[]) => {
    setResult(null);
    setError(null);
    const fresh = files.slice(0, Math.max(0, MAX_FILES - items.length)).map((file) => ({ id: Math.random().toString(36).slice(2), file }));
    setItems((p) => [...p, ...fresh]);
    // Read each file's page count (and catch damaged or locked files early).
    for (const it of fresh) {
      loadForEdit(it.file)
        .then((d) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, pages: d.getPageCount() } : x))))
        .catch((e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, error: e?.message || 'Could not read this PDF.' } : x))));
    }
  };

  const move = (i: number, d: -1 | 1) => {
    setResult(null);
    setItems((p) => {
      const n = [...p];
      const j = i + d;
      if (j < 0 || j >= n.length) return p;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  };

  const valid = items.filter((i) => !i.error);
  const totalPages = valid.reduce((s, i) => s + (i.pages || 0), 0);

  const merge = async () => {
    setBusy(true);
    setError(null);
    try {
      const { PDFDocument } = await loadPdfLib();
      const out = await PDFDocument.create({ updateMetadata: false });
      for (const it of valid) {
        const src = await loadForEdit(it.file);
        const copied = await out.copyPages(src, src.getPageIndices());
        copied.forEach((p) => out.addPage(p));
      }
      out.setTitle(baseName(valid[0].file.name));
      out.setProducer('PinPixl');
      out.setCreator('PinPixl Merge PDF');
      setResult(pdfBlob(await out.save({ useObjectStreams: true })));
    } catch (e: any) {
      setError(e?.message || 'Could not merge these PDFs.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        <FileDrop onFiles={add} accept={PDF_ACCEPT} maxFiles={MAX_FILES} maxSize={MAX_PDF_BYTES} compact={items.length > 0} title="Drop PDF files here or click to choose" />
        {items.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-sm font-semibold text-slate-700">{items.length} {items.length === 1 ? 'file' : 'files'} · merged in this order</p>
              <button type="button" onClick={() => { setItems([]); setResult(null); }} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-red-600">
                <Trash2 className="h-4 w-4" aria-hidden /> Clear all
              </button>
            </div>
            <ol className="divide-y divide-slate-100">
              {items.map((it, i) => (
                <li key={it.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="w-6 text-center font-mono text-xs font-bold text-slate-400">{i + 1}</span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600"><FileText className="h-5 w-5" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{it.file.name}</p>
                    <p className={`text-xs ${it.error ? 'font-medium text-red-600' : 'text-slate-500'}`}>
                      {it.error || `${formatBytes(it.file.size)}${it.pages ? ` · ${it.pages} ${it.pages === 1 ? 'page' : 'pages'}` : ''}`}
                    </p>
                  </div>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label={`Move ${it.file.name} up`}><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label={`Move ${it.file.name} down`}><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" onClick={() => { setResult(null); setItems((p) => p.filter((x) => x.id !== it.id)); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label={`Remove ${it.file.name}`}><X className="h-4 w-4" /></button>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <aside className={panel}>
        <div>
          <p className="text-sm font-bold text-slate-900">Merge PDF</p>
          <p className="mt-1 text-sm text-slate-500">
            {valid.length < 2 ? 'Add at least two PDF files. Use the arrows to set the order.' : `${valid.length} files, ${totalPages} pages in total.`}
          </p>
        </div>
        <PrimaryButton busy={busy} disabled={valid.length < 2} onClick={merge} icon={<Combine className="h-5 w-5" aria-hidden />}>
          Merge PDFs
        </PrimaryButton>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        {result && (
          <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
            <p className="text-sm font-semibold text-slate-800">{totalPages} pages · {formatBytes(result.size)}</p>
            <button type="button" onClick={() => downloadBlob(result, `${baseName(valid[0].file.name)}-merged.pdf`)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-bold text-white hover:bg-emerald-700">
              <Download className="h-5 w-5" aria-hidden /> Download PDF
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
