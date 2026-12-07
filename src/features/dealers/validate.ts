import { ALL_CARS } from '@/features/cars/api';
import type { Car } from '@/features/cars/types';

/** Makes the app knows about. A lookup for anything else is never started. */
export const KNOWN_MAKES = new Set(ALL_CARS.map((c) => c.make));

/** Canadian postal code, with or without the space: "M5V 2T6" or "m5v2t6". */
const POSTAL_RE = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] ?\d[ABCEGHJ-NPRSTV-Z]\d$/i;

export const normalizePostal = (s: string) => {
  const t = s.trim().toUpperCase().replace(/\s+/g, '');
  return t.length === 6 ? `${t.slice(0, 3)} ${t.slice(3)}` : t;
};
export const isPostalCode = (s: string) => POSTAL_RE.test(s.trim());

/**
 * Step 1 of the feature: is this a car we can look a dealer up for?
 * It must be a real car from our list (not a half-typed search), with a known make.
 */
export function isLookupReady(car: Car | null | undefined): car is Car {
  return Boolean(car && car.id && KNOWN_MAKES.has(car.make) && ALL_CARS.some((c) => c.id === car.id));
}
