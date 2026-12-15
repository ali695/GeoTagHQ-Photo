// Simple per-IP fixed-window rate limiter for the AI endpoints.
// It lives in memory, so on serverless hosting each instance keeps its own count:
// good enough to stop casual abuse, not a hard global cap. For a strict limit use
// a shared store such as Upstash Redis or Vercel KV.

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

// How many proxies in front of the app append to X-Forwarded-For. Each proxy adds the
// address it received the request from to the END of the list, so the trustworthy client
// address is counted from the right. The leftmost entries are whatever the visitor sent
// and can be faked to dodge the limit. Default 1 (one load balancer, e.g. Cloud Run).
// Set TRUSTED_PROXY_HOPS=2 if another proxy such as a CDN sits in front of it.
const TRUSTED_HOPS = Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS) || 1);

export function clientIp(req: Request): string {
  const h = req.headers;
  // On Vercel these are set by the platform and can't be supplied by visitors.
  // Anywhere else a visitor could send them, so they are ignored.
  const platform = process.env.VERCEL ? h.get('x-vercel-forwarded-for') || h.get('x-real-ip') : null;
  if (platform) return platform.split(',')[0].trim();
  const chain = (h.get('x-forwarded-for') || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (chain.length) return chain[Math.max(0, chain.length - TRUSTED_HOPS)];
  return h.get('x-real-ip') || 'unknown';
}

/** Returns a 429 response when the caller is over the limit, or null to continue. */
export function guard(req: Request, name: string, limit: number, windowMs: number): Response | null {
  const r = rateLimit(`${name}:${clientIp(req)}`, limit, windowMs);
  if (r.ok) return null;
  return new Response(JSON.stringify({ success: false, error: 'Too many requests. Please wait a moment and try again.' }), {
    status: 429,
    headers: { 'Content-Type': 'application/json', 'Retry-After': String(r.retryAfter) },
  });
}

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number; remaining: number } {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.resetAt < now) buckets.delete(k);
  }
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0, remaining: limit - 1 };
  }
  if (b.count >= limit) return { ok: false, retryAfter: Math.ceil((b.resetAt - now) / 1000), remaining: 0 };
  b.count += 1;
  return { ok: true, retryAfter: 0, remaining: limit - b.count };
}
