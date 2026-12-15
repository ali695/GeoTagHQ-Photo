'use client';

import dynamic from 'next/dynamic';

// Leaflet needs the browser (window), so the map is only rendered on the client.
const RadiusMapClient = dynamic(() => import('./RadiusMapClient'), {
  ssr: false,
  loading: () => <div className="flex h-[560px] w-full animate-pulse items-center justify-center rounded-2xl bg-slate-100 text-slate-500">Loading map…</div>,
});

export default function RadiusMap() {
  return <RadiusMapClient />;
}
