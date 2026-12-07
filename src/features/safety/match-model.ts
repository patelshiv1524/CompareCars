/**
 * Our model names come from NRCan ("RAV4 AWD LE", "F-150 4X4 SuperCrew"); government databases
 * use their own ("RAV4 HYBRID", "F-150 (SUPER CREW) GAS"). This picks the closest one.
 */
import type { Car } from '@/features/cars/types';

const words = (s: string) =>
  s
    .toUpperCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

const HYBRID = ['HYBRID', 'HEV'];
const PLUGIN = ['PHEV', 'PLUG', 'PLUGIN', 'PRIME'];
const ELECTRIC = ['BEV', 'EV', 'LIGHTNING', 'ELECTRIC', 'E'];

/** Score how well a database model name fits our car. 0 means no match. */
/** Extra names a model is known by in US/Canadian databases. */
function aliases(car: Car): string[] {
  const out = [car.model];
  // BMW "330i xDrive Sedan" / "M340i" -> "3 SERIES SEDAN"
  const bmw = car.make === 'BMW' && car.model.match(/^M?(\d)\d\d[a-z]*\b(.*)$/i);
  if (bmw) out.push(`${bmw[1]} Series ${bmw[2]}`);
  // Mercedes "GLE 450 4MATIC" stays; "C 300" -> "C-CLASS"
  const mb = car.make === 'Mercedes-Benz' && car.model.match(/^(AMG )?([A-Z]{1,3}) ?\d{2,3}\b(.*)$/);
  if (mb) out.push(mb[2].length === 1 ? `${mb[2]}-Class ${mb[3]}` : `${mb[2]} ${mb[3]}`);
  return out;
}

export function modelScore(car: Car, candidate: string): number {
  return Math.max(...aliases(car).map((name) => scoreName(car, name, candidate)));
}

function scoreName(car: Car, name: string, candidate: string): number {
  const ours = words(name);
  let theirs = words(candidate);
  // Ram lists "RAM 1500 CREW CAB"; drop the repeated make name.
  const makeWords = words(car.make);
  if (theirs.length > makeWords.length && makeWords.every((w, i) => theirs[i] === w) && ours[0] !== makeWords[0]) {
    theirs = theirs.slice(makeWords.length);
  }
  if (!theirs.length || !ours.length) return 0;

  // Leading words must match in order ("MODEL Y" vs "Model Y Long Range").
  let lead = 0;
  while (lead < theirs.length && lead < ours.length && theirs[lead] === ours[lead]) lead++;
  if (lead === 0) {
    // "CX-5" vs "CX5" style differences
    if (theirs[0].replace(/-/g, '') !== ours[0].replace(/-/g, '')) return 0;
    lead = 1;
  }
  let score = lead * 10;

  const rest = theirs.slice(lead);
  const pt = car.powertrain ?? 'Gas';
  for (const w of rest) {
    if (ours.includes(w)) score += 4;
    else if (HYBRID.includes(w)) score += pt === 'Hybrid' ? 6 : -6;
    else if (PLUGIN.includes(w)) score += pt === 'Plug-in hybrid' ? 6 : -8;
    else if (ELECTRIC.includes(w)) score += pt === 'Electric' ? 6 : -12;
    else if (w === 'GAS') score += pt === 'Gas' ? 3 : -6;
    else score -= 2; // an extra word we can't confirm
  }
  return Math.max(0, score);
}

export function bestModel(car: Car, candidates: string[]): string | null {
  let best: string | null = null;
  let bestScore = 0;
  for (const c of candidates) {
    const s = modelScore(car, c);
    if (s > bestScore || (s === bestScore && best && c.length < best.length)) {
      best = c;
      bestScore = s;
    }
  }
  return best;
}

/** First one or two words of the model, for databases that search by substring. */
export function searchName(car: Car): string {
  // Transport Canada lists Mercedes as "C CLASS", "GLE CLASS": search by the letters only.
  const mb = car.make === 'Mercedes-Benz' && car.model.match(/^(?:AMG )?([A-Z]{1,3})\b/);
  if (mb) return mb[1];
  const alias = aliases(car)[1];
  const w = (alias ?? car.model).toUpperCase().split(/\s+/).filter(Boolean);
  return (/^(MODEL|GRAND|SANTA|LAND|RANGE|BRONCO)$/.test(w[0] ?? '') || /^\d$/.test(w[0] ?? '')) && w[1] ? `${w[0]} ${w[1]}` : (w[0] ?? car.model);
}
