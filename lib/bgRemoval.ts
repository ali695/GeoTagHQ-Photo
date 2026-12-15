'use client';

// Main-thread side of the background remover: talks to the model worker and turns the
// predicted mask into a cut-out at the photo's full resolution.

import type { WorkerIn, WorkerOut } from './bgRemoval.worker';

type Pending = { image: Blob; resolve: (m: { mask: Uint8Array; width: number; height: number }) => void; reject: (e: Error) => void };

// Same value as CPU_WORKER in the worker. Kept as a literal so this file does not import the
// worker module (and with it the whole model library) into the page bundle.
const CPU_WORKER = 'bg-cpu';
const CPU_KEY = 'pinpixl:bg-cpu';

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, Pending>();
const listeners = new Set<(m: WorkerOut) => void>();

function gpuKnownBad() {
  try {
    return localStorage.getItem(CPU_KEY) === '1';
  } catch {
    return false;
  }
}

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL('./bgRemoval.worker.ts', import.meta.url), {
    type: 'module',
    name: gpuKnownBad() ? CPU_WORKER : 'bg',
  });
  worker.onmessage = (e: MessageEvent<WorkerOut>) => {
    const m = e.data;
    if (m.type === 'gpu-failed') {
      // This GPU cannot run the model: remember that, and redo the queued photos on the CPU.
      try {
        localStorage.setItem(CPU_KEY, '1');
      } catch {}
      worker?.terminate();
      worker = null;
      const w = getWorker();
      pending.forEach((p, id) => w.postMessage({ type: 'run', id, image: p.image } satisfies WorkerIn));
      return;
    }
    listeners.forEach((l) => l(m));
    if (m.type === 'result') {
      pending.get(m.id)?.resolve(m);
      pending.delete(m.id);
    } else if (m.type === 'error') {
      if (m.id !== undefined) {
        pending.get(m.id)?.reject(new Error(m.message));
        pending.delete(m.id);
      }
    }
  };
  worker.onerror = (e) => {
    pending.forEach((p) => p.reject(new Error(e.message || 'The background remover stopped unexpectedly.')));
    pending.clear();
    worker?.terminate();
    worker = null;
  };
  return worker;
}

/** Subscribe to download progress and "ready" messages. Returns an unsubscribe function. */
export function onModelEvent(fn: (m: WorkerOut) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Predicts the foreground mask (0-255 per pixel) for an image. */
export function predictMask(image: Blob) {
  const w = getWorker();
  const id = nextId++;
  return new Promise<{ mask: Uint8Array; width: number; height: number }>((resolve, reject) => {
    pending.set(id, { image, resolve, reject });
    w.postMessage({ type: 'run', id, image } satisfies WorkerIn);
  });
}

/**
 * Applies a mask to the full-size photo. The mask is scaled up smoothly, so edges stay soft.
 * background: null keeps transparency, otherwise the cut-out is placed on that colour.
 */
export function applyMask(photo: HTMLCanvasElement, m: { mask: Uint8Array; width: number; height: number }, background: string | null) {
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = m.width;
  maskCanvas.height = m.height;
  const mctx = maskCanvas.getContext('2d')!;
  const img = mctx.createImageData(m.width, m.height);
  for (let i = 0; i < m.mask.length; i++) {
    img.data[i * 4 + 3] = m.mask[i];
  }
  mctx.putImageData(img, 0, 0);

  const cut = document.createElement('canvas');
  cut.width = photo.width;
  cut.height = photo.height;
  const ctx = cut.getContext('2d')!;
  ctx.drawImage(photo, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(maskCanvas, 0, 0, cut.width, cut.height);
  ctx.globalCompositeOperation = 'source-over';
  if (!background) return cut;

  const out = document.createElement('canvas');
  out.width = cut.width;
  out.height = cut.height;
  const octx = out.getContext('2d')!;
  octx.fillStyle = background;
  octx.fillRect(0, 0, out.width, out.height);
  octx.drawImage(cut, 0, 0);
  return out;
}
