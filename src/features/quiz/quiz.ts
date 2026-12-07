/** "Find my car" quiz: a few questions, then a score for every car we have. */
import { ALL_CARS } from '@/features/cars/api';
import { isElectric, isHybrid } from '@/features/cars/car-style';
import type { Car } from '@/features/cars/types';
import { costToOwn } from '@/features/ownership/cost';
import { DEFAULT_PRICES } from '@/features/prefs/energy-prices';

export const QUESTIONS = [
  { key: 'budget', options: ['u35', 'u50', 'u70', 'any'] },
  { key: 'people', options: ['small', 'family', 'big'] },
  { key: 'driving', options: ['city', 'highway', 'mix', 'tow'] },
  { key: 'energy', options: ['gas', 'hybrid', 'electric', 'any'] },
  { key: 'style', options: ['SUV', 'Car', 'Pickup', 'Minivan', 'Sports car', 'any'] },
  { key: 'awd', options: ['yes', 'no'] },
] as const;

export type QuestionKey = (typeof QUESTIONS)[number]['key'];
export type Answers = Partial<Record<QuestionKey, string>>;

export type Reason = 'budget' | 'energy' | 'style' | 'seats' | 'efficient' | 'range' | 'tow' | 'awd' | 'city';
export type Match = { car: Car; score: number; reasons: Reason[] };

const BUDGET: Record<string, number> = { u35: 35000, u50: 50000, u70: 70000, any: Infinity };

const cls = (car: Car) => String(car.specs.vehicleClass ?? '');
const isBigSuv = (car: Car) => /Sport utility vehicle: Standard/.test(cls(car));
const isAwd = (car: Car) => /AWD|4WD/i.test(String(car.specs.drivetrain ?? ''));
const isTwoSeater = (car: Car) => /Two-seater/.test(cls(car));

/** Groups trims so the top 3 are three different models, not three versions of one. */
const modelKey = (car: Car) => `${car.make} ${car.model.split(' ')[0]}`;

export function scoreCar(car: Car, a: Answers): Match | null {
  const reasons: Reason[] = [];
  let score = 0;

  // Budget is a hard limit when given.
  const max = BUDGET[a.budget ?? 'any'];
  if (max !== Infinity) {
    if (car.msrpCad == null || car.msrpCad > max) return null;
    reasons.push('budget');
    score += 10 + (1 - car.msrpCad / max) * 10; // a bit of room left in the budget is nice
  } else if (car.msrpCad == null) {
    score -= 5; // unpriced cars rank a little lower
  }

  if (a.energy === 'electric') {
    if (!isElectric(car)) return null;
    reasons.push('energy');
  } else if (a.energy === 'hybrid') {
    if (!isHybrid(car)) return null;
    reasons.push('energy');
  } else if (a.energy === 'gas') {
    if (car.powertrain !== 'Gas') score -= 20;
    else score += 10;
  }

  if (a.style && a.style !== 'any') {
    if (car.bodyType === a.style) {
      score += 30;
      reasons.push('style');
    } else score -= 25;
  }

  if (a.people === 'big') {
    if (car.bodyType === 'Minivan') score += 35;
    else if (isBigSuv(car)) score += 20;
    else if (car.bodyType === 'Pickup') score += 5;
    else score -= 30;
    if (car.bodyType === 'Minivan' || isBigSuv(car)) reasons.push('seats');
  } else if (a.people === 'family') {
    if (isTwoSeater(car)) score -= 40;
    else if (['SUV', 'Wagon', 'Minivan', 'Car'].includes(car.bodyType)) score += 8;
  } else if (a.people === 'small' && ['Car', 'Sports car'].includes(car.bodyType)) score += 6;

  const cost = costToOwn(car, { kmPerYear: 20000, prices: DEFAULT_PRICES, province: 'ON' });
  const cents = cost.hasData ? cost.centsPerKm : 20;
  score += Math.max(0, 20 - cents); // 0 (thirsty) to ~17 (efficient EV)
  if (cents < 9) reasons.push('efficient');

  if (a.driving === 'city' && (isElectric(car) || isHybrid(car))) {
    score += 12;
    reasons.push('city');
  } else if (a.driving === 'highway') {
    const range = typeof car.specs.evRange === 'number' ? car.specs.evRange : null;
    if (isElectric(car)) {
      if (range != null && range >= 450) {
        score += 12;
        reasons.push('range');
      } else if (range != null && range < 350) score -= 12;
    }
  } else if (a.driving === 'tow') {
    if (car.bodyType === 'Pickup') score += 35;
    else if (isBigSuv(car)) score += 15;
    else score -= 25;
    if (car.bodyType === 'Pickup' || isBigSuv(car)) reasons.push('tow');
  }

  if (a.awd === 'yes') {
    if (isAwd(car)) {
      score += 15;
      reasons.push('awd');
    } else score -= 10;
  }

  return { car, score, reasons };
}

export function findMatches(answers: Answers, count = 3, cars: Car[] = ALL_CARS): Match[] {
  const ranked = cars
    .map((c) => scoreCar(c, answers))
    .filter((m): m is Match => m !== null)
    .sort((x, y) => y.score - x.score);
  const seen = new Set<string>();
  const out: Match[] = [];
  for (const m of ranked) {
    const k = modelKey(m.car);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(m);
    if (out.length === count) break;
  }
  return out;
}
