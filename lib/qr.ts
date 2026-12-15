// Builds the text encoded in a QR code for each content type. Formats follow what the
// iPhone and Android camera apps recognise (WIFI:, MATMSG/mailto:, tel:, SMSTO:, vCard 3.0).

export type QrKind = 'url' | 'text' | 'wifi' | 'email' | 'phone' | 'sms' | 'vcard';

export type QrFields = {
  url: string;
  text: string;
  ssid: string;
  password: string;
  security: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
  email: string;
  subject: string;
  body: string;
  phone: string;
  message: string;
  firstName: string;
  lastName: string;
  org: string;
  title: string;
  website: string;
};

export const EMPTY_FIELDS: QrFields = {
  url: '',
  text: '',
  ssid: '',
  password: '',
  security: 'WPA',
  hidden: false,
  email: '',
  subject: '',
  body: '',
  phone: '',
  message: '',
  firstName: '',
  lastName: '',
  org: '',
  title: '',
  website: '',
};

/** Escapes \ ; , : " in Wi-Fi fields. */
const wifiEscape = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
/** Escapes vCard text values. */
const vEscape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([;,])/g, '\\$1');
const cleanPhone = (s: string) => s.replace(/[^\d+*#]/g, '');

/** Adds https:// when the user typed a bare domain like example.com. */
export function normalizeUrl(u: string) {
  const t = u.trim();
  if (!t) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return t;
  return `https://${t}`;
}

/** Returns the payload, or null when required fields are missing. */
export function qrPayload(kind: QrKind, f: QrFields): string | null {
  switch (kind) {
    case 'url':
      return normalizeUrl(f.url) || null;
    case 'text':
      return f.text.trim() ? f.text : null;
    case 'wifi': {
      if (!f.ssid.trim()) return null;
      const parts = [`T:${f.security}`, `S:${wifiEscape(f.ssid)}`];
      if (f.security !== 'nopass') parts.push(`P:${wifiEscape(f.password)}`);
      if (f.hidden) parts.push('H:true');
      return `WIFI:${parts.join(';')};;`;
    }
    case 'email': {
      if (!f.email.trim()) return null;
      const q = new URLSearchParams();
      if (f.subject) q.set('subject', f.subject);
      if (f.body) q.set('body', f.body);
      const qs = q.toString().replace(/\+/g, '%20');
      return `mailto:${f.email.trim()}${qs ? `?${qs}` : ''}`;
    }
    case 'phone':
      return cleanPhone(f.phone) ? `tel:${cleanPhone(f.phone)}` : null;
    case 'sms':
      return cleanPhone(f.phone) ? `SMSTO:${cleanPhone(f.phone)}:${f.message}` : null;
    case 'vcard': {
      if (!f.firstName.trim() && !f.lastName.trim() && !f.org.trim()) return null;
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${vEscape(f.lastName)};${vEscape(f.firstName)};;;`,
        `FN:${vEscape([f.firstName, f.lastName].filter(Boolean).join(' ') || f.org)}`,
      ];
      if (f.org) lines.push(`ORG:${vEscape(f.org)}`);
      if (f.title) lines.push(`TITLE:${vEscape(f.title)}`);
      if (cleanPhone(f.phone)) lines.push(`TEL;TYPE=CELL:${cleanPhone(f.phone)}`);
      if (f.email) lines.push(`EMAIL:${vEscape(f.email.trim())}`);
      if (f.website) lines.push(`URL:${vEscape(normalizeUrl(f.website))}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
  }
}

/** WCAG relative luminance contrast ratio between two hex colours. */
export function contrastRatio(a: string, b: string) {
  const lum = (hex: string) => {
    const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
