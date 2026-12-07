/**
 * Canadian recalls from Transport Canada's free Motor Vehicle Safety Recalls Database (no key).
 *   GET https://data.tc.gc.ca/v1.3/api/{eng|fra}/vehicle-recall-database/recall/make-name/{make}/model-name/{model}/year-range/{y}-{y}
 *   GET https://data.tc.gc.ca/v1.3/api/eng/vehicle-recall-database/recall-summary/recall-number/{number}
 * Answers come as { ResultSet: [[{ Name, Value: { Literal } }, ...], ...] }.
 */
import type { Car } from '@/features/cars/types';
import { modelScore, searchName } from './match-model';

const BASE = 'https://data.tc.gc.ca/v1.3/api/eng/vehicle-recall-database';
export const TC_RECALLS_URL = 'https://tc.canada.ca/en/road-transportation/motor-vehicle-safety/motor-vehicle-safety-recalls-database';
const TIMEOUT_MS = 12000;
const MAX_DETAILS = 8;

type Row = { Name: string; Value: { Literal: string } }[];
const field = (row: Row, name: string) => row.find((f) => f.Name === name)?.Value?.Literal ?? '';

async function getRows(url: string, signal: AbortSignal): Promise<Row[]> {
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = (await res.json()) as { ResultSet?: Row[] };
  return body.ResultSet ?? [];
}

export type Recall = {
  number: string;
  date: string;
  system: { en: string; fr: string };
  summary: { en: string; fr: string };
  unitsAffected?: number;
};

/** Parses TC's "9/11/2025 12:00:00 AM" into "2025-09-11". */
export function tcDate(s: string): string {
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : s;
}

/** First paragraph of the recall text ("Issue: ..."), without the label. */
const firstPart = (s: string) =>
  s
    .split(/\r?\n\s*\r?\n/)[0]
    .replace(/^(Issue|Problème)\s*:\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();

export async function fetchRecalls(car: Car, yearFrom = car.year, yearTo = car.year): Promise<{ recalls: Recall[]; total: number }> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const make = encodeURIComponent(car.make.toLowerCase());
    const model = encodeURIComponent(searchName(car).toLowerCase());
    const rows = await getRows(`${BASE}/recall/make-name/${make}/model-name/${model}/year-range/${yearFrom}-${yearTo}`, ctrl.signal);

    // The search matches by substring ("RAV4" also returns "RAV4 PRIME"): keep the rows that fit this car.
    const names = [...new Set(rows.map((r) => field(r, 'Model name')))];
    const scored = names.map((n) => ({ n, s: modelScore(car, n) }));
    const top = Math.max(0, ...scored.map((x) => x.s));
    const keep = new Set(scored.filter((x) => x.s > 0 && x.s >= top - 4).map((x) => x.n));
    const numbers = [...new Set(rows.filter((r) => keep.has(field(r, 'Model name'))).map((r) => field(r, 'Recall number')))];

    const details = await Promise.all(
      numbers.slice(0, MAX_DETAILS).map(async (number): Promise<Recall | null> => {
        const [row] = await getRows(`${BASE}/recall-summary/recall-number/${number}`, ctrl.signal);
        if (!row) return null;
        const units = Number(field(row, 'UNIT_AFFECTED_NBR'));
        return {
          number,
          date: tcDate(field(row, 'RECALL_DATE_DTE')),
          system: { en: field(row, 'SYSTEM_TYPE_ETXT'), fr: field(row, 'SYSTEM_TYPE_FTXT') },
          summary: { en: firstPart(field(row, 'COMMENT_ETXT')), fr: firstPart(field(row, 'COMMENT_FTXT')) },
          ...(Number.isFinite(units) ? { unitsAffected: units } : {}),
        };
      }),
    );
    const recalls = details.filter((d): d is Recall => d !== null).sort((a, b) => b.date.localeCompare(a.date));
    return { recalls, total: numbers.length };
  } finally {
    clearTimeout(timer);
  }
}
