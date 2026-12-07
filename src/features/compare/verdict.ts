/**
 * Quick verdict for two cars: a few plain-language "winner" badges and an overall pick.
 * Uses the same row-by-row winners as the comparison table, plus cost to own.
 */
import type { Car } from '@/features/cars/types';
import type { ProvinceCode } from '@/features/finance/payments';
import { costToOwn } from '@/features/ownership/cost';
import type { EnergyPrices } from '@/features/prefs/energy-prices';
import type { CompareSection } from './compare';

export type BadgeKey = 'cheaper' | 'cheaperToRun' | 'cheaperOver5' | 'longerRange' | 'moreEfficient' | 'cleaner' | 'morePowerful';
export type Verdict = {
  a: BadgeKey[];
  b: BadgeKey[];
  /** 'a' | 'b' when one car clearly wins, 'tie' otherwise. */
  overall: 'a' | 'b' | 'tie';
  points: { a: number; b: number };
};

const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Returns which side is better, or null when we can't tell or it's within `margin`. */
function better(a: number | null, b: number | null, higherIsBetter: boolean, margin = 0): 'a' | 'b' | null {
  if (a == null || b == null) return null;
  const diff = higherIsBetter ? a - b : b - a;
  if (Math.abs(a - b) <= margin) return null;
  return diff > 0 ? 'a' : 'b';
}

export function buildVerdict(carA: Car, carB: Car, sections: CompareSection[], opts: { kmPerYear: number; prices: EnergyPrices; province: ProvinceCode }): Verdict {
  const ca = costToOwn(carA, opts);
  const cb = costToOwn(carB, opts);
  const v: Verdict = { a: [], b: [], overall: 'tie', points: { a: 0, b: 0 } };
  const award = (side: 'a' | 'b' | null, key: BadgeKey, weight: number) => {
    if (!side) return;
    v[side].push(key);
    v.points[side] += weight;
  };

  award(better(carA.msrpCad, carB.msrpCad, false, 250), 'cheaper', 3);
  if (ca.hasData && cb.hasData) {
    award(better(ca.perYear, cb.perYear, false, 50), 'cheaperToRun', 2);
    award(better(ca.fiveYearTotal, cb.fiveYearTotal, false, 500), 'cheaperOver5', 3);
    award(better(ca.centsPerKm, cb.centsPerKm, false, 0.2), 'moreEfficient', 1);
  }
  award(better(n(carA.specs.evRange) ?? n(carA.specs.totalRange), n(carB.specs.evRange) ?? n(carB.specs.totalRange), true, 10), 'longerRange', 1);
  award(better(n(carA.specs.co2), n(carB.specs.co2), false, 5), 'cleaner', 1);
  award(better(n(carA.specs.horsepower) ?? n(carA.specs.motorKw), n(carB.specs.horsepower) ?? n(carB.specs.motorKw), true, 5), 'morePowerful', 1);

  // Spec rows add up to a few more points so cars with richer data still differ.
  const rows = sections.flatMap((s) => s.rows);
  v.points.a += rows.filter((r) => r.winner === 'a').length * 0.5;
  v.points.b += rows.filter((r) => r.winner === 'b').length * 0.5;
  v.overall = Math.abs(v.points.a - v.points.b) < 1 ? 'tie' : v.points.a > v.points.b ? 'a' : 'b';
  return v;
}
