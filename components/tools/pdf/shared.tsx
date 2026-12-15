'use client';

// Building blocks shared by the PDF tools: loading a PDF (with password support),
// page thumbnails, a page picker and a few buttons.

import { useEffect, useState, type ReactNode } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { Check, FileText, Loader2, Lock, X } from 'lucide-react';
import { openPdf, parsePageRanges, PdfPasswordError, rangesLabel, renderPage } from '@/lib/pdfTools';
import { formatBytes } from '@/lib/imageIO';

export const seg = (on: boolean) =>
  `rounded-lg py-2 text-xs font-bold transition-all ${on ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`;

export const panel = 'h-fit space-y-5 rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-24';

export function PrimaryButton({ busy, disabled, onClick, icon, children }: { busy?: boolean; disabled?: boolean; onClick: () => void; icon: ReactNode; children: ReactNode }) {
  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 font-bold text-white shadow-lg shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : icon} {children}
    </button>
  );
}

export function Segmented<T extends string | number>({ label, value, options, onChange, cols }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void; cols?: number }) {
  return (
    <div>
      <p className="mb-2 text-sm font-bold text-slate-900">{label}</p>
      <div className="grid gap-1 rounded-xl bg-slate-100 p-1" style={{ gridTemplateColumns: `repeat(${cols || options.length}, minmax(0, 1fr))` }}>
        {options.map(([v, l]) => (
          <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={seg(value === v)}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

/** File name row with a remove button. */
export function FileHeader({ file, pages, onClear }: { file: File; pages?: number; onClear: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
        <FileText className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">{file.name}</p>
        <p className="text-xs text-slate-500">
          {formatBytes(file.size)}
          {pages ? ` · ${pages} ${pages === 1 ? 'page' : 'pages'}` : ''}
        </p>
      </div>
      <button type="button" onClick={onClear} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600" aria-label="Remove file">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Opens a PDF with pdf.js and asks for a password when the file needs one. */
export function usePdfDoc(file: File | null) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState<string | undefined>();

  useEffect(() => {
    if (!file) return;
    let alive = true;
    let opened: PDFDocumentProxy | null = null;
    // Defer state updates out of the effect body.
    const start = setTimeout(() => {
      setLoading(true);
      setError(null);
    }, 0);
    openPdf(file, password)
      .then((d) => {
        opened = d;
        if (!alive) return void d.destroy();
        setDoc(d);
        setNeedsPassword(false);
      })
      .catch((e) => {
        if (!alive) return;
        if (e instanceof PdfPasswordError) {
          setNeedsPassword(true);
          setError(password ? e.message : null);
        } else setError(e?.message || 'Could not open this PDF.');
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
      clearTimeout(start);
      setDoc(null);
      opened?.destroy();
    };
  }, [file, password]);

  const reset = () => {
    setPassword(undefined);
    setNeedsPassword(false);
    setError(null);
  };

  return { doc: file ? doc : null, loading, error, needsPassword, submitPassword: setPassword, reset };
}

export function PasswordPrompt({ error, onSubmit }: { error: string | null; onSubmit: (pw: string) => void }) {
  const [pw, setPw] = useState('');
  return (
    <form
      className="rounded-2xl border border-amber-200 bg-amber-50 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (pw) onSubmit(pw);
      }}
    >
      <p className="flex items-center gap-2 text-sm font-bold text-amber-900">
        <Lock className="h-4 w-4" aria-hidden /> This PDF is password protected
      </p>
      <p className="mt-1 text-sm text-amber-800">Enter the password to open it. It is only used in your browser.</p>
      <div className="mt-3 flex gap-2">
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-400"
          aria-label="PDF password"
          autoComplete="off"
        />
        <button type="submit" className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white hover:bg-amber-700">
          Open
        </button>
      </div>
      {error && <p className="mt-2 text-sm font-medium text-red-600" role="alert">{error}</p>}
    </form>
  );
}

const THUMB_LIMIT = 300;

/** Small JPEG previews of each page, rendered one after another in the background. */
export function usePdfThumbs(doc: PDFDocumentProxy | null, width = 150) {
  const [thumbs, setThumbs] = useState<{ doc: PDFDocumentProxy | null; urls: string[] }>({ doc: null, urls: [] });
  useEffect(() => {
    if (!doc) return;
    let alive = true;
    (async () => {
      const n = Math.min(doc.numPages, THUMB_LIMIT);
      const urls: string[] = [];
      for (let p = 1; p <= n && alive; p++) {
        try {
          const first = await doc.getPage(p);
          const scale = width / first.getViewport({ scale: 1 }).width;
          const canvas = await renderPage(doc, p, scale);
          urls.push(canvas.toDataURL('image/jpeg', 0.7));
          canvas.width = canvas.height = 0;
        } catch {
          urls.push('');
        }
        // Publish in small batches so the grid fills in progressively.
        if (alive && (p % 6 === 0 || p === n)) setThumbs({ doc, urls: [...urls] });
      }
    })();
    return () => {
      alive = false;
    };
  }, [doc, width]);
  return thumbs.doc === doc ? thumbs.urls : [];
}

/** Grid of page thumbnails; click to select pages, or type ranges like "1-3, 7". */
export function PagePicker({
  doc,
  selected,
  onChange,
}: {
  doc: PDFDocumentProxy;
  selected: number[];
  onChange: (pages: number[]) => void;
}) {
  const thumbs = usePdfThumbs(doc);
  const n = doc.numPages;
  const [text, setText] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const label = rangesLabel(selected);
  const set = new Set(selected);

  const commit = () => {
    if (text === null) return;
    const parsed = parsePageRanges(text, n);
    if (parsed) {
      onChange(parsed);
      setBad(false);
      setText(null);
    } else setBad(true);
  };

  const toggle = (p: number) => onChange(set.has(p) ? selected.filter((x) => x !== p) : [...selected, p].sort((a, b) => a - b));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3">
        <label htmlFor="page-ranges" className="text-sm font-semibold text-slate-700">Pages</label>
        <input
          id="page-ranges"
          value={text ?? label}
          placeholder="e.g. 1-3, 5"
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && commit()}
          aria-invalid={bad}
          className={`min-w-0 flex-1 rounded-lg border px-3 py-1.5 font-mono text-sm outline-none focus:ring-2 focus:ring-blue-400 ${bad ? 'border-red-400' : 'border-slate-300'}`}
        />
        <button type="button" onClick={() => onChange(Array.from({ length: n }, (_, i) => i + 1))} className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50">All</button>
        <button type="button" onClick={() => onChange([])} className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100">None</button>
        <span className="text-xs text-slate-500">{selected.length} of {n} selected</span>
      </div>
      {bad && <p className="px-4 pt-2 text-xs font-medium text-red-600" role="alert">Use page numbers and ranges like 1-3, 5, 8-.</p>}
      <div className="grid max-h-[560px] grid-cols-3 gap-3 overflow-y-auto p-4 sm:grid-cols-4 md:grid-cols-5">
        {Array.from({ length: Math.min(n, THUMB_LIMIT) }, (_, i) => i + 1).map((p) => {
          const on = set.has(p);
          return (
            <button
              key={p}
              type="button"
              onClick={() => toggle(p)}
              aria-pressed={on}
              aria-label={`Page ${p}`}
              className={`group relative overflow-hidden rounded-lg border-2 bg-slate-50 text-left transition-all ${on ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200 opacity-70 hover:opacity-100'}`}
            >
              {thumbs[p - 1] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumbs[p - 1]} alt="" className="block w-full" />
              ) : (
                <span className="flex aspect-[3/4] items-center justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-slate-300" aria-hidden />
                </span>
              )}
              <span className={`absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-white ${on ? 'bg-blue-600' : 'bg-slate-400/70'}`}>
                {on && <Check className="h-3.5 w-3.5" aria-hidden />}
              </span>
              <span className="absolute bottom-1 left-1.5 rounded bg-white/90 px-1.5 font-mono text-[11px] font-bold text-slate-700">{p}</span>
            </button>
          );
        })}
      </div>
      {n > THUMB_LIMIT && <p className="px-4 pb-3 text-xs text-slate-500">Previews show the first {THUMB_LIMIT} pages. Type ranges to pick later pages.</p>}
    </div>
  );
}
