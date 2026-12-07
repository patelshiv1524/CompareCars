import { SPEC_DEFINITIONS } from '@/features/cars/spec-definitions';
import type { Car, SpecCategory, SpecDefinition, SpecValue } from '@/features/cars/types';
import { translateValue } from '@/i18n/values';

export type Winner = 'a' | 'b' | 'tie' | 'none';

export type CompareRow = {
  def: SpecDefinition;
  a: SpecValue;
  b: SpecValue;
  winner: Winner;
  /** True when both values exist and differ. */
  differs: boolean;
};

export type CompareSection = { category: SpecCategory; rows: CompareRow[] };

export function specValue(car: Car, key: string): SpecValue {
  if (key === 'msrpCad') return car.msrpCad;
  if (key === 'bodyType') return car.bodyType;
  return car.specs[key] ?? null;
}

const isMissing = (v: SpecValue) => v === null || v === undefined || v === '';

/** Decides which car wins a row. A missing value never wins or loses. */
export function pickWinner(def: SpecDefinition, a: SpecValue, b: SpecValue): Winner {
  if (isMissing(a) || isMissing(b) || def.higherIsBetter === null) return 'none';
  if (a === b) return 'tie';
  if (def.type === 'boolean') return a === true ? 'a' : 'b';
  if (typeof a === 'number' && typeof b === 'number') {
    const aBetter = def.higherIsBetter ? a > b : a < b;
    return aBetter ? 'a' : 'b';
  }
  return 'none';
}

/**
 * Lines up two cars spec by spec. A row is kept if either car has a value;
 * rows where both are missing are dropped.
 */
export function buildComparison(carA: Car, carB: Car, differencesOnly = false): CompareSection[] {
  const sections: CompareSection[] = [];
  for (const def of SPEC_DEFINITIONS) {
    const a = specValue(carA, def.key);
    const b = specValue(carB, def.key);
    if (isMissing(a) && isMissing(b)) continue;
    const differs = !isMissing(a) && !isMissing(b) && a !== b;
    const oneMissing = isMissing(a) !== isMissing(b);
    if (differencesOnly && !differs && !oneMissing) continue;

    const row: CompareRow = { def, a, b, winner: pickWinner(def, a, b), differs };
    let section = sections.find((s) => s.category === def.category);
    if (!section) {
      section = { category: def.category, rows: [] };
      sections.push(section);
    }
    section.rows.push(row);
  }
  return sections;
}

export function formatSpec(def: SpecDefinition, value: SpecValue, lang: 'en' | 'fr' = 'en'): string {
  if (isMissing(value)) return lang === 'fr' ? 'Non disponible' : 'Not available';
  if (typeof value === 'boolean') return value ? (lang === 'fr' ? 'Oui' : 'Yes') : lang === 'fr' ? 'Non' : 'No';
  if (typeof value === 'number') {
    if (def.unit === 'CAD') {
      return new Intl.NumberFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(value);
    }
    const n = new Intl.NumberFormat(lang === 'fr' ? 'fr-CA' : 'en-CA').format(value);
    return def.unit ? `${n} ${def.unit}` : n;
  }
  return translateValue(lang, String(value));
}
