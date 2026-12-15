import { guard } from '@/lib/rateLimit';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { nominatim, NominatimBusyError } from '@/lib/nominatim';

const schema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
});

export async function GET(request: Request) {
  const limited = guard(request, 'reverse', 60, 60 * 1000);
  if (limited) return limited;
  try {
    const { searchParams } = new URL(request.url);
    const latStr = searchParams.get('lat');
    const lonStr = searchParams.get('lon');
    // Optional address language (e.g. "en"); without it OSM uses local-script names.
    const lang = (searchParams.get('lang') || '').replace(/[^a-z-]/gi, '').slice(0, 5);

    const validationResult = schema.safeParse({ lat: latStr, lon: lonStr });

    if (!validationResult.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid coordinates' },
        { status: 400 }
      );
    }

    const { lat, lon } = validationResult.data;

    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1&extratags=1&namedetails=1&zoom=18${lang ? `&accept-language=${lang}` : ''}`;

    // Throttled to Nominatim's 1 request/second policy and cached (see lib/nominatim.ts).
    let upstream;
    try {
      upstream = await nominatim(url);
    } catch (e) {
      if (e instanceof NominatimBusyError) {
        return NextResponse.json({ success: false, error: e.message }, { status: 429, headers: { 'Retry-After': '2' } });
      }
      throw e;
    }
    const response = { ok: upstream.status === 200, status: upstream.status };

    if (!response.ok) {
        if (response.status === 429) {
            return NextResponse.json(
                 { success: false, error: 'Location search is temporarily unavailable. Try manual coordinates.' },
                 { status: 429 }
            );
        }
      return NextResponse.json(
           { success: false, error: 'Location search is temporarily unavailable.' },
           { status: response.status }
      );
    }

    const data: any = upstream.data;

    if (data.error) {
      return NextResponse.json(
        { success: false, error: 'No location found for these coordinates' },
        { status: 404 }
      );
    }

    const a = data.address || {};
    const houseNumber = a.house_number || a.street_number || a.building;
    const street = a.road || a.pedestrian || a.street || a.path || a.footway || a.cycleway;
    const district = a.suburb || a.city_district || a.quarter || a.borough || a.neighborhood;
    const city = a.city || a.town || a.village || a.county;
    const state = a.state;
    const country = a.country;
    const countryCode = a.country_code ? a.country_code.toUpperCase() : undefined;
    const postcode = a.postcode;
    const name = data.name;

    const displayParts = [];
    if (name && name !== street && name !== city && name !== country) displayParts.push(name);
    
    const st = houseNumber ? `${street} ${houseNumber}` : street;
    if (st) displayParts.push(st);
    
    if (district && district !== city) displayParts.push(district);
    if (city) displayParts.push(city);
    if (state && state !== city) displayParts.push(state);
    if (country) displayParts.push(country);

    let displayName = displayParts.filter(Boolean).join(', ');
    if (!displayName) {
        displayName = data.display_name || 'Custom coordinates selected';
    }

    const result = {
      id: data.place_id?.toString() || Math.random().toString(),
      displayName,
      street,
      houseNumber,
      district,
      city,
      state,
      country,
      countryCode,
      postcode,
      lat: parseFloat(data.lat),
      lon: parseFloat(data.lon),
      provider: 'nominatim',
    };

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to reverse geocode location. Check network connection.' },
      { status: 500 }
    );
  }
}
