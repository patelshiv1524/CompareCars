/** Lines up three (or more) cars spec by spec and marks the best value in each row. */
import { SPEC_DEFINITIONS } from '@/features/cars/spec-definitions';
import type { Car, SpecCategory, SpecDefinition, SpecValue } from '@/features/cars/types';
import { specValue } from './compare';

export type MultiRow = { def: SpecDefinition; values: SpecValue[]; /** Indexes of the best car(s); empty when no winner. */ best: number[] };
export type MultiSection = { category: SpecCategory; rows: MultiRow[] };

const missing = (v: SpecValue) => v === null || v === undefined || v === '';

export function bestIndexes(def: SpecDefinition, values: SpecValue[]): number[] {
  if (def.higherIsBetter === null) return [];
  const present = values.map((v, i) => ({ v, i })).filter((x) => !missing(x.v));
  if (present.length < 2) return [];
  if (def.type === 'boolean') {
    const yes = present.filter((x) => x.v === true).map((x) => x.i);
    return yes.length && yes.length < present.length ? yes : [];
  }
  const nums = present.filter((x) => typeof x.v === 'number') as { v: number; i: number }[];
  if (nums.length < 2) return [];
  const target = def.higherIsBetter ? Math.max(...nums.map((x) => x.v)) : Math.min(...nums.map((x) => x.v));
  const winners = nums.filter((x) => x.v === target).map((x) => x.i);
  return winners.length === nums.length ? [] : winners; // everyone tied: no winner
}

export function buildMultiComparison(cars: Car[]): MultiSection[] {
  const sections: MultiSection[] = [];
  for (const def of SPEC_DEFINITIONS) {
    const values = cars.map((c) => specValue(c, def.key));
    if (values.every(missing)) continue;
    const row: MultiRow = { def, values, best: bestIndexes(def, values) };
    let section = sections.find((s) => s.category === def.category);
    if (!section) {
      section = { category: def.category, rows: [] };
      sections.push(section);
    }
    section.rows.push(row);
  }
  return sections;
}

/** Rows won per car (ties count for each winner). */
export const winsPerCar = (sections: MultiSection[], count: number) => {
  const wins = Array.from({ length: count }, () => 0);
  for (const r of sections.flatMap((s) => s.rows)) for (const i of r.best) wins[i]++;
  return wins;
};
