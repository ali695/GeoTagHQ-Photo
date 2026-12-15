'use client';

import { useEffect, useRef, useState } from 'react';
import { Caveat, Dancing_Script, Great_Vibes } from 'next/font/google';
import { Eraser, PenLine, Type, Upload } from 'lucide-react';
import { fileToCanvas } from '@/lib/imageIO';
import { seg } from './shared';

const dancing = Dancing_Script({ subsets: ['latin'], weight: '600', display: 'swap' });
const vibes = Great_Vibes({ subsets: ['latin'], weight: '400', display: 'swap' });
const caveat = Caveat({ subsets: ['latin'], weight: '600', display: 'swap' });

export const SIGNATURE_FONTS = [
  { id: 'dancing', label: 'Dancing', family: dancing.style.fontFamily },
  { id: 'vibes', label: 'Elegant', family: vibes.style.fontFamily },
  { id: 'caveat', label: 'Hand', family: caveat.style.fontFamily },
  { id: 'plain', label: 'Plain', family: 'Arial, Helvetica, sans-serif' },
] as const;

export type Stamp = { png: string; aspect: number };

const INKS = ['#0f172a', '#1d4ed8', '#b91c1c'];

/** Crops a canvas to its non-transparent pixels and returns a PNG. */
export function trimCanvas(src: HTMLCanvasElement, pad = 6): Stamp | null {
  const ctx = src.getContext('2d');
  if (!ctx) return null;
  const { width: w, height: h } = src;
  const data = ctx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad);
  y1 = Math.min(h - 1, y1 + pad);
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext('2d')!.drawImage(src, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return { png: out.toDataURL('image/png'), aspect: out.width / out.height };
}

/** Draws text in a font onto a transparent canvas (used for typed signatures, names and dates). */
export async function textStamp(text: string, family: string, color: string, px = 120): Promise<Stamp | null> {
  if (!text.trim()) return null;
  try {
    await document.fonts.load(`${px}px ${family}`, text);
  } catch {
    /* fall back to whatever font is available */
  }
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  ctx.font = `${px}px ${family}`;
  const width = Math.ceil(ctx.measureText(text).width) + px;
  c.width = Math.min(width, 4000);
  c.height = Math.ceil(px * 1.8);
  ctx.font = `${px}px ${family}`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, px / 2, c.height / 2);
  return trimCanvas(c, 4);
}

export default function SignatureMaker({ onCreate }: { onCreate: (s: Stamp) => void }) {
  const [tab, setTab] = useState<'draw' | 'type' | 'upload'>('draw');
  const [ink, setInk] = useState(INKS[0]);
  const [name, setName] = useState('');
  const [font, setFont] = useState<string>(SIGNATURE_FONTS[0].id);
  const [dropWhite, setDropWhite] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);

  // High-resolution drawing surface that matches its on-screen size.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || tab !== 'draw') return;
    const r = c.getBoundingClientRect();
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
    const ctx = c.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [tab]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = point(e);
  };
  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return;
    const ctx = e.currentTarget.getContext('2d')!;
    const p = point(e);
    // Thicker for pen pressure when available, otherwise a steady 2.6px line.
    ctx.lineWidth = e.pressure && e.pointerType === 'pen' ? 1.2 + e.pressure * 3 : 2.6;
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    const mid = { x: (last.current.x + p.x) / 2, y: (last.current.y + p.y) / 2 };
    ctx.quadraticCurveTo(last.current.x, last.current.y, mid.x, mid.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    if (!hasInk) setHasInk(true);
  };
  const up = () => {
    last.current = null;
  };
  const clearPad = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  };

  const acceptDrawing = () => {
    const s = canvasRef.current && trimCanvas(canvasRef.current);
    if (!s) return setError('Draw your signature first.');
    setError(null);
    onCreate(s);
    clearPad();
  };

  const acceptTyped = async () => {
    const f = SIGNATURE_FONTS.find((x) => x.id === font) || SIGNATURE_FONTS[0];
    const s = await textStamp(name, f.family, ink);
    if (!s) return setError('Type your name first.');
    setError(null);
    onCreate(s);
  };

  const acceptUpload = async (file: File) => {
    try {
      const c = await fileToCanvas(file, { maxWidth: 1600, maxHeight: 1600 });
      if (dropWhite) {
        // Make paper-white pixels transparent so a photographed signature sits cleanly on the page.
        const ctx = c.getContext('2d')!;
        const img = ctx.getImageData(0, 0, c.width, c.height);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          const light = (d[i] + d[i + 1] + d[i + 2]) / 3;
          if (light > 200) d[i + 3] = 0;
          else if (light > 150) d[i + 3] = Math.round(d[i + 3] * ((200 - light) / 50));
        }
        ctx.putImageData(img, 0, 0);
      }
      const s = trimCanvas(c, 2);
      if (!s) return setError('That image looks empty.');
      setError(null);
      onCreate(s);
    } catch (e: any) {
      setError(e?.message || 'Could not read that image.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
        {([['draw', 'Draw', PenLine], ['type', 'Type', Type], ['upload', 'Upload', Upload]] as const).map(([v, l, Icon]) => (
          <button key={v} type="button" aria-pressed={tab === v} onClick={() => { setTab(v); setError(null); }} className={`${seg(tab === v)} inline-flex items-center justify-center gap-1.5`}>
            <Icon className="h-3.5 w-3.5" aria-hidden /> {l}
          </button>
        ))}
      </div>

      {tab !== 'upload' && (
        <div className="flex items-center gap-2" role="radiogroup" aria-label="Ink colour">
          <span className="text-xs font-semibold text-slate-500">Ink</span>
          {INKS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={ink === c} aria-label={c === INKS[0] ? 'Black' : c === INKS[1] ? 'Blue' : 'Red'} onClick={() => setInk(c)} className={`h-6 w-6 rounded-full ring-offset-2 ${ink === c ? 'ring-2 ring-blue-500' : ''}`} style={{ background: c }} />
          ))}
        </div>
      )}

      {tab === 'draw' && (
        <div>
          <canvas
            ref={canvasRef}
            onPointerDown={down}
            onPointerMove={moveDraw}
            onPointerUp={up}
            onPointerCancel={up}
            className="h-40 w-full touch-none rounded-xl border-2 border-dashed border-slate-300 bg-white"
            aria-label="Signature drawing pad"
          />
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={clearPad} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100"><Eraser className="h-3.5 w-3.5" aria-hidden /> Clear</button>
            <button type="button" onClick={acceptDrawing} disabled={!hasInk} className="ml-auto rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-40">Use signature</button>
          </div>
        </div>
      )}

      {tab === 'type' && (
        <div className="space-y-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" maxLength={60} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          <div className="grid grid-cols-2 gap-2">
            {SIGNATURE_FONTS.map((f) => (
              <button key={f.id} type="button" aria-pressed={font === f.id} onClick={() => setFont(f.id)} className={`truncate rounded-xl border px-3 py-2 text-xl ${font === f.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`} style={{ fontFamily: f.family, color: ink }}>
                {name || 'Signature'}
              </button>
            ))}
          </div>
          <button type="button" onClick={acceptTyped} disabled={!name.trim()} className="w-full rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-40">Use signature</button>
        </div>
      )}

      {tab === 'upload' && (
        <div className="space-y-2">
          <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed border-slate-300 px-4 py-6 text-center hover:border-blue-400 hover:bg-blue-50/40">
            <Upload className="h-5 w-5 text-slate-400" aria-hidden />
            <span className="text-sm font-semibold text-slate-700">Choose a photo or scan of your signature</span>
            <span className="text-xs text-slate-500">PNG, JPG, WebP or HEIC</span>
            <input type="file" accept="image/*,.heic,.heif" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) acceptUpload(f); e.target.value = ''; }} />
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" checked={dropWhite} onChange={(e) => setDropWhite(e.target.checked)} className="h-4 w-4 accent-blue-600" /> Remove white background
          </label>
        </div>
      )}
      {error && <p className="text-xs font-medium text-red-600" role="alert">{error}</p>}
    </div>
  );
}
