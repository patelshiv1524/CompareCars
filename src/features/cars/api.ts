import generated from './data/cars.generated.json';
import { applyPrices } from './prices';
import { SAMPLE_CARS } from './sample-cars';
import type { Car } from './types';

/**
 * Data access for cars. Reads the NRCan list made by `npm run import-cars`, adds real Canadian
 * starting prices, and falls back to the 8 sample cars until the import has been run.
 * Later, swap the bodies for calls to your backend (`GET /cars`, `GET /cars/{id}`) without
 * changing any screen.
 */
const data = generated as unknown as { source: string; cars: Car[] };
const imported = data.cars;

export const DATA_SOURCE = imported.length > 0 ? data.source : 'Sample data';

export const ALL_CARS: Car[] = applyPrices(imported.length > 0 ? imported : SAMPLE_CARS).sort((a, b) =>
  carTitle(a).localeCompare(carTitle(b)),
);

const byId = new Map(ALL_CARS.map((car) => [car.id, car]));

export async function searchCars(query: string): Promise<Car[]> {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return ALL_CARS;
  return ALL_CARS.filter((car) => {
    const hay = [car.make, car.model, car.trim, car.bodyType, car.powertrain ?? '', String(car.year)].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

export async function getCar(id: string): Promise<Car | null> {
  return byId.get(id) ?? null;
}

/** First car of a make whose model matches, preferring one with a price. Used for ready-made matchups. */
export function findCar(make: string, model: RegExp): Car | undefined {
  const matches = ALL_CARS.filter((c) => c.make.toLowerCase() === make.toLowerCase() && model.test(c.model));
  return matches.find((c) => c.msrpCad != null) ?? matches[0];
}

export function carTitle(car: Car): string {
  return `${car.year} ${car.make} ${car.model}`;
}

export type Brand = {
  make: string;
  count: number;
  /** Cheapest starting price among this brand's cars, if any are priced. */
  fromCad: number | null;
  /** A car to show as the brand's picture: the cheapest priced one, else the first. */
  sample: Car;
  electricCount: number;
};

/** Every brand we have, A to Z, with a car count and starting price. */
export const BRANDS: Brand[] = [...new Set(ALL_CARS.map((c) => c.make))]
  .sort((a, b) => a.localeCompare(b))
  .map((make) => {
    const cars = ALL_CARS.filter((c) => c.make === make);
    const priced = cars.filter((c) => c.msrpCad != null).sort((a, b) => a.msrpCad! - b.msrpCad!);
    return {
      make,
      count: cars.length,
      fromCad: priced[0]?.msrpCad ?? null,
      sample: priced[0] ?? cars[0],
      electricCount: cars.filter((c) => c.powertrain === 'Electric').length,
    };
  });
