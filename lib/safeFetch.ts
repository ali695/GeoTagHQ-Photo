// Server-only fetch for user-supplied URLs (SSRF protection).
// - only http/https on the default ports
// - every address the hostname resolves to must be public (blocks localhost, private
//   ranges, link-local/cloud metadata 169.254.169.254, CGNAT, multicast, IPv6 ULA/link-local,
//   and IPv4 addresses wrapped in IPv6: mapped, compatible, NAT64 and 6to4)
// - the check runs inside the connection's DNS lookup, so the socket connects to the exact
//   address that was checked (no DNS-rebinding window between check and connect)
// - redirects are followed manually (max 3), re-checking each hop
// - hard timeout and a byte cap while streaming the body
import { lookup as dnsLookup, type LookupAddress } from 'node:dns';
import { isIP } from 'node:net';
import { Agent, fetch as undiciFetch, type Response } from 'undici';

export class UnsafeUrlError extends Error {}

function ipv4Private(ip: string): boolean {
  const [a, b, c] = ip.split('.').map(Number);
  return (
    a === 0 || a === 10 || a === 127 ||
    (a === 100 && b >= 64 && b <= 127) || // CGNAT
    (a === 169 && b === 254) || // link-local, cloud metadata
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) || // IETF protocol assignments, TEST-NET-1
    (a === 192 && b === 88 && c === 99) || // 6to4 relay anycast
    (a === 198 && (b === 18 || b === 19)) || // benchmarking
    (a === 198 && b === 51 && c === 100) || // TEST-NET-2
    (a === 203 && b === 0 && c === 113) || // TEST-NET-3
    a >= 224 // multicast + reserved
  );
}

/** Expands any valid IPv6 text form (including a trailing dotted quad) to 8 numbers. */
function ipv6Hextets(ip: string): number[] | null {
  let v = ip.toLowerCase().replace(/%.*$/, '');
  const dotted = v.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (dotted) {
    const [a, b, c, d] = dotted.slice(1).map(Number);
    v = v.slice(0, dotted.index) + `${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`;
  }
  const halves = v.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const fill = halves.length === 2 ? 8 - head.length - tail.length : 0;
  if (fill < 0) return null;
  const parts = [...head, ...Array(fill).fill('0'), ...tail];
  if (parts.length !== 8) return null;
  const nums = parts.map((p) => parseInt(p, 16));
  return nums.every((n) => Number.isInteger(n) && n >= 0 && n <= 0xffff) ? nums : null;
}

const v4From = (hi: number, lo: number) => `${hi >> 8}.${hi & 0xff}.${lo >> 8}.${lo & 0xff}`;

function ipv6Private(ip: string): boolean {
  const h = ipv6Hextets(ip);
  if (!h) return true;
  const firstSixZero = h.slice(0, 6).every((x) => x === 0);
  // :: and ::1, plus the deprecated IPv4-compatible form ::a.b.c.d
  if (firstSixZero) return true;
  // IPv4-mapped ::ffff:a.b.c.d (also written ::ffff:7f00:1)
  if (h.slice(0, 5).every((x) => x === 0) && h[5] === 0xffff) return ipv4Private(v4From(h[6], h[7]));
  // NAT64 well-known prefix 64:ff9b::/96 and local-use 64:ff9b:1::/48
  if (h[0] === 0x64 && h[1] === 0xff9b) return h[2] === 1 || ipv4Private(v4From(h[6], h[7]));
  // 6to4 2002::/16 embeds an IPv4 address in hextets 1-2
  if (h[0] === 0x2002) return ipv4Private(v4From(h[1], h[2]));
  // Teredo 2001::/32 and documentation 2001:db8::/32
  if (h[0] === 0x2001 && (h[1] === 0 || h[1] === 0xdb8)) return true;
  const top = h[0];
  return (
    (top & 0xfe00) === 0xfc00 || // ULA fc00::/7
    (top & 0xffc0) === 0xfe80 || // link-local fe80::/10
    (top & 0xffc0) === 0xfec0 || // site-local fec0::/10
    (top & 0xff00) === 0xff00 // multicast ff00::/8
  );
}

export function isPrivateAddress(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 4) return ipv4Private(ip);
  if (kind === 6) return ipv6Private(ip);
  return true;
}

// Resolves the hostname for the socket and refuses private answers, so the address that
// was checked is the one that gets connected to.
const guardedAgent = new Agent({
  connect: {
    lookup(hostname: string, options: { all?: boolean } & Record<string, unknown>, callback: (...args: any[]) => void) {
      dnsLookup(hostname, { ...options, all: true, verbatim: true }, (err, addrs: LookupAddress[]) => {
        if (err) return callback(err);
        if (!addrs.length) return callback(new UnsafeUrlError('This address could not be found.'));
        if (addrs.some((a) => isPrivateAddress(a.address))) return callback(new UnsafeUrlError('Internal URLs are not allowed.'));
        if (options.all) return callback(null, addrs);
        callback(null, addrs[0].address, addrs[0].family);
      });
    },
  } as any,
});

function assertPublicUrl(raw: string | URL): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new UnsafeUrlError('Invalid URL.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new UnsafeUrlError('Only HTTP and HTTPS URLs are allowed.');
  if (url.username || url.password) throw new UnsafeUrlError('URLs with credentials are not allowed.');
  if (url.port && url.port !== '80' && url.port !== '443') throw new UnsafeUrlError('Only standard ports are allowed.');
  const host = url.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '').toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new UnsafeUrlError('Internal URLs are not allowed.');
  }
  // IP literals never reach the DNS lookup above, so check them here.
  if (isIP(host) && isPrivateAddress(host)) throw new UnsafeUrlError('Internal URLs are not allowed.');
  return url;
}

/** Finds an UnsafeUrlError wrapped inside fetch's "fetch failed" error chain. */
function unsafeCause(e: unknown): UnsafeUrlError | null {
  for (let cur: any = e, i = 0; cur && i < 5; cur = cur.cause, i++) {
    if (cur instanceof UnsafeUrlError) return cur;
  }
  return null;
}

export async function safeFetch(
  raw: string,
  init: { headers?: Record<string, string>; timeoutMs?: number; maxBytes?: number } = {},
): Promise<{ res: Response; body: ArrayBuffer; url: URL }> {
  const { headers = {}, timeoutMs = 10_000, maxBytes = 10 * 1024 * 1024 } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let url = assertPublicUrl(raw);
    let res: Response | undefined;
    for (let hop = 0; hop <= 3; hop++) {
      res = await undiciFetch(url, { headers, redirect: 'manual', signal: controller.signal, dispatcher: guardedAgent });
      if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
        await res.body?.cancel().catch(() => {});
        url = assertPublicUrl(new URL(res.headers.get('location')!, url));
        continue;
      }
      break;
    }
    if (!res || (res.status >= 300 && res.status < 400)) throw new UnsafeUrlError('Too many redirects.');
    const declared = Number(res.headers.get('content-length') || 0);
    if (declared > maxBytes) throw new UnsafeUrlError('The file is too large.');
    // Stream with a byte cap so a lying Content-Length can't exhaust memory.
    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          controller.abort();
          throw new UnsafeUrlError('The file is too large.');
        }
        chunks.push(value);
      }
    }
    const body = new Uint8Array(total);
    let off = 0;
    for (const c of chunks) {
      body.set(c, off);
      off += c.byteLength;
    }
    return { res, body: body.buffer, url };
  } catch (e) {
    throw unsafeCause(e) || e;
  } finally {
    clearTimeout(timer);
  }
}
