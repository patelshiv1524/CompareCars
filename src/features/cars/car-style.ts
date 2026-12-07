import type { IconName } from '@/components/ui/icon';
import { findCar } from './api';
import type { Car } from './types';

type Look = { gradient: readonly [string, string]; icon: IconName; label: string };

/** Visual identity per body type, used until real car photos are added. */
const BODY_STYLES: Record<string, Look> = {
  SUV: { gradient: ['#2F6BFF', '#00C2FF'], icon: 'suv.side.fill', label: 'SUV' },
  Car: { gradient: ['#7C4DFF', '#C04DFF'], icon: 'car.side.fill', label: 'Car' },
  Pickup: { gradient: ['#FF7A2F', '#FF3D5A'], icon: 'truck.pickup.side.fill', label: 'Pickup' },
  Minivan: { gradient: ['#F5A623', '#FF7A2F'], icon: 'bus.fill', label: 'Minivan' },
  Wagon: { gradient: ['#3D5AFE', '#7C4DFF'], icon: 'car.rear.fill', label: 'Wagon' },
  'Sports car': { gradient: ['#FF2D55', '#FF7A2F'], icon: 'flag.checkered', label: 'Sports car' },
  EV: { gradient: ['#00B386', '#38E0A1'], icon: 'bolt.car.fill', label: 'Electric' },
};

export function isElectric(car: Car): boolean {
  if (car.powertrain) return car.powertrain === 'Electric';
  return car.specs.evRange != null || /electric/i.test(String(car.specs.engine ?? ''));
}

export function isHybrid(car: Car): boolean {
  return car.powertrain === 'Hybrid' || car.powertrain === 'Plug-in hybrid';
}

export function carStyle(car: Car): Look {
  if (isElectric(car)) return BODY_STYLES.EV;
  return BODY_STYLES[car.bodyType] ?? BODY_STYLES.Car;
}

export const BODY_FILTERS = [
  { key: 'all', label: 'All', icon: 'square.grid.2x2.fill' },
  { key: 'SUV', label: 'SUVs', icon: 'suv.side.fill' },
  { key: 'Car', label: 'Cars', icon: 'car.side.fill' },
  { key: 'Pickup', label: 'Pickups', icon: 'truck.pickup.side.fill' },
  { key: 'EV', label: 'Electric', icon: 'bolt.fill' },
  { key: 'Hybrid', label: 'Hybrids', icon: 'leaf.fill' },
  { key: 'Sports car', label: 'Sports', icon: 'flag.checkered' },
  { key: 'Minivan', label: 'Minivans', icon: 'bus.fill' },
  { key: 'Wagon', label: 'Wagons', icon: 'car.rear.fill' },
] as const satisfies readonly { key: string; label: string; icon: IconName }[];

export type BodyFilter = (typeof BODY_FILTERS)[number]['key'];

export function matchesFilter(car: Car, filter: BodyFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'EV') return isElectric(car);
  if (filter === 'Hybrid') return isHybrid(car);
  return car.bodyType === filter;
}

/** Ready-made matchups for the Home screen, found by make and model name so they survive re-imports. */
const MATCHUPS: { a: [string, RegExp]; b: [string, RegExp]; tag: string }[] = [
  { a: ['Toyota', /^RAV4/], b: ['Honda', /^CR-V/], tag: 'Best-selling SUVs' },
  { a: ['Honda', /^Civic Sedan$|^Civic$/], b: ['Toyota', /^Corolla/], tag: 'Compact cars' },
  { a: ['Tesla', /^Model Y/], b: ['Hyundai', /^Tucson/], tag: 'Electric vs gas' },
  { a: ['Ford', /^F-150/], b: ['Ram', /^1500/], tag: 'Full-size pickups' },
  { a: ['Hyundai', /^IONIQ 5/], b: ['Kia', /^EV9|^Niro EV/], tag: 'Korean EVs' },
  { a: ['Mazda', /^CX-5/], b: ['Subaru', /^Forester/], tag: 'Family SUVs' },
];

export const POPULAR_COMPARISONS: { a: string; b: string; tag: string }[] = MATCHUPS.flatMap((m) => {
  const a = findCar(...m.a);
  const b = findCar(...m.b);
  return a && b ? [{ a: a.id, b: b.id, tag: m.tag }] : [];
});
