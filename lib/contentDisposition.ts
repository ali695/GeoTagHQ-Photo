// Content-Disposition with any file name (RFC 6266 / RFC 5987).
// HTTP header values must be Latin-1, so a raw "写真.jpg" makes the response throw.
// We send an ASCII fallback in filename= and the exact UTF-8 name in filename*=.

const encodeRfc5987 = (s: string) =>
  encodeURIComponent(s).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

export function contentDisposition(fileName: string, type: 'attachment' | 'inline' = 'attachment'): string {
  const clean = fileName.replace(/[\r\n\\/]+/g, '_').trim() || 'image';
  let ascii = clean.normalize('NFKD').replace(/[^\x20-\x7e]/g, '').replace(/["%;]/g, '_').trim();
  const ext = ascii.match(/\.[a-z0-9]{1,5}$/i)?.[0] || '';
  if (!/[a-z0-9]/i.test(ascii.slice(0, ascii.length - ext.length))) ascii = `image${ext}`;
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encodeRfc5987(clean)}`;
}

/** Reads the file name back out of a Content-Disposition header (prefers filename*). */
export function fileNameFromDisposition(header: string | null): string | null {
  if (!header) return null;
  const star = header.match(/filename\*\s*=\s*(?:UTF-8|utf-8)''([^;]+)/);
  if (star) {
    try {
      return decodeURIComponent(star[1].trim());
    } catch {
      /* fall through to the plain name */
    }
  }
  const plain = header.match(/filename\s*=\s*"([^"]*)"/) || header.match(/filename\s*=\s*([^;]+)/);
  return plain ? plain[1].trim() || null : null;
}
