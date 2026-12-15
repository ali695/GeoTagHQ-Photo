// Server-only access to the public Nominatim API (search and reverse geocoding).
//
// Nominatim's usage policy allows at most 1 request per second for the whole
// application and asks clients to cache results. Per-visitor rate limits don't
// guarantee that, so every call goes through here:
// - identical requests are answered from an in-memory cache for 24 hours
// - concurrent identical requests share one upstream call
// - upstream calls are spaced at least 1.1 s apart; when too many are waiting,
//   new ones get a 429 instead of piling up
// Like the rate limiter, this lives in memory, so it applies per server instance.
import { SITE_URL } from './site';

type Result = { status: number; data: unknown };

const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 2000;
const GAP_MS = 1100;
const MAX_WAITING = 20;

const cache = new Map<string, { at: number; value: Result }>();
const inflight = new Map<string, Promise<Result>>();
let nextSlot = 0;
let waiting = 0;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class NominatimBusyError extends Error {}

async function callUpstream(url: string): Promise<Result> {
  if (waiting >= MAX_WAITING) throw new NominatimBusyError('Location search is busy. Please try again in a moment.');
  waiting++;
  try {
    const now = Date.now();
    const slot = Math.max(now, nextSlot);
    nextSlot = slot + GAP_MS;
    if (slot > now) await sleep(slot - now);
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': `PinPixl/1.0 (+${SITE_URL})` },
      signal: AbortSignal.timeout(10_000),
    });
    const data = res.ok ? await res.json() : null;
    return { status: res.status, data };
  } finally {
    waiting--;
  }
}

export async function nominatim(url: string): Promise<Result> {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;

  let p = inflight.get(url);
  if (!p) {
    p = callUpstream(url).finally(() => inflight.delete(url));
    inflight.set(url, p);
  }
  const value = await p;
  if (value.status === 200) {
    if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value as string); // oldest first
    cache.set(url, { at: Date.now(), value });
  }
  return value;
}
