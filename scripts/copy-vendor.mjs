// Copies runtime files that the browser loads on demand into public/vendor, so they are
// served from this site instead of a third-party CDN (and stay allowed by the CSP):
// - pdf.js worker, character maps, standard fonts, ICC profiles and image-decoder WASM
// - the ONNX Runtime WebAssembly files used by the background remover (transformers.js)
// Runs automatically before `npm run dev` and `npm run build`. public/vendor is git-ignored.
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const out = join(root, 'public', 'vendor');
rmSync(out, { recursive: true, force: true });

const pdfjs = join(root, 'node_modules', 'pdfjs-dist');
for (const dir of ['cmaps', 'standard_fonts', 'iccs', 'wasm']) {
  cpSync(join(pdfjs, dir), join(out, 'pdfjs', dir), { recursive: true });
}
cpSync(join(pdfjs, 'legacy', 'build', 'pdf.worker.min.mjs'), join(out, 'pdfjs', 'pdf.worker.min.mjs'));

const ortSrc = join(root, 'node_modules', '@huggingface', 'transformers', 'dist');
mkdirSync(join(out, 'ort'), { recursive: true });
for (const f of readdirSync(ortSrc)) {
  if (/^ort-wasm.*\.(wasm|mjs)$/.test(f)) cpSync(join(ortSrc, f), join(out, 'ort', f));
}
console.log('Copied pdf.js and ONNX Runtime assets to public/vendor');
