/**
 * Free US government (NHTSA) services. No key, no account.
 *   Crash-test ratings:  GET https://api.nhtsa.gov/SafetyRatings/modelyear/{y}/make/{make}
 *                        GET https://api.nhtsa.gov/SafetyRatings/modelyear/{y}/make/{make}/model/{model}
 *                        GET https://api.nhtsa.gov/SafetyRatings/VehicleId/{id}
 *   VIN decoder:         GET https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/{vin}?format=json
 * Most cars sold in Canada are the same models NHTSA tests; the app says the ratings are US tests.
 */
import type { Car } from '@/features/cars/types';
import { bestModel } from './match-model';

const BASE = 'https://api.nhtsa.gov/SafetyRatings';
const TIMEOUT_MS = 12000;

async function getJson<T>(url: string): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export type SafetyRating = {
  description: string;
  year: number;
  overall: number | null;
  front: number | null;
  side: number | null;
  rollover: number | null;
  /** Standard / Optional / Not available, for the three driver aids NHTSA lists. */
  forwardCollisionWarning?: string;
  laneDepartureWarning?: string;
  url: string;
};

const stars = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 1 && n <= 5 ? n : null;
};

const driveWords = (car: Car) => {
  const d = String(car.specs.drivetrain ?? '');
  return /AWD|4WD/i.test(d) || /AWD|4X4|4WD|QUATTRO|XDRIVE|4MATIC/i.test(car.model) ? ['AWD', '4WD'] : ['FWD', 'RWD', '2WD'];
};

/** null = no rating found. Throws on network trouble so the card can say so. */
export async function fetchSafetyRating(car: Car): Promise<SafetyRating | null> {
  const make = encodeURIComponent(car.make.toLowerCase());
  for (const year of [car.year, car.year - 1]) {
    const models = await getJson<{ Results: { Model: string }[] }>(`${BASE}/modelyear/${year}/make/${make}`);
    const model = bestModel(car, models.Results.map((r) => r.Model));
    if (!model) continue;
    const variants = await getJson<{ Results: { VehicleDescription: string; VehicleId: number }[] }>(
      `${BASE}/modelyear/${year}/make/${make}/model/${encodeURIComponent(model)}`,
    );
    if (!variants.Results.length) continue;
    const want = driveWords(car);
    const pick = variants.Results.find((v) => want.some((w) => v.VehicleDescription.toUpperCase().includes(w))) ?? variants.Results[0];
    const detail = await getJson<{ Results: Record<string, unknown>[] }>(`${BASE}/VehicleId/${pick.VehicleId}`);
    const r = detail.Results[0];
    if (!r) continue;
    const rating: SafetyRating = {
      description: String(r.VehicleDescription ?? pick.VehicleDescription),
      year,
      overall: stars(r.OverallRating),
      front: stars(r.OverallFrontCrashRating),
      side: stars(r.OverallSideCrashRating),
      rollover: stars(r.RolloverRating),
      forwardCollisionWarning: r.NHTSAForwardCollisionWarning as string | undefined,
      laneDepartureWarning: r.NHTSALaneDepartureWarning as string | undefined,
      url: `https://www.nhtsa.gov/vehicle/${year}/${encodeURIComponent(car.make.toUpperCase())}/${encodeURIComponent(model)}`,
    };
    if (rating.overall == null && rating.front == null && rating.side == null) continue; // listed but not tested yet
    return rating;
  }
  return null;
}

export type VinInfo = {
  vin: string;
  make: string;
  model: string;
  year: number | null;
  trim?: string;
  body?: string;
  drive?: string;
  fuel?: string;
  electrification?: string;
  plantCountry?: string;
  /** NHTSA error text when the VIN looks wrong (bad check digit, etc.). */
  warning?: string;
};

/** VINs are 17 characters and never use I, O or Q. */
export const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;
export const cleanVin = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

export async function decodeVin(vin: string): Promise<VinInfo | null> {
  const body = await getJson<{ Results: Record<string, string>[] }>(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${vin}?format=json`);
  const r = body.Results?.[0];
  if (!r || !r.Make) return null;
  const year = Number(r.ModelYear);
  const errorCode = String(r.ErrorCode ?? '0');
  return {
    vin,
    make: r.Make,
    model: r.Model,
    year: Number.isFinite(year) && year > 1980 ? year : null,
    trim: r.Trim || r.Series || undefined,
    body: r.BodyClass || undefined,
    drive: r.DriveType || undefined,
    fuel: r.FuelTypePrimary || undefined,
    electrification: r.ElectrificationLevel || undefined,
    plantCountry: r.PlantCountry || undefined,
    warning: errorCode !== '0' && r.ErrorText ? r.ErrorText : undefined,
  };
}
