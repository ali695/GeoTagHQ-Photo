/// <reference lib="webworker" />
// Runs the background-removal model off the main thread so the page stays responsive.
// Uses transformers.js (Apache-2.0) and ONNX Runtime Web. Model files are downloaded from
// Hugging Face on first use and then cached by the browser.
//
// Two models:
// - GPU (WebGPU): BiRefNet-lite, MIT licence, half precision, 115 MB. Best edges.
// - CPU (WebAssembly): ormbg, Apache-2.0, 8-bit, 44 MB. BiRefNet needs more memory than
//   WebAssembly's 4 GB limit allows at full size, so the CPU path uses this lighter model.

import { AutoModel, AutoProcessor, RawImage, env, type PreTrainedModel, type Processor, type Tensor } from '@huggingface/transformers';

env.allowLocalModels = false;
env.useBrowserCache = true;
// ONNX Runtime's WebAssembly files are served from this site (scripts/copy-vendor.mjs).
if (env.backends.onnx.wasm) env.backends.onnx.wasm.wasmPaths = `${self.location.origin}/vendor/ort/`;

export type WorkerIn = { type: 'run'; id: number; image: Blob };
export type WorkerOut =
  | { type: 'progress'; loaded: number; total: number }
  | { type: 'ready'; device: string }
  /** The GPU model failed its test run. The page must start a new worker named CPU_WORKER. */
  | { type: 'gpu-failed' }
  | { type: 'result'; id: number; mask: Uint8Array; width: number; height: number }
  | { type: 'error'; id?: number; message: string };

/**
 * Worker name that skips the GPU. A failed WebGPU run can leave ONNX Runtime unusable in
 * that worker, so the CPU model always gets a fresh worker.
 */
export const CPU_WORKER = 'bg-cpu';
const CPU_ONLY = (self as unknown as DedicatedWorkerGlobalScope).name === CPU_WORKER;

type Backend = {
  id: string;
  device: 'webgpu' | 'wasm';
  dtype: 'fp16' | 'q8';
  input: string;
  output: string;
  /** True when the model returns logits that still need a sigmoid to become 0–1 alpha. */
  logits: boolean;
};

const GPU: Backend = { id: 'onnx-community/BiRefNet_lite-ONNX', device: 'webgpu', dtype: 'fp16', input: 'input_image', output: 'output_image', logits: true };
const CPU: Backend = { id: 'onnx-community/ormbg-ONNX', device: 'wasm', dtype: 'q8', input: 'pixel_values', output: 'alphas', logits: false };

type Loaded = { backend: Backend; model: PreTrainedModel; processor: Processor };

const post = (m: WorkerOut, transfer: Transferable[] = []) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(m, transfer);

let loading: Promise<Loaded> | null = null;

async function hasWebGpu() {
  try {
    const gpu = (navigator as any).gpu;
    return !!(gpu && (await gpu.requestAdapter()));
  } catch {
    return false;
  }
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timed out')), ms);
    p.then(
      (v) => (clearTimeout(t), resolve(v)),
      (e) => (clearTimeout(t), reject(e)),
    );
  });
}

/** Runs the model and returns its alpha mask (0–1) as a float32 tensor shaped [1, H, W]. */
async function infer({ backend, model, processor }: Loaded, image: RawImage): Promise<Tensor> {
  const { pixel_values } = await processor(image);
  const out = await model({ [backend.input]: pixel_values });
  let t: Tensor = out[backend.output][0];
  if (t.type !== 'float32') t = t.to('float32');
  return backend.logits ? t.sigmoid() : t;
}

// Some GPUs and drivers load the model but then fail or hang on the first run, so a model
// must pass a test run on a small two-tone image before it is used.
async function selfTest(l: Loaded) {
  const w = 64, h = 64;
  const px = new Uint8ClampedArray(w * h * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const inside = (x - 32) ** 2 + (y - 32) ** 2 < 400;
      px.set(inside ? [220, 30, 30] : [240, 240, 240], (y * w + x) * 3);
    }
  const data = (await infer(l, new RawImage(px, w, h, 3))).data as Float32Array;
  if (!data?.length) throw new Error('empty output');
  for (let i = 0; i < data.length; i += 97) if (!Number.isFinite(data[i])) throw new Error('bad output');
}

function load() {
  if (loading) return loading;
  loading = (async () => {
    let files = new Map<string, { loaded: number; total: number }>();
    const progress_callback = (p: any) => {
      if (p.status !== 'progress' || !p.total) return;
      files.set(p.file, { loaded: p.loaded, total: p.total });
      let loaded = 0, total = 0;
      for (const f of files.values()) {
        loaded += f.loaded;
        total += f.total;
      }
      post({ type: 'progress', loaded, total });
    };
    const open = async (backend: Backend): Promise<Loaded> => {
      files = new Map();
      const [processor, model] = await Promise.all([
        AutoProcessor.from_pretrained(backend.id, {}),
        AutoModel.from_pretrained(backend.id, { device: backend.device, dtype: backend.dtype, progress_callback }),
      ]);
      return { backend, model, processor };
    };

    if (!CPU_ONLY && (await hasWebGpu())) {
      try {
        const l = await open(GPU);
        await withTimeout(selfTest(l), 60_000);
        post({ type: 'ready', device: 'webgpu' });
        return l;
      } catch {
        // Hand over to a fresh CPU worker; this one is terminated by the page.
        post({ type: 'gpu-failed' });
        return new Promise<Loaded>(() => {});
      }
    }
    const l = await open(CPU);
    post({ type: 'ready', device: 'wasm' });
    return l;
  })();
  loading.catch(() => {
    loading = null;
  });
  return loading;
}

// ONNX Runtime's WebAssembly build throws a bare number when it crashes (usually out of memory).
function describe(err: unknown): string {
  if (typeof err === 'number') return `The AI model stopped with an internal error (${err}). Reload the page and try again.`;
  const msg = (err as any)?.message || String(err);
  return /^\d+$/.test(msg) ? describe(Number(msg)) : msg;
}

self.onmessage = async (e: MessageEvent<WorkerIn>) => {
  const msg = e.data;
  if (msg.type !== 'run') return;
  try {
    const l = await load();
    const alpha = await infer(l, await RawImage.fromBlob(msg.image));
    const mask = await RawImage.fromTensor(alpha.mul(255).to('uint8'));
    const data = new Uint8Array(mask.data);
    post({ type: 'result', id: msg.id, mask: data, width: mask.width, height: mask.height }, [data.buffer]);
  } catch (err) {
    post({ type: 'error', id: msg.id, message: describe(err) });
  }
};
