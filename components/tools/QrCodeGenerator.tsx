'use client';

import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { AlertTriangle, Contact, Download, ImagePlus, Link2, Mail, MessageSquare, Phone, Type, Wifi, X } from 'lucide-react';
import { downloadBlob, fileToCanvas } from '@/lib/imageIO';
import { contrastRatio, EMPTY_FIELDS, qrPayload, type QrFields, type QrKind } from '@/lib/qr';
import { panel, Segmented } from './pdf/shared';

const KINDS: [QrKind, string, typeof Link2][] = [
  ['url', 'Website', Link2],
  ['text', 'Text', Type],
  ['wifi', 'Wi-Fi', Wifi],
  ['email', 'Email', Mail],
  ['phone', 'Phone', Phone],
  ['sms', 'SMS', MessageSquare],
  ['vcard', 'Contact', Contact],
];
type Ec = 'L' | 'M' | 'Q' | 'H';

const input = 'w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  );
}

/** Draws the QR code (and optional centred logo) onto a canvas. */
async function drawQr(payload: string, o: { size: number; fg: string; bg: string; ec: Ec; margin: number; logo: HTMLCanvasElement | null }) {
  const canvas = document.createElement('canvas');
  await QRCode.toCanvas(canvas, payload, { errorCorrectionLevel: o.ec, margin: o.margin, width: o.size, color: { dark: o.fg, light: o.bg } });
  if (o.logo) {
    const ctx = canvas.getContext('2d')!;
    // Logo covers about 20% of the width: safe with the highest error correction (30%).
    const box = Math.round(canvas.width * 0.22);
    const x = Math.round((canvas.width - box) / 2);
    const pad = Math.round(box * 0.08);
    ctx.fillStyle = o.bg;
    ctx.beginPath();
    ctx.roundRect(x - pad, x - pad, box + pad * 2, box + pad * 2, pad * 1.5);
    ctx.fill();
    const s = Math.min(box / o.logo.width, box / o.logo.height);
    const w = o.logo.width * s;
    const h = o.logo.height * s;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(o.logo, x + (box - w) / 2, x + (box - h) / 2, w, h);
  }
  return canvas;
}

async function svgQr(payload: string, o: { size: number; fg: string; bg: string; ec: Ec; margin: number; logo: HTMLCanvasElement | null }) {
  let svg = await QRCode.toString(payload, { type: 'svg', errorCorrectionLevel: o.ec, margin: o.margin, width: o.size, color: { dark: o.fg, light: o.bg } });
  if (o.logo) {
    const vb = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    const n = vb ? Number(vb[1]) : 0;
    if (n) {
      const box = n * 0.22;
      const x = (n - box) / 2;
      const pad = box * 0.08;
      const logo = `<rect x="${x - pad}" y="${x - pad}" width="${box + pad * 2}" height="${box + pad * 2}" rx="${pad * 1.5}" fill="${o.bg}"/><image href="${o.logo.toDataURL('image/png')}" x="${x}" y="${x}" width="${box}" height="${box}" preserveAspectRatio="xMidYMid meet"/>`;
      svg = svg.replace('</svg>', `${logo}</svg>`);
    }
  }
  return svg;
}

export default function QrCodeGenerator() {
  const [kind, setKind] = useState<QrKind>('url');
  const [f, setF] = useState<QrFields>(EMPTY_FIELDS);
  const [fg, setFg] = useState('#0f172a');
  const [bg, setBg] = useState('#ffffff');
  const [size, setSize] = useState(1024);
  const [ecChoice, setEcChoice] = useState<Ec>('M');
  const [margin, setMargin] = useState(4);
  const [logo, setLogo] = useState<HTMLCanvasElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof QrFields>(k: K, v: QrFields[K]) => setF((p) => ({ ...p, [k]: v }));
  const payload = useMemo(() => qrPayload(kind, f), [kind, f]);
  const ec: Ec = logo ? 'H' : ecChoice;
  const opts = useMemo(() => ({ size, fg, bg, ec, margin, logo }), [size, fg, bg, ec, margin, logo]);
  const ratio = contrastRatio(fg, bg);
  const inverted = contrastRatio(fg, '#000000') > contrastRatio(bg, '#000000');

  useEffect(() => {
    if (!payload) return;
    let alive = true;
    drawQr(payload, { ...opts, size: 480 })
      .then((c) => {
        if (!alive) return;
        setPreview(c.toDataURL('image/png'));
        setError(null);
      })
      .catch((e) => alive && setError(/too big|amount of data/i.test(e?.message || '') ? 'That is too much content for one QR code. Shorten it, or link to a page instead.' : e?.message || 'Could not create the QR code.'));
    return () => {
      alive = false;
    };
  }, [payload, opts]);

  const name = `qr-${kind}`;
  const downloadPng = async () => {
    if (!payload) return;
    const c = await drawQr(payload, opts);
    c.toBlob((b) => b && downloadBlob(b, `${name}.png`), 'image/png');
  };
  const downloadSvg = async () => {
    if (!payload) return;
    downloadBlob(new Blob([await svgQr(payload, opts)], { type: 'image/svg+xml' }), `${name}.svg`);
  };

  const addLogo = async (file: File) => {
    try {
      setLogo(await fileToCanvas(file, { maxWidth: 512, maxHeight: 512 }));
    } catch (e: any) {
      setError(e?.message || 'Could not read that image.');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="QR code type">
          {KINDS.map(([k, label, Icon]) => (
            <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all ${kind === k ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}>
              <Icon className="h-4 w-4" aria-hidden /> {label}
            </button>
          ))}
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          {kind === 'url' && (
            <Field label="Website address">
              <input className={input} value={f.url} onChange={(e) => set('url', e.target.value)} placeholder="https://example.com" inputMode="url" autoFocus />
            </Field>
          )}
          {kind === 'text' && (
            <Field label="Text">
              <textarea className={`${input} min-h-28`} value={f.text} onChange={(e) => set('text', e.target.value)} placeholder="Any text, up to about 1,000 characters" maxLength={2000} />
            </Field>
          )}
          {kind === 'wifi' && (
            <>
              <Field label="Network name (SSID)">
                <input className={input} value={f.ssid} onChange={(e) => set('ssid', e.target.value)} autoComplete="off" />
              </Field>
              <Segmented label="Security" value={f.security} options={[['WPA', 'WPA/WPA2/WPA3'], ['WEP', 'WEP'], ['nopass', 'None']]} onChange={(v) => set('security', v)} />
              {f.security !== 'nopass' && (
                <Field label="Password">
                  <input className={input} value={f.password} onChange={(e) => set('password', e.target.value)} autoComplete="off" spellCheck={false} />
                </Field>
              )}
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={f.hidden} onChange={(e) => set('hidden', e.target.checked)} className="h-4 w-4 accent-blue-600" /> Hidden network
              </label>
              <p className="text-xs text-slate-500">Guests scan it with their phone camera to join, without typing the password. Nothing you type here leaves your browser.</p>
            </>
          )}
          {kind === 'email' && (
            <>
              <Field label="Email address"><input className={input} type="email" value={f.email} onChange={(e) => set('email', e.target.value)} /></Field>
              <Field label="Subject (optional)"><input className={input} value={f.subject} onChange={(e) => set('subject', e.target.value)} /></Field>
              <Field label="Message (optional)"><textarea className={`${input} min-h-20`} value={f.body} onChange={(e) => set('body', e.target.value)} /></Field>
            </>
          )}
          {(kind === 'phone' || kind === 'sms') && (
            <Field label="Phone number (with country code)"><input className={input} type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+1 555 123 4567" /></Field>
          )}
          {kind === 'sms' && (
            <Field label="Message (optional)"><textarea className={`${input} min-h-20`} value={f.message} onChange={(e) => set('message', e.target.value)} /></Field>
          )}
          {kind === 'vcard' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="First name"><input className={input} value={f.firstName} onChange={(e) => set('firstName', e.target.value)} /></Field>
              <Field label="Last name"><input className={input} value={f.lastName} onChange={(e) => set('lastName', e.target.value)} /></Field>
              <Field label="Company"><input className={input} value={f.org} onChange={(e) => set('org', e.target.value)} /></Field>
              <Field label="Job title"><input className={input} value={f.title} onChange={(e) => set('title', e.target.value)} /></Field>
              <Field label="Phone"><input className={input} type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
              <Field label="Email"><input className={input} type="email" value={f.email} onChange={(e) => set('email', e.target.value)} /></Field>
              <div className="sm:col-span-2"><Field label="Website"><input className={input} value={f.website} onChange={(e) => set('website', e.target.value)} /></Field></div>
            </div>
          )}
        </div>

        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200" aria-label="QR colour" />
            <div><p className="text-sm font-bold text-slate-900">Code colour</p><p className="font-mono text-xs text-slate-500">{fg}</p></div>
          </div>
          <div className="flex items-center gap-3">
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200" aria-label="Background colour" />
            <div><p className="text-sm font-bold text-slate-900">Background</p><p className="font-mono text-xs text-slate-500">{bg}</p></div>
          </div>
          {(ratio < 4 || inverted) && (
            <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 sm:col-span-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {inverted ? 'Light codes on a dark background don’t scan on some phones. Use a dark code on a light background.' : 'Low contrast: some phones may not scan this. Make the code darker or the background lighter.'}
            </p>
          )}
          <div className="sm:col-span-2">
            <p className="mb-2 text-sm font-bold text-slate-900">Logo in the middle (optional)</p>
            {logo ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo.toDataURL()} alt="Logo" className="h-10 w-10 rounded border border-slate-200 object-contain" />
                <button type="button" onClick={() => setLogo(null)} className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-red-600"><X className="h-3.5 w-3.5" aria-hidden /> Remove logo</button>
              </div>
            ) : (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-blue-400 hover:bg-blue-50/40">
                <ImagePlus className="h-4 w-4" aria-hidden /> Add a logo
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) addLogo(file); e.target.value = ''; }} />
              </label>
            )}
          </div>
        </div>
      </div>

      <aside className={panel}>
        <div className="flex aspect-square items-center justify-center rounded-xl border border-slate-200 p-3" style={{ background: bg }}>
          {payload && preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="QR code preview" className="h-full w-full object-contain" />
          ) : (
            <p className="px-6 text-center text-sm text-slate-400">Fill in the details and your QR code appears here.</p>
          )}
        </div>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <Segmented label="PNG size" value={size} options={[[512, '512'], [1024, '1024'], [2048, '2048']]} onChange={setSize} />
        {!logo && (
          <Segmented label="Error correction" value={ecChoice} options={[['L', 'Low'], ['M', 'Medium'], ['Q', 'High'], ['H', 'Max']]} onChange={setEcChoice} />
        )}
        <Segmented label="Quiet zone" value={margin} options={[[1, 'Small'], [4, 'Standard'], [8, 'Large']]} onChange={setMargin} />
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={!payload || !!error} onClick={downloadPng} className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 font-bold text-white shadow-lg shadow-blue-600/25 disabled:opacity-50">
            <Download className="h-4 w-4" aria-hidden /> PNG
          </button>
          <button type="button" disabled={!payload || !!error} onClick={downloadSvg} className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 py-3 font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-50">
            <Download className="h-4 w-4" aria-hidden /> SVG
          </button>
        </div>
        <p className="text-xs text-slate-500">Static QR code: it never expires and doesn’t track scans. Test it with your phone before printing.</p>
      </aside>
    </div>
  );
}
