/**
 * DC fast chargers from Open Charge Map (free, community-run, worldwide incl. Canada).
 *   GET https://api.openchargemap.io/v3/poi/?key=KEY&latitude=..&longitude=..&distance=25&distanceunit=KM&levelid=3&maxresults=3
 * It needs a free API key: sign up at https://openchargemap.org, then put
 *   EXPO_PUBLIC_OPENCHARGEMAP_KEY=your-key
 * in .env.local. This key is meant to be used from apps, so it's fine that it ships in the app.
 * Without a key the card still works and offers a Google Maps search instead.
 */
import { CITY_COORDS } from './road-trip';

export const OCM_KEY = process.env.EXPO_PUBLIC_OPENCHARGEMAP_KEY ?? '';
const SEARCH_KM = 30;
const TIMEOUT_MS = 12000;

export type Charger = {
  id: number;
  name: string;
  town?: string;
  operator?: string;
  maxKw?: number;
  ports?: number;
  distanceKm?: number;
  lat: number;
  lng: number;
};

export type StopChargers = { stopKm: number; chargers: Charger[] };

type OcmPoi = {
  ID: number;
  AddressInfo: { Title: string; Town?: string; Latitude: number; Longitude: number; Distance?: number };
  OperatorInfo?: { Title?: string } | null;
  Connections?: { PowerKW?: number | null; Quantity?: number | null }[];
  NumberOfPoints?: number | null;
};

/** Point a fraction of the way along the straight line between two cities. Roads bend, so it's approximate. */
export function pointAlong(from: string, to: string, fraction: number) {
  const a = CITY_COORDS[from];
  const b = CITY_COORDS[to];
  if (!a || !b) return null;
  const f = Math.min(1, Math.max(0, fraction));
  return { lat: a.lat + (b.lat - a.lat) * f, lng: a.lng + (b.lng - a.lng) * f };
}

export function toCharger(p: OcmPoi): Charger {
  const kws = (p.Connections ?? []).map((c) => c.PowerKW ?? 0).filter((k) => k > 0);
  const ports = p.NumberOfPoints ?? (p.Connections ?? []).reduce((s, c) => s + (c.Quantity ?? 1), 0);
  return {
    id: p.ID,
    name: p.AddressInfo.Title,
    town: p.AddressInfo.Town,
    operator: p.OperatorInfo?.Title && !/unknown/i.test(p.OperatorInfo.Title) ? p.OperatorInfo.Title : undefined,
    maxKw: kws.length ? Math.max(...kws) : undefined,
    ports: ports || undefined,
    distanceKm: p.AddressInfo.Distance,
    lat: p.AddressInfo.Latitude,
    lng: p.AddressInfo.Longitude,
  };
}

async function chargersNear(lat: number, lng: number, signal: AbortSignal): Promise<Charger[]> {
  const q = new URLSearchParams({
    output: 'json',
    key: OCM_KEY,
    latitude: lat.toFixed(4),
    longitude: lng.toFixed(4),
    distance: String(SEARCH_KM),
    distanceunit: 'KM',
    levelid: '3', // DC fast charging
    maxresults: '3',
    compact: 'false',
    verbose: 'false',
  });
  const res = await fetch(`https://api.openchargemap.io/v3/poi/?${q}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = (await res.json()) as OcmPoi[];
  return body.map(toCharger).sort((a, b) => (b.maxKw ?? 0) - (a.maxKw ?? 0));
}

/** Fast chargers near each planned stop (or near the destination when no stop is needed). */
export async function chargersForTrip(from: string, to: string, tripKm: number, stopKm: number[]): Promise<StopChargers[]> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const points = stopKm.length ? stopKm : [tripKm];
    return await Promise.all(
      points.map(async (km) => {
        const p = pointAlong(from, to, km / tripKm);
        return { stopKm: km, chargers: p ? await chargersNear(p.lat, p.lng, ctrl.signal) : [] };
      }),
    );
  } finally {
    clearTimeout(timer);
  }
}

/** Free fallback with no key: a Google Maps search for fast chargers around a point. */
export const chargerSearchUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`EV fast charger near ${lat.toFixed(4)},${lng.toFixed(4)}`)}`;
export const mapsUrl = (c: Charger) => `https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`;
