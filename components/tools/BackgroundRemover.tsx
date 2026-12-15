'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import FileDrop from './FileDrop';
import { downloadBlob, encodeCanvas, fileToCanvas, formatBytes } from '@/lib/imageIO';
import { applyMask, onModelEvent, predictMask } from '@/lib/bgRemoval';
import { panel, PrimaryButton } from './pdf/shared';

type Mask = { mask: Uint8Array; width: number; height: number };
const SWATCHES: [string | null, string][] = [
  [null, 'Transparent'],
  ['#ffffff', 'White'],
  ['#000000', 'Black'],
  ['#f1f5f9', 'Light grey'],
  ['#dbeafe', 'Light blue'],
  ['#fee2e2', 'Light red'],
];
const CHECKER = 'repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%) 50% / 20px 20px';

/** Removes the background from a photo with an AI model that runs in the browser. */
export default function BackgroundRemover() {
  const [file, setFile] = useState<File | null>(null);
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const [mask, setMask] = useState<Mask | null>(null);
  const [bg, setBg] = useState<string | null>(null);
  const [custom, setCustom] = useState('#22c55e');
  const [stage, setStage] = useState<'idle' | 'download' | 'working'>('idle');
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [original, setOriginal] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const urls = useRef<string[]>([]);

  useEffect(() => {
    const list = urls.current;
    return () => list.forEach((u) => URL.revokeObjectURL(u));
  }, []);
  useEffect(
    () =>
      onModelEvent((m) => {
        if (m.type === 'progress') {
          setStage('download');
          setProgress({ loaded: m.loaded, total: m.total });
        } else if (m.type === 'ready') setStage('working');
      }),
    [],
  );

  const track = (blob: Blob) => {
    const u = URL.createObjectURL(blob);
    urls.current.push(u);
    return u;
  };

  // Re-draw the preview whenever the mask or background changes.
  useEffect(() => {
    if (!photo || !mask) return;
    let alive = true;
    const out = applyMask(photo, mask, bg);
    // Preview at screen size; the download is rendered at full size.
    const scale = Math.min(1, 1400 / Math.max(out.width, out.height));
    const small = document.createElement('canvas');
    small.width = Math.round(out.width * scale);
    small.height = Math.round(out.height * scale);
    small.getContext('2d')!.drawImage(out, 0, 0, small.width, small.height);
    small.toBlob((b) => alive && b && setPreview(track(b)), 'image/png');
    return () => {
      alive = false;
    };
  }, [photo, mask, bg]);

  const run = async (f: File) => {
    setFile(f);
    setMask(null);
    setPreview(null);
    setError(null);
    setShowOriginal(false);
    setStage('working');
    try {
      const canvas = await fileToCanvas(f, { maxWidth: 4096, maxHeight: 4096 });
      setPhoto(canvas);
      const small = await fileToCanvas(f, { maxWidth: 1024, maxHeight: 1024, background: '#ffffff' });
      const blob = await encodeCanvas(small, 'image/jpeg', 0.95);
      setOriginal(track(await encodeCanvas(canvas, 'image/jpeg', 0.85)));
      setMask(await predictMask(blob));
    } catch (e: any) {
      setError(
        /memory|allocation/i.test(e?.message || '')
          ? 'Your device ran out of memory. Close other tabs and try again, or try a smaller photo.'
          : e?.message || 'Could not remove the background.',
      );
    } finally {
      setStage('idle');
      setProgress(null);
    }
  };

  const reset = () => {
    setFile(null);
    setPhoto(null);
    setMask(null);
    setPreview(null);
    setOriginal(null);
    setError(null);
  };

  const download = async () => {
    if (!photo || !mask || !file) return;
    const out = applyMask(photo, mask, bg);
    const transparent = bg === null;
    const blob = await encodeCanvas(out, transparent ? 'image/png' : 'image/jpeg', 0.92);
    downloadBlob(blob, `${file.name.replace(/\.[^.]+$/, '')}-no-bg.${transparent ? 'png' : 'jpg'}`);
  };

  const busy = stage !== 'idle';
  const pct = progress && progress.total ? Math.round((progress.loaded / progress.total) * 100) : 0;

  if (!file) {
    return (
      <div className="space-y-3">
        <FileDrop onFiles={(f) => run(f[0])} multiple={false} title="Drop a photo here or click to choose" />
        <p className="text-center text-xs text-slate-500">The first time, your browser downloads the AI model (about 115–225 MB). After that it is cached and works much faster.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0">
        <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 p-4" style={{ background: bg ?? CHECKER }}>
          {busy && (
            <div className="flex flex-col items-center gap-3 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" aria-hidden />
              {stage === 'download' ? (
                <>
                  <p className="text-sm font-semibold text-slate-800">Downloading the AI model… {pct}%</p>
                  <div className="h-2 w-56 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full bg-blue-600 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-slate-500">{progress ? `${formatBytes(progress.loaded)} of ${formatBytes(progress.total)}` : ''} · only needed once</p>
                </>
              ) : (
                <p className="text-sm font-semibold text-slate-800">Removing the background…</p>
              )}
            </div>
          )}
          {!busy && preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={showOriginal && original ? original : preview} alt="Result with the background removed" className="max-h-[640px] max-w-full object-contain" />
          )}
          {!busy && error && <p className="text-sm font-medium text-red-600" role="alert">{error}</p>}
        </div>
        {!busy && preview && original && (
          <button
            type="button"
            onPointerDown={() => setShowOriginal(true)}
            onPointerUp={() => setShowOriginal(false)}
            onPointerLeave={() => setShowOriginal(false)}
            onKeyDown={(e) => e.key === ' ' && setShowOriginal(true)}
            onKeyUp={() => setShowOriginal(false)}
            className="mt-3 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            Hold to compare with the original
          </button>
        )}
      </div>

      <aside className={panel}>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-900">Background</p>
          <div className="grid grid-cols-4 gap-2">
            {SWATCHES.map(([c, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => setBg(c)}
                aria-pressed={bg === c}
                aria-label={label}
                title={label}
                className={`h-11 rounded-xl border ${bg === c ? 'ring-2 ring-blue-500 ring-offset-2' : 'border-slate-200'}`}
                style={{ background: c ?? CHECKER }}
              />
            ))}
            <label className={`relative h-11 cursor-pointer overflow-hidden rounded-xl border ${bg === custom ? 'ring-2 ring-blue-500 ring-offset-2' : 'border-slate-200'}`} style={{ background: custom }} title="Pick a colour">
              <input type="color" value={custom} onChange={(e) => { setCustom(e.target.value); setBg(e.target.value); }} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label="Custom background colour" />
            </label>
          </div>
          <p className="mt-2 text-xs text-slate-500">{bg === null ? 'Saved as a transparent PNG.' : 'Saved as a JPG with this background.'}</p>
        </div>

        <PrimaryButton busy={busy} disabled={!mask} onClick={download} icon={<Download className="h-5 w-5" aria-hidden />}>
          Download {bg === null ? 'PNG' : 'JPG'}
        </PrimaryButton>
        <button type="button" onClick={reset} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
          <RotateCcw className="h-4 w-4" aria-hidden /> Try another photo
        </button>
        {error && !busy && file && (
          <button type="button" onClick={() => run(file)} className="flex w-full items-center justify-center gap-2 text-sm font-bold text-blue-700">
            <Sparkles className="h-4 w-4" aria-hidden /> Try again
          </button>
        )}
        {photo && <p className="text-xs text-slate-500">Output size: {photo.width} × {photo.height} px</p>}
      </aside>
    </div>
  );
}
