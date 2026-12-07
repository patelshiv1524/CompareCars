/**
 * Free dealer search with OpenStreetMap's Overpass API. No key, no account, no bill.
 *
 *   POST https://overpass-api.de/api/interpreter   body: data=<Overpass QL>
 *
 * We ask for car shops (shop=car) within 50 km whose brand or name mentions the make,
 * then keep the ones that really sell it and sort them by distance.
 * The public servers are shared and sometimes busy (HTTP 429/504), so we try a second one,
 * then fall back to Photon (photon.komoot.io), another free OpenStreetMap search.
 * Map data © OpenStreetMap contributors (ODbL): the card shows this credit.
 */
import type { Dealer, DealerOrigin, DealerResult } from './types';

const SERVERS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const RADIUS_M = 50_000;
const SERVER_TIMEOUT_MS = 9000;

/** Dealers are named after the brands they sell, sometimes several: "Smith Chrysler Dodge Jeep Ram". */
const BRAND_WORDS: Record<string, string[]> = {
  'Mercedes-Benz': ['mercedes'],
  Chevrolet: ['chevrolet', 'chev', 'chevy', 'gm'],
  GMC: ['gmc', 'buick gmc', 'gm'],
  Buick: ['buick', 'gm'],
  Cadillac: ['cadillac'],
  Ram: ['ram', 'chrysler', 'dodge', 'jeep'],
  Jeep: ['jeep', 'chrysler'],
  Dodge: ['dodge', 'chrysler'],
  Chrysler: ['chrysler'],
  'Land Rover': ['land rover', 'jaguar'],
  Jaguar: ['jaguar', 'land rover'],
  FIAT: ['fiat', 'alfa'],
  'Alfa Romeo': ['alfa romeo', 'alfa'],
  Volkswagen: ['volkswagen', 'vw'],
  MINI: ['mini'],
};
const wordsFor = (make: string) => BRAND_WORDS[make] ?? [make.toLowerCase()];
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const sellsMake = (text: string, make: string) => wordsFor(make).some((w) => new RegExp(`\\b${escapeRe(w)}\\b`, 'i').test(text));

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Free Google Maps link (no key needed). Opens the listing, where people read reviews. */
export const mapsSearchUrl = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

type OsmElement = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

export function buildQuery(make: string, o: { lat: number; lng: number }) {
  // Overpass uses POSIX regex (no \b), so match loosely here and strictly in sellsMake().
  const re = wordsFor(make).map((w) => w.replace(/[^a-z0-9 -]/gi, '')).join('|');
  const around = `around:${RADIUS_M},${o.lat.toFixed(4)},${o.lng.toFixed(4)}`;
  return `[out:json][timeout:8];(nwr["shop"="car"]["brand"~"${re}",i](${around});nwr["shop"="car"]["name"~"${re}",i](${around}););out center tags 200;`;
}

function address(t: Record<string, string>) {
  const street = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ');
  const city = t['addr:city'];
  const prov = t['addr:province'] ?? t['addr:state'];
  const parts = [street, [city, prov].filter(Boolean).join(', '), t['addr:postcode']].filter(Boolean);
  return street || city ? parts.join(', ') : undefined;
}

export function toDealers(elements: OsmElement[], make: string, origin: DealerOrigin): Dealer[] {
  const seen = new Set<string>();
  const out: Dealer[] = [];
  for (const el of elements) {
    const t = el.tags ?? {};
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    const name = t.name ?? t.brand;
    if (lat == null || lng == null || !name) continue;
    if (!sellsMake(`${t.brand ?? ''} ${name}`, make)) continue;
    if (t['second_hand'] === 'only') continue; // used-car lots are not dealers for a new car
    const key = name.toLowerCase().replace(/\W+/g, '');
    if (seen.has(key)) continue; // same dealer mapped as a point and a building
    seen.add(key);
    const addr = address(t);
    out.push({
      id: `${el.type}/${el.id}`,
      name,
      address: addr,
      phone: t.phone ?? t['contact:phone'],
      website: t.website ?? t['contact:website'],
      lat,
      lng,
      distanceKm: distanceKm(origin, { lat, lng }),
      mapsUrl: mapsSearchUrl(addr ? `${name}, ${addr}` : `${name} ${lat.toFixed(5)},${lng.toFixed(5)}`),
    });
  }
  return out.sort((a, b) => a.distanceKm - b.distanceKm);
}

type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: { osm_type?: string; osm_id?: number; name?: string; housenumber?: string; street?: string; city?: string; state?: string; postcode?: string };
};

/**
 * Backup source: Photon (photon.komoot.io), a free OpenStreetMap search that answers in about a second.
 * It has names and addresses but no phone numbers, so we only use it when Overpass is busy.
 */
async function photonDealers(make: string, origin: DealerOrigin, signal: AbortSignal): Promise<Dealer[] | null> {
  const queries = [...new Set(wordsFor(make).filter((w) => w.length > 2).slice(0, 2))];
  const all: OsmElement[] = [];
  for (const q of queries) {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&osm_tag=shop:car&lat=${origin.lat.toFixed(4)}&lon=${origin.lng.toFixed(4)}&limit=25&lang=en`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const json = (await res.json()) as { features?: PhotonFeature[] };
    for (const f of json.features ?? []) {
      const p = f.properties;
      all.push({
        type: p.osm_type ?? 'N',
        id: p.osm_id ?? 0,
        lat: f.geometry.coordinates[1],
        lon: f.geometry.coordinates[0],
        tags: { name: p.name ?? '', 'addr:housenumber': p.housenumber ?? '', 'addr:street': p.street ?? '', 'addr:city': p.city ?? '', 'addr:province': p.state ?? '', 'addr:postcode': p.postcode ?? '' },
      });
    }
  }
  return toDealers(all, make, origin).filter((d) => d.distanceKm <= RADIUS_M / 1000);
}

/** One Overpass server, with its own short time limit so a stuck server doesn't hold up the next one. */
async function overpassDealers(url: string, body: string, make: string, origin: DealerOrigin, signal: AbortSignal): Promise<Dealer[] | 'busy'> {
  const ctrl = new AbortController();
  const stop = () => ctrl.abort();
  signal.addEventListener('abort', stop);
  const timer = setTimeout(stop, SERVER_TIMEOUT_MS);
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body, signal: ctrl.signal });
    if (!res.ok) return 'busy'; // 429 too many requests, 504 overloaded, etc.
    const json = (await res.json()) as { elements?: OsmElement[]; remark?: string };
    // The server gave up part-way: an empty list here does NOT mean "no dealers".
    if (json.remark && /error|timed out/i.test(json.remark)) return 'busy';
    return toDealers(json.elements ?? [], make, origin);
  } catch (e) {
    if (signal.aborted) throw e; // the whole search was cancelled or ran out of time
    return 'busy';
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
}

const result = (dealers: Dealer[], origin: DealerOrigin): DealerResult =>
  dealers.length === 0 ? { status: 'none', origin } : { status: 'ok', origin, dealer: dealers[0], others: dealers.slice(1, 4) };

/**
 * Never throws: every failure becomes a result the card can show.
 * Order: Overpass (has phone numbers) on two servers, then Photon (fast, address only).
 */
export async function findDealers(make: string, origin: DealerOrigin, signal: AbortSignal): Promise<DealerResult> {
  const body = new URLSearchParams({ data: buildQuery(make, origin) }).toString();
  try {
    for (const url of SERVERS) {
      const dealers = await overpassDealers(url, body, make, origin, signal);
      if (dealers !== 'busy') return result(dealers, origin);
    }
    const backup = await photonDealers(make, origin, signal).catch((e) => {
      if (signal.aborted) throw e;
      return null;
    });
    if (backup) return result(backup, origin);
    return { status: 'error', error: 'busy', message: 'dealer.err.busy' };
  } catch {
    return { status: 'error', error: 'network', message: 'dealer.err.timeout' };
  }
}
