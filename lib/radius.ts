// Geometry and sharing helpers for the radius map. Distances use a spherical Earth
// (mean radius 6,371,008.8 m), accurate to well under 0.5% for any radius on the map.

export type Unit = 'mi' | 'km' | 'm' | 'ft';
export type Circle = { id: string; lat: number; lng: number; radius: number; unit: Unit; color: string; label?: string };

export const EARTH_R = 6371008.8;
export const UNIT_M: Record<Unit, number> = { mi: 1609.344, km: 1000, m: 1, ft: 0.3048 };
export const UNIT_LABEL: Record<Unit, string> = { mi: 'miles', km: 'km', m: 'meters', ft: 'feet' };
export const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2'];

export const toMeters = (c: Pick<Circle, 'radius' | 'unit'>) => c.radius * UNIT_M[c.unit];

/** Point at a distance (m) and bearing (deg) from a start point (great-circle). */
export function destination(lat: number, lng: number, meters: number, bearingDeg: number) {
  const d = meters / EARTH_R;
  const b = (bearingDeg * Math.PI) / 180;
  const p1 = (lat * Math.PI) / 180;
  const l1 = (lng * Math.PI) / 180;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return { lat: (p2 * 180) / Math.PI, lng: ((((l2 * 180) / Math.PI + 540) % 360) - 180) };
}

/** Great-circle distance in meters. */
export function distance(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Polygon ring approximating the circle on the globe (closed: first point repeated). */
export function circleRing(c: Circle, steps = 128): [number, number][] {
  const m = toMeters(c);
  const ring: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const p = destination(c.lat, c.lng, m, (i * 360) / steps);
    ring.push([+p.lng.toFixed(6), +p.lat.toFixed(6)]);
  }
  return ring;
}

/** Area and circumference of a spherical cap (exact on the sphere, not a flat πr²). */
export function circleStats(c: Circle) {
  const m = toMeters(c);
  const a = m / EARTH_R;
  const area = 2 * Math.PI * EARTH_R ** 2 * (1 - Math.cos(a));
  const circumference = 2 * Math.PI * EARTH_R * Math.sin(a);
  return { meters: m, areaM2: area, circumferenceM: circumference };
}

export function fmtNum(n: number, digits = 2) {
  return n.toLocaleString('en-US', { maximumFractionDigits: n >= 100 ? 0 : digits });
}

export function toGeoJson(circles: Circle[]) {
  return JSON.stringify(
    {
      type: 'FeatureCollection',
      features: circles.flatMap((c) => [
        {
          type: 'Feature',
          properties: { name: c.label || `${c.radius} ${UNIT_LABEL[c.unit]} radius`, radius: c.radius, unit: c.unit, radius_m: Math.round(toMeters(c)), stroke: c.color, fill: c.color, 'fill-opacity': 0.15 },
          geometry: { type: 'Polygon', coordinates: [circleRing(c)] },
        },
        {
          type: 'Feature',
          properties: { name: c.label || 'Centre' },
          geometry: { type: 'Point', coordinates: [+c.lng.toFixed(6), +c.lat.toFixed(6)] },
        },
      ]),
    },
    null,
    2,
  );
}

const xml = (s: string) => s.replace(/[<>&'"]/g, (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[ch]!);

/** KML for Google Earth and Google My Maps (colours are aabbggrr). */
export function toKml(circles: Circle[]) {
  const kmlColor = (hex: string, alpha: string) => {
    const h = hex.replace('#', '');
    return `${alpha}${h.slice(4, 6)}${h.slice(2, 4)}${h.slice(0, 2)}`;
  };
  const marks = circles
    .map((c) => {
      const name = xml(c.label || `${c.radius} ${UNIT_LABEL[c.unit]} radius`);
      const coords = circleRing(c).map(([x, y]) => `${x},${y},0`).join(' ');
      return `  <Placemark><name>${name}</name><Style><LineStyle><color>${kmlColor(c.color, 'ff')}</color><width>2</width></LineStyle><PolyStyle><color>${kmlColor(c.color, '33')}</color></PolyStyle></Style><Polygon><outerBoundaryIs><LinearRing><coordinates>${coords}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>
  <Placemark><name>${name} (centre)</name><Point><coordinates>${c.lng.toFixed(6)},${c.lat.toFixed(6)},0</coordinates></Point></Placemark>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Radius map</name>\n${marks}\n</Document></kml>\n`;
}

/** Compact, shareable form: lat,lng,radius,unit,colour-index per circle, joined by "|". */
export function encodeCircles(circles: Circle[]) {
  return circles.map((c) => [c.lat.toFixed(5), c.lng.toFixed(5), +c.radius.toFixed(3), c.unit, Math.max(0, COLORS.indexOf(c.color))].join(',')).join('|');
}

export function decodeCircles(s: string): Circle[] {
  const out: Circle[] = [];
  for (const part of s.split('|').slice(0, 10)) {
    const [lat, lng, r, unit, ci] = part.split(',');
    const c = { lat: Number(lat), lng: Number(lng), radius: Number(r), unit: unit as Unit };
    if (!Number.isFinite(c.lat) || !Number.isFinite(c.lng) || Math.abs(c.lat) > 90 || Math.abs(c.lng) > 180) continue;
    if (!(c.radius > 0) || !(c.unit in UNIT_M)) continue;
    out.push({ ...c, id: Math.random().toString(36).slice(2), color: COLORS[Number(ci)] || COLORS[0] });
  }
  return out;
}
