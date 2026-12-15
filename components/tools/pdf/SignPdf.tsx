'use client';

import { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Download, Loader2, PenTool, Trash2, Type, X } from 'lucide-react';
import FileDrop from '../FileDrop';
import { downloadBlob, formatBytes } from '@/lib/imageIO';
import { baseName, loadForEdit, loadPdfLib, MAX_PDF_BYTES, PDF_ACCEPT, pdfBlob, renderPage } from '@/lib/pdfTools';
import { FileHeader, panel, PrimaryButton, usePdfDoc } from './shared';
import SignatureMaker, { SIGNATURE_FONTS, textStamp, type Stamp } from './SignatureMaker';

/** A signature, name or date placed on a page. Position and size are fractions of the page. */
type Placed = Stamp & { id: string; page: number; x: number; y: number; w: number };

/** Places signatures, initials, names and dates on a PDF and saves a new copy (pdf.js + pdf-lib). */
export default function SignPdf() {
  const [file, setFile] = useState<File | null>(null);
  const { doc, loading, error: openError, needsPassword, reset } = usePdfDoc(file);
  const [page, setPage] = useState(1);
  const [pageImg, setPageImg] = useState<{ url: string; ratio: number } | null>(null);
  const [items, setItems] = useState<Placed[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [saved, setSaved] = useState<Stamp[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; mode: 'move' | 'resize'; sx: number; sy: number; ox: number; oy: number; ow: number } | null>(null);

  const n = doc?.numPages || 0;

  // Render the current page large enough to look sharp on the screen.
  useEffect(() => {
    if (!doc) return;
    let alive = true;
    (async () => {
      const p = await doc.getPage(page);
      const vp = p.getViewport({ scale: 1 });
      const scale = Math.min(4, (1000 * Math.min(2, window.devicePixelRatio || 1)) / vp.width);
      const canvas = await renderPage(doc, page, scale);
      if (!alive) return;
      setPageImg({ url: canvas.toDataURL('image/jpeg', 0.85), ratio: vp.height / vp.width });
      canvas.width = canvas.height = 0;
    })().catch((e) => alive && setError(e?.message || 'Could not show this page.'));
    return () => {
      alive = false;
    };
  }, [doc, page]);

  const clear = () => {
    setFile(null);
    setItems([]);
    setResult(null);
    setError(null);
    setPage(1);
    setPageImg(null);
    reset();
  };

  const place = (s: Stamp, widthFrac = 0.28) => {
    const ratio = pageImg?.ratio || 1.294;
    const w = widthFrac;
    const h = (w / s.aspect) / ratio;
    const it: Placed = { ...s, id: Math.random().toString(36).slice(2), page, w, x: 0.5 - w / 2, y: Math.min(0.85, 0.7 - h / 2) };
    setItems((p) => [...p, it]);
    setActive(it.id);
    setResult(null);
  };

  const addSignature = (s: Stamp) => {
    setSaved((p) => [s, ...p].slice(0, 4));
    place(s);
  };

  const addText = async (value: string) => {
    const s = await textStamp(value, SIGNATURE_FONTS[3].family, '#0f172a', 80);
    if (s) place(s, Math.min(0.6, 0.018 * value.length + 0.04));
  };

  const onPointerDown = (e: React.PointerEvent, id: string, mode: 'move' | 'resize') => {
    e.stopPropagation();
    e.preventDefault();
    const it = items.find((i) => i.id === id);
    if (!it) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { id, mode, sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y, ow: it.w };
    setActive(id);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const box = stage.current?.getBoundingClientRect();
    if (!d || !box) return;
    const dx = (e.clientX - d.sx) / box.width;
    const dy = (e.clientY - d.sy) / box.height;
    setItems((p) =>
      p.map((it) => {
        if (it.id !== d.id) return it;
        const ratio = box.height / box.width;
        if (d.mode === 'resize') {
          const w = Math.max(0.04, Math.min(1 - it.x, d.ow + dx));
          return { ...it, w };
        }
        const h = it.w / it.aspect / ratio;
        return { ...it, x: Math.max(0, Math.min(1 - it.w, d.ox + dx)), y: Math.max(0, Math.min(1 - h, d.oy + dy)) };
      }),
    );
    setResult(null);
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const save = async () => {
    if (!file || !doc) return;
    setBusy(true);
    setError(null);
    try {
      const { degrees } = await loadPdfLib();
      const out = await loadForEdit(file);
      for (const it of items) {
        const pdfPage = out.getPage(it.page - 1);
        // pdf.js knows how the page is shown (crop box and rotation); use it to map the
        // on-screen box back to PDF coordinates so the stamp lands exactly where it was placed.
        const vp = (await doc.getPage(it.page)).getViewport({ scale: 1 });
        const left = it.x * vp.width;
        const top = it.y * vp.height;
        const w = it.w * vp.width;
        const h = w / it.aspect;
        const [blx, bly] = vp.convertToPdfPoint(left, top + h);
        const [brx, bry] = vp.convertToPdfPoint(left + w, top + h);
        const [tlx, tly] = vp.convertToPdfPoint(left, top);
        const png = await out.embedPng(await (await fetch(it.png)).arrayBuffer());
        pdfPage.drawImage(png, {
          x: blx,
          y: bly,
          width: Math.hypot(brx - blx, bry - bly),
          height: Math.hypot(tlx - blx, tly - bly),
          rotate: degrees(vp.rotation),
        });
      }
      setResult(pdfBlob(await out.save({ useObjectStreams: true })));
    } catch (e: any) {
      setError(e?.message || 'Could not save the signed PDF.');
    } finally {
      setBusy(false);
    }
  };

  if (!file) {
    return <FileDrop onFiles={(f) => setFile(f[0])} accept={PDF_ACCEPT} multiple={false} maxSize={MAX_PDF_BYTES} title="Drop the PDF you want to sign" />;
  }

  const onPage = items.filter((i) => i.page === page);
  const today = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-4">
        <FileHeader file={file} pages={n || undefined} onClear={clear} />
        {needsPassword && (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="alert">
            This PDF is password protected. Remove the password first, then sign it here.
          </p>
        )}
        {openError && !needsPassword && <p className="text-sm font-medium text-red-600" role="alert">{openError}</p>}
        {(loading || (doc && !pageImg)) && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Opening PDF…</p>}
        {doc && pageImg && (
          <div className="rounded-2xl border border-slate-200 bg-slate-100 p-3 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm disabled:opacity-40"><ChevronLeft className="h-4 w-4" aria-hidden /> Prev</button>
              <span className="text-sm font-semibold text-slate-700">Page {page} of {n}</span>
              <button type="button" onClick={() => setPage((p) => Math.min(n, p + 1))} disabled={page === n} className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm disabled:opacity-40">Next <ChevronRight className="h-4 w-4" aria-hidden /></button>
            </div>
            <div
              ref={stage}
              className="relative mx-auto max-w-[760px] touch-none select-none bg-white shadow-lg"
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerDown={() => setActive(null)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pageImg.url} alt={`Page ${page}`} className="block w-full" draggable={false} />
              {onPage.map((it) => {
                const on = active === it.id;
                return (
                  <div
                    key={it.id}
                    onPointerDown={(e) => onPointerDown(e, it.id, 'move')}
                    className={`absolute cursor-move ${on ? 'outline outline-2 outline-blue-500' : 'outline-dashed outline-1 outline-blue-300/70 hover:outline-blue-500'}`}
                    style={{ left: `${it.x * 100}%`, top: `${it.y * 100}%`, width: `${it.w * 100}%`, aspectRatio: String(it.aspect) }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.png} alt="Placed signature" className="pointer-events-none h-full w-full" draggable={false} />
                    {on && (
                      <>
                        <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => { setItems((p) => p.filter((x) => x.id !== it.id)); setResult(null); }} className="absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow" aria-label="Remove">
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <span onPointerDown={(e) => onPointerDown(e, it.id, 'resize')} className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-white bg-blue-600 shadow" aria-hidden />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-center text-xs text-slate-500">Drag to move. Drag the blue dot to resize.</p>
          </div>
        )}
      </div>

      <aside className={panel}>
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900"><PenTool className="h-4 w-4 text-blue-600" aria-hidden /> Create your signature</p>
          <SignatureMaker onCreate={addSignature} />
        </div>
        {saved.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Add again</p>
            <div className="grid grid-cols-2 gap-2">
              {saved.map((s, i) => (
                <button key={i} type="button" onClick={() => place(s)} disabled={!pageImg} className="flex h-14 items-center justify-center rounded-xl border border-slate-200 bg-white p-2 hover:border-blue-400" aria-label="Place this signature">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.png} alt="" className="max-h-full max-w-full" />
                </button>
              ))}
            </div>
          </div>
        )}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-900">Add text</p>
          <div className="flex gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Name, initials…" aria-label="Text to add" maxLength={80} className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400" />
            <button type="button" disabled={!text.trim() || !pageImg} onClick={() => { addText(text.trim()); setText(''); }} className="rounded-xl bg-slate-900 px-3 text-white disabled:opacity-40" aria-label="Add text"><Type className="h-4 w-4" /></button>
          </div>
          <button type="button" disabled={!pageImg} onClick={() => addText(today)} className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-40">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden /> Add today’s date
          </button>
        </div>

        <PrimaryButton busy={busy} disabled={!items.length || !doc} onClick={save} icon={<Download className="h-5 w-5" aria-hidden />}>
          {items.length ? `Sign PDF (${items.length} ${items.length === 1 ? 'item' : 'items'})` : 'Place a signature first'}
        </PrimaryButton>
        {items.length > 0 && (
          <button type="button" onClick={() => { setItems([]); setResult(null); }} className="-mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600">
            <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove everything placed
          </button>
        )}
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        {result && (
          <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
            <p className="text-sm font-semibold text-slate-800">Signed PDF · {formatBytes(result.size)}</p>
            <button type="button" onClick={() => downloadBlob(result, `${baseName(file.name)}-signed.pdf`)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-bold text-white hover:bg-emerald-700">
              <Download className="h-5 w-5" aria-hidden /> Download signed PDF
            </button>
          </div>
        )}
        <p className="text-xs leading-relaxed text-slate-500">
          This adds a visible signature image, which is what most forms and agreements ask for. It is not a certificate-based digital signature.
        </p>
      </aside>
    </div>
  );
}
