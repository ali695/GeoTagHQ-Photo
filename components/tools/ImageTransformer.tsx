'use client';

import { useEffect, useMemo, useState } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop, type Crop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Crop as CropIcon, Download, FlipHorizontal2, FlipVertical2, Loader2, RotateCcw, RotateCw, Undo2 } from 'lucide-react';
import FileDrop from './FileDrop';
import { downloadBlob, encodeCanvas, fileToCanvas, formatBytes } from '@/lib/imageIO';
import { panel, PrimaryButton, Segmented } from './pdf/shared';

export type TransformMode = 'crop' | 'rotate' | 'flip';
type OutFmt = 'jpg' | 'png' | 'webp';

const ASPECTS: [string, number | undefined][] = [
  ['Free', undefined],
  ['1:1', 1],
  ['4:5', 4 / 5],
  ['16:9', 16 / 9],
  ['9:16', 9 / 16],
  ['4:3', 4 / 3],
  ['3:2', 3 / 2],
  ['2:3', 2 / 3],
];
const MIME: Record<OutFmt, 'image/jpeg' | 'image/png' | 'image/webp'> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/** Rotates (any angle, canvas grows to fit) and flips an image. */
export function orient(src: HTMLCanvasElement, angle: number, flipH: boolean, flipV: boolean, fill: string | null) {
  const rad = (angle * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  // Snap 90° multiples exactly so the size doesn't drift by a pixel.
  const right = angle % 90 === 0;
  const w = right ? (angle % 180 === 0 ? src.width : src.height) : Math.round(src.width * cos + src.height * sin);
  const h = right ? (angle % 180 === 0 ? src.height : src.width) : Math.round(src.width * sin + src.height * cos);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(w / 2, h / 2);
  ctx.rotate(rad);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  return c;
}

function extOf(file: File): OutFmt {
  if (file.type === 'image/png' || /\.png$/i.test(file.name)) return 'png';
  if (file.type === 'image/webp' || /\.webp$/i.test(file.name)) return 'webp';
  return 'jpg';
}

/** Crop, rotate and flip a photo in the browser. `mode` decides which controls lead. */
export default function ImageTransformer({ mode = 'crop' }: { mode?: TransformMode }) {
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<HTMLCanvasElement | null>(null);
  const [angle, setAngle] = useState(0);
  const [fine, setFine] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [cropOn, setCropOn] = useState(mode === 'crop');
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  const [crop, setCrop] = useState<Crop>();
  const [fmt, setFmt] = useState<OutFmt>('jpg');
  const [preview, setPreview] = useState<{ url: string; w: number; h: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; w: number; h: number } | null>(null);

  const totalAngle = (((angle + fine) % 360) + 360) % 360;
  const fill = fmt === 'jpg' ? '#ffffff' : null;

  // Rotated/flipped image at full size, shown scaled down for cropping.
  const oriented = useMemo(() => (source ? orient(source, totalAngle, flipH, flipV, fill) : null), [source, totalAngle, flipH, flipV, fill]);

  useEffect(() => {
    if (!oriented) return;
    let alive = true;
    let url: string | null = null;
    const scale = Math.min(1, 1600 / Math.max(oriented.width, oriented.height));
    const small = document.createElement('canvas');
    small.width = Math.max(1, Math.round(oriented.width * scale));
    small.height = Math.max(1, Math.round(oriented.height * scale));
    small.getContext('2d')!.drawImage(oriented, 0, 0, small.width, small.height);
    small.toBlob((b) => {
      if (!alive || !b) return;
      url = URL.createObjectURL(b);
      setPreview({ url, w: oriented.width, h: oriented.height });
    }, 'image/png');
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [oriented]);

  const load = async (f: File) => {
    setError(null);
    setResult(null);
    try {
      const c = await fileToCanvas(f, { maxWidth: 8000, maxHeight: 8000 });
      setFile(f);
      setFmt(extOf(f));
      setSource(c);
      setAngle(0);
      setFine(0);
      setFlipH(false);
      setFlipV(false);
      setCrop(undefined);
    } catch (e: any) {
      setError(e?.message || 'Could not open this image.');
    }
  };

  /** Centres a fresh crop box (in percent, so it survives rotating and resizing). */
  const resetCrop = (a: number | undefined, size = preview) => {
    if (!size) return;
    const { w, h } = size;
    setCrop(a ? centerCrop(makeAspectCrop({ unit: '%', width: 90 }, a, w, h), w, h) : { unit: '%', x: 5, y: 5, width: 90, height: 90 });
  };

  const changed = () => setResult(null);

  /** Crop rectangle in full-resolution pixels of the oriented image. */
  const cropBox = () => {
    if (!oriented) return null;
    if (!cropOn || !crop || !crop.width || !crop.height) return { x: 0, y: 0, w: oriented.width, h: oriented.height };
    const x = Math.max(0, Math.round((crop.x / 100) * oriented.width));
    const y = Math.max(0, Math.round((crop.y / 100) * oriented.height));
    return {
      x,
      y,
      w: Math.max(1, Math.min(oriented.width - x, Math.round((crop.width / 100) * oriented.width))),
      h: Math.max(1, Math.min(oriented.height - y, Math.round((crop.height / 100) * oriented.height))),
    };
  };

  const box = preview ? cropBox() : null;

  const apply = async () => {
    const b = cropBox();
    if (!oriented || !b) return;
    setBusy(true);
    setError(null);
    try {
      const out = document.createElement('canvas');
      out.width = Math.max(1, b.w);
      out.height = Math.max(1, b.h);
      const ctx = out.getContext('2d')!;
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(0, 0, out.width, out.height);
      }
      ctx.drawImage(oriented, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
      const blob = await encodeCanvas(out, MIME[fmt], 0.92);
      setResult({ blob, w: out.width, h: out.height });
    } catch (e: any) {
      setError(e?.message || 'Could not save the image.');
    } finally {
      setBusy(false);
    }
  };

  if (!file || !source) {
    return (
      <div>
        <FileDrop onFiles={(f) => load(f[0])} multiple={false} title="Drop a photo here or click to choose" />
        {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}
      </div>
    );
  }

  const name = `${file.name.replace(/\.[^.]+$/, '')}-${mode === 'crop' ? 'cropped' : mode === 'rotate' ? 'rotated' : 'flipped'}.${fmt}`;

  const rotateControls = (
    <div>
      <p className="mb-2 text-sm font-bold text-slate-900">Rotate</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => { setAngle((a) => (a + 270) % 360); if (aspect) setCrop(undefined); changed(); }} className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50">
          <RotateCcw className="h-4 w-4" aria-hidden /> Left 90°
        </button>
        <button type="button" onClick={() => { setAngle((a) => (a + 90) % 360); if (aspect) setCrop(undefined); changed(); }} className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50">
          <RotateCw className="h-4 w-4" aria-hidden /> Right 90°
        </button>
      </div>
      <label htmlFor="fine-rot" className="mt-3 flex items-center justify-between text-xs font-semibold text-slate-600">
        Straighten <span className="font-mono text-blue-700">{fine > 0 ? '+' : ''}{fine}°</span>
      </label>
      <input id="fine-rot" type="range" min={-45} max={45} step={0.5} value={fine} onChange={(e) => { setFine(Number(e.target.value)); changed(); }} className="mt-1 w-full accent-blue-600" />
    </div>
  );
  const flipControls = (
    <div>
      <p className="mb-2 text-sm font-bold text-slate-900">Flip</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" aria-pressed={flipH} onClick={() => { setFlipH((v) => !v); changed(); }} className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-sm font-semibold ${flipH ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-700 hover:border-blue-400'}`}>
          <FlipHorizontal2 className="h-4 w-4" aria-hidden /> Horizontal
        </button>
        <button type="button" aria-pressed={flipV} onClick={() => { setFlipV((v) => !v); changed(); }} className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-sm font-semibold ${flipV ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-700 hover:border-blue-400'}`}>
          <FlipVertical2 className="h-4 w-4" aria-hidden /> Vertical
        </button>
      </div>
      <p className="mt-1.5 text-xs text-slate-500">Horizontal makes a mirror image, like a selfie.</p>
    </div>
  );
  const cropControls = (
    <div>
      <label className="flex items-center justify-between text-sm font-bold text-slate-900">
        <span className="flex items-center gap-2"><CropIcon className="h-4 w-4 text-blue-600" aria-hidden /> Crop</span>
        <input type="checkbox" checked={cropOn} onChange={(e) => { setCropOn(e.target.checked); changed(); if (e.target.checked) setTimeout(() => resetCrop(aspect), 0); }} className="h-4 w-4 accent-blue-600" aria-label="Crop the image" />
      </label>
      {cropOn && (
        <div className="mt-2 grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
          {ASPECTS.map(([l, a]) => (
            <button key={l} type="button" aria-pressed={aspect === a} onClick={() => { setAspect(a); resetCrop(a); changed(); }} className={`rounded-lg py-2 text-xs font-bold ${aspect === a ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}>
              {l}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const order = mode === 'crop' ? [cropControls, rotateControls, flipControls] : mode === 'rotate' ? [rotateControls, flipControls, cropControls] : [flipControls, rotateControls, cropControls];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0">
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 p-4" style={{ background: 'repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%) 50% / 20px 20px' }}>
          {!preview ? (
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" aria-hidden />
          ) : cropOn ? (
            <ReactCrop crop={crop} aspect={aspect} onChange={(_, pc) => setCrop(pc)} onComplete={changed} keepSelection ruleOfThirds>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview.url} alt="Image to crop" className="max-h-[620px] max-w-full" onLoad={() => !crop && resetCrop(aspect)} />
            </ReactCrop>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview.url} alt="Preview" className="max-h-[620px] max-w-full" />
          )}
        </div>
        {box && <p className="mt-2 text-center font-mono text-xs text-slate-500">Output: {box.w} × {box.h} px</p>}
      </div>

      <aside className={panel}>
        {order.map((c, i) => (
          <div key={i}>{c}</div>
        ))}
        <Segmented label="Save as" value={fmt} options={[['jpg', 'JPG'], ['png', 'PNG'], ['webp', 'WebP']]} onChange={(v) => { setFmt(v); changed(); }} />
        <PrimaryButton busy={busy} onClick={apply} icon={<Download className="h-5 w-5" aria-hidden />}>
          Apply changes
        </PrimaryButton>
        <div className="flex gap-2">
          <button type="button" onClick={() => { setAngle(0); setFine(0); setFlipH(false); setFlipV(false); setAspect(undefined); setCropOn(mode === 'crop'); setTimeout(() => resetCrop(undefined), 0); changed(); }} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100">
            <Undo2 className="h-3.5 w-3.5" aria-hidden /> Reset
          </button>
          <button type="button" onClick={() => { setFile(null); setSource(null); setPreview(null); setResult(null); }} className="ml-auto rounded-lg px-2 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100">
            Use another photo
          </button>
        </div>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        {result && (
          <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
            <p className="text-sm font-semibold text-slate-800">{result.w} × {result.h} px · {formatBytes(result.blob.size)}</p>
            <button type="button" onClick={() => downloadBlob(result.blob, name)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-bold text-white hover:bg-emerald-700">
              <Download className="h-5 w-5" aria-hidden /> Download {fmt.toUpperCase()}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
