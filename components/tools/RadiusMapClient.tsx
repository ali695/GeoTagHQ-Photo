'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, Polygon, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Check, Copy, Download, LocateFixed, Plus, Search, Trash2 } from 'lucide-react';
import { parseCoordinates } from '@/lib/geo';
import { downloadBlob } from '@/lib/imageIO';
import { circleRing, circleStats, COLORS, decodeCircles, encodeCircles, fmtNum, toGeoJson, toKml, UNIT_LABEL, type Circle, type Unit } from '@/lib/radius';

type Suggestion = { id: string; title: string; subtitle: string; displayName: string; lat: number; lon: number };

const centerIcon = (color: string) =>
  L.divIcon({
    className: '',
    html: `<div style="transform:translate(-50%,-50%);width:18px;height:18px;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 2px 6px rgba(15,23,42,.45);cursor:grab"></div>`,
    iconSize: [0, 0],
  });

const newId = () => Math.random().toString(36).slice(2);
const DEFAULT: Circle = { id: 'c1', lat: 40.758, lng: -73.9855, radius: 5, unit: 'mi', color: COLORS[0], label: 'Times Square, New York' };

function initialCircles(): Circle[] {
  if (typeof window !== 'undefined') {
    const m = window.location.hash.match(/r=([^&]+)/);
    if (m) {
      const list = decodeCircles(decodeURIComponent(m[1]));
      if (list.length) return list;
    }
  }
  return [DEFAULT];
}

function ClickToMove({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onClick(e.latlng.lat, e.latlng.lng) });
  return null;
}

/** Zooms to fit the circles whenever `signal` changes. */
function FitTo({ circles, signal }: { circles: Circle[]; signal: number }) {
  const map = useMap();
  const ref = useRef(circles);
  useEffect(() => {
    ref.current = circles;
  }, [circles]);
  useEffect(() => {
    const pts = ref.current.flatMap((c) => circleRing(c, 32).map(([lng, lat]) => [lat, lng] as [number, number]));
    if (pts.length) map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 16 });
  }, [signal, map]);
  return null;
}

export default function RadiusMapClient() {
  const [circles, setCircles] = useState<Circle[]>(initialCircles);
  const [selected, setSelected] = useState<string>(() => circles[0]?.id);
  const [fit, setFit] = useState(0);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const skip = useRef(false);

  const sel = circles.find((c) => c.id === selected) || circles[0];
  const update = (id: string, patch: Partial<Circle>) => setCircles((p) => p.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  // Keep the address bar shareable.
  useEffect(() => {
    const t = setTimeout(() => window.history.replaceState(null, '', `#r=${encodeURIComponent(encodeCircles(circles))}`), 300);
    return () => clearTimeout(t);
  }, [circles]);

  // Place suggestions (OpenStreetMap / Photon, through our API).
  useEffect(() => {
    const q = query.trim();
    if (skip.current || q.length < 2 || parseCoordinates(q)) {
      skip.current = false;
      const t = setTimeout(() => setSuggestions([]), 0);
      return () => clearTimeout(t);
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q, lang: 'en' });
        if (sel) {
          params.set('lat', sel.lat.toFixed(3));
          params.set('lon', sel.lng.toFixed(3));
        }
        const res = await fetch(`/api/place-suggest?${params}`, { signal: ctrl.signal });
        const data = await res.json();
        setSuggestions(data.results || []);
        setOpen(true);
      } catch {
        /* aborted or offline */
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
    // Only the text should trigger a search; the bias point can be stale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const moveTo = (lat: number, lng: number, label?: string) => {
    if (!sel) return;
    update(sel.id, { lat, lng, label });
    setFit((n) => n + 1);
  };

  const choose = (s: Suggestion) => {
    skip.current = true;
    setQuery(s.displayName);
    setOpen(false);
    moveTo(s.lat, s.lon, s.title || s.displayName);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const coords = parseCoordinates(query.trim());
    if (coords) {
      setOpen(false);
      return moveTo(coords.lat, coords.lng, `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`);
    }
    if (suggestions[0]) choose(suggestions[0]);
  };

  const locate = () => {
    if (!navigator.geolocation) return setMsg('Your browser can’t share its location.');
    setMsg('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setMsg(null);
        moveTo(p.coords.latitude, p.coords.longitude, 'My location');
      },
      () => setMsg('Location permission was denied. Search for a place instead.'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const addCircle = () => {
    const base = sel || DEFAULT;
    const c: Circle = { ...base, id: newId(), radius: base.radius * 2, color: COLORS[circles.length % COLORS.length], label: base.label };
    setCircles((p) => [...p, c].slice(0, 10));
    setSelected(c.id);
    setFit((n) => n + 1);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMsg('Copy the link from your address bar.');
    }
  };

  const polygons = useMemo(() => circles.map((c) => ({ c, ring: circleRing(c).map(([lng, lat]) => [lat, lng] as [number, number]) })), [circles]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-3">
        <form onSubmit={submit} className="relative" role="search">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => suggestions.length && setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            placeholder="Search an address, city, ZIP code or coordinates"
            className="w-full rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-28 text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-400"
            role="combobox"
            aria-expanded={open && suggestions.length > 0}
            aria-controls="radius-suggest-list"
            aria-label="Search a place"
          />
          <button type="button" onClick={locate} className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50">
            <LocateFixed className="h-4 w-4" aria-hidden /> Me
          </button>
          {open && suggestions.length > 0 && (
            <ul id="radius-suggest-list" role="listbox" className="absolute z-[1000] mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              {suggestions.slice(0, 6).map((s) => (
                <li key={s.id} role="option" aria-selected={false}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => choose(s)} className="block w-full px-4 py-2.5 text-left hover:bg-slate-50">
                    <span className="block truncate text-sm font-semibold text-slate-900">{s.title}</span>
                    <span className="block truncate text-xs text-slate-500">{s.subtitle}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </form>
        {msg && <p className="text-sm text-slate-600" role="status">{msg}</p>}
        <div className="h-[560px] overflow-hidden rounded-2xl border border-slate-200">
          <MapContainer center={[sel?.lat ?? 40, sel?.lng ?? -95]} zoom={11} className="h-full w-full" scrollWheelZoom worldCopyJump>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' maxZoom={19} />
            <FitTo circles={circles} signal={fit} />
            <ClickToMove onClick={(lat, lng) => sel && update(sel.id, { lat, lng, label: `${lat.toFixed(5)}, ${lng.toFixed(5)}` })} />
            {polygons.map(({ c, ring }) => (
              <Polygon key={c.id} positions={ring} pathOptions={{ color: c.color, weight: c.id === sel?.id ? 3 : 2, fillOpacity: 0.12 }} eventHandlers={{ click: (e) => { L.DomEvent.stopPropagation(e); setSelected(c.id); } }} />
            ))}
            {circles.map((c) => (
              <Marker
                key={c.id}
                position={[c.lat, c.lng]}
                icon={centerIcon(c.color)}
                draggable
                eventHandlers={{
                  dragend: (e) => {
                    const p = (e.target as L.Marker).getLatLng();
                    update(c.id, { lat: p.lat, lng: p.lng, label: `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}` });
                  },
                  click: () => setSelected(c.id),
                }}
              >
                <Tooltip direction="top" offset={[0, -10]}>{fmtNum(c.radius)} {UNIT_LABEL[c.unit]}{c.label ? ` · ${c.label}` : ''}</Tooltip>
              </Marker>
            ))}
          </MapContainer>
        </div>
        <p className="text-xs text-slate-500">Click the map to move the selected circle, or drag its centre dot.</p>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-24">
        {circles.map((c, i) => {
          const s = circleStats(c);
          const on = c.id === sel?.id;
          return (
            <div key={c.id} className={`rounded-xl border p-3 ${on ? 'border-blue-400 ring-2 ring-blue-100' : 'border-slate-200'}`} onClick={() => setSelected(c.id)}>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: c.color }} />
                <p className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-600">{c.label || `Circle ${i + 1}`}</p>
                {circles.length > 1 && (
                  <button type="button" onClick={(e) => { e.stopPropagation(); setCircles((p) => p.filter((x) => x.id !== c.id)); }} className="rounded p-1 text-slate-400 hover:text-red-600" aria-label="Remove circle"><Trash2 className="h-3.5 w-3.5" /></button>
                )}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={c.radius}
                  onChange={(e) => update(c.id, { radius: Math.max(0, Math.min(10000, Number(e.target.value) || 0)) })}
                  onBlur={() => setFit((n) => n + 1)}
                  className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-400"
                  aria-label="Radius"
                />
                <select value={c.unit} onChange={(e) => { update(c.id, { unit: e.target.value as Unit }); setFit((n) => n + 1); }} className="rounded-lg border border-slate-300 bg-white px-2 text-sm" aria-label="Unit">
                  {(['mi', 'km', 'm', 'ft'] as Unit[]).map((u) => <option key={u} value={u}>{UNIT_LABEL[u]}</option>)}
                </select>
              </div>
              <div className="mt-2 flex gap-1.5">
                {COLORS.map((col) => (
                  <button key={col} type="button" onClick={() => update(c.id, { color: col })} className={`h-5 w-5 rounded-full ${c.color === col ? 'ring-2 ring-slate-900 ring-offset-1' : ''}`} style={{ background: col }} aria-label={`Colour ${col}`} />
                ))}
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                <dt className="text-slate-500">Radius</dt>
                <dd className="text-right font-mono text-slate-800">{fmtNum(s.meters / 1609.344)} mi · {fmtNum(s.meters / 1000)} km</dd>
                <dt className="text-slate-500">Diameter</dt>
                <dd className="text-right font-mono text-slate-800">{fmtNum((2 * s.meters) / 1609.344)} mi · {fmtNum((2 * s.meters) / 1000)} km</dd>
                <dt className="text-slate-500">Area</dt>
                <dd className="text-right font-mono text-slate-800">{fmtNum(s.areaM2 / 2589988.11)} mi² · {fmtNum(s.areaM2 / 1e6)} km²</dd>
                <dt className="text-slate-500">Centre</dt>
                <dd className="text-right font-mono text-slate-800">{c.lat.toFixed(5)}, {c.lng.toFixed(5)}</dd>
              </dl>
            </div>
          );
        })}
        {circles.length < 10 && (
          <button type="button" onClick={addCircle} className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2.5 text-sm font-bold text-slate-600 hover:border-blue-400 hover:text-blue-700">
            <Plus className="h-4 w-4" aria-hidden /> Add another circle
          </button>
        )}
        <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
          <button type="button" onClick={share} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
            {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />} {copied ? 'Copied' : 'Share link'}
          </button>
          <button type="button" onClick={() => downloadBlob(new Blob([toKml(circles)], { type: 'application/vnd.google-earth.kml+xml' }), 'radius-map.kml')} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
            <Download className="h-4 w-4" aria-hidden /> KML
          </button>
          <button type="button" onClick={() => downloadBlob(new Blob([toGeoJson(circles)], { type: 'application/geo+json' }), 'radius-map.geojson')} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
            <Download className="h-4 w-4" aria-hidden /> GeoJSON
          </button>
        </div>
        <p className="text-xs text-slate-500">KML opens in Google Earth and imports into Google My Maps. The link reopens this exact map.</p>
      </aside>
    </div>
  );
}
