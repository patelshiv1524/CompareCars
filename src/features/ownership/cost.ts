/**
 * Cost to own: energy (fuel or charging) per year plus typical maintenance, and a 5-year total
 * that adds the purchase price with tax. All on the phone, from NRCan fuel data and the user's inputs.
 */
import type { Car } from '@/features/cars/types';
import { PROVINCES, type ProvinceCode } from '@/features/finance/payments';
import type { EnergyPrices } from '@/features/prefs/energy-prices';

/** Typical scheduled maintenance per year (oil, filters, brakes, tires averaged out). Rough Canadian figures. */
const MAINTENANCE: Record<string, number> = { Gas: 1100, Hybrid: 950, 'Plug-in hybrid': 900, Electric: 650 };
/** Freight + PDI + dealer fees, same default as the payment calculator. */
export const DEFAULT_FEES = 2400;
export const KM_OPTIONS = [10000, 15000, 20000, 25000, 30000] as const;
export const YEARS = 5;

export type CostBreakdown = {
  /** Energy cost per year. */
  energyPerYear: number;
  maintenancePerYear: number;
  perYear: number;
  /** Purchase price + fees + sales tax, or null when we have no price. */
  purchase: number | null;
  /** Purchase + 5 years of running costs. Null without a price. */
  fiveYearTotal: number | null;
  /** Cents per km for energy only. */
  centsPerKm: number;
  /** Share of km driven on electricity (plug-in hybrids). */
  electricShare: number;
  /** False when we lack fuel/energy data for this car. */
  hasData: boolean;
};

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

function fuelPrice(car: Car, p: EnergyPrices) {
  const type = String(car.specs.fuelType ?? '');
  if (/diesel/i.test(type)) return p.diesel;
  if (/premium/i.test(type)) return p.premium;
  return p.regular;
}

/**
 * Plug-in hybrids: share of driving done on battery. Assumes you charge every night and drive the
 * same distance every day, capped at 85% because of trips longer than the range.
 */
export function electricShare(car: Car, kmPerYear: number) {
  const range = num(car.specs.evRange) ?? 0;
  if (range <= 0) return 0;
  const daily = kmPerYear / 365;
  return Math.min(0.85, range / daily);
}

export function costToOwn(car: Car, opts: { kmPerYear: number; prices: EnergyPrices; province: ProvinceCode }): CostBreakdown {
  const { kmPerYear, prices } = opts;
  const pt = car.powertrain ?? 'Gas';
  const lPer100 = num(car.specs.fuelCombined);
  const kwhPer100 = num(car.specs.energyUse);

  let energyPerYear = 0;
  let share = 0;
  let hasData = true;
  if (pt === 'Electric') {
    if (kwhPer100 == null) hasData = false;
    // ~10% extra for charging losses, which NRCan figures already include, so use as-is.
    energyPerYear = ((kwhPer100 ?? 0) * kmPerYear) / 100 * prices.electricity;
  } else if (pt === 'Plug-in hybrid' && kwhPer100 != null && lPer100 != null) {
    share = electricShare(car, kmPerYear);
    energyPerYear =
      ((kwhPer100 * kmPerYear * share) / 100) * prices.electricity + ((lPer100 * kmPerYear * (1 - share)) / 100) * fuelPrice(car, prices);
  } else {
    if (lPer100 == null) hasData = false;
    energyPerYear = (((lPer100 ?? 0) * kmPerYear) / 100) * fuelPrice(car, prices);
  }

  const maintenancePerYear = MAINTENANCE[pt] ?? MAINTENANCE.Gas;
  const perYear = energyPerYear + maintenancePerYear;
  const tax = PROVINCES.find((p) => p.code === opts.province)?.tax ?? 0.13;
  const purchase = car.msrpCad != null ? (car.msrpCad + DEFAULT_FEES) * (1 + tax) : null;
  return {
    energyPerYear,
    maintenancePerYear,
    perYear,
    purchase,
    fiveYearTotal: purchase != null ? purchase + perYear * YEARS : null,
    centsPerKm: kmPerYear > 0 ? (energyPerYear / kmPerYear) * 100 : 0,
    electricShare: share,
    hasData,
  };
}
