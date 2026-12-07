/**
 * EV road-trip check: how many fast-charging stops a trip needs.
 * Assumptions (shown in the app): leave at 100%, arrive at a charger with 10% left,
 * fast-charge from 10% to 80% (about 30 minutes on most EVs). Winter cuts range by about 30%.
 */
import type { Car } from '@/features/cars/types';

/** Popular Canadian trips, approximate driving distance in km. */
export const TRIPS = [
  { from: 'Toronto', to: 'Montréal', km: 541 },
  { from: 'Toronto', to: 'Ottawa', km: 450 },
  { from: 'Ottawa', to: 'Montréal', km: 200 },
  { from: 'Montréal', to: 'Québec City', km: 253 },
  { from: 'Toronto', to: 'Windsor', km: 365 },
  { from: 'Toronto', to: 'Niagara Falls', km: 130 },
  { from: 'Vancouver', to: 'Whistler', km: 121 },
  { from: 'Vancouver', to: 'Kelowna', km: 390 },
  { from: 'Calgary', to: 'Banff', km: 128 },
  { from: 'Calgary', to: 'Edmonton', km: 300 },
  { from: 'Edmonton', to: 'Jasper', km: 365 },
  { from: 'Regina', to: 'Saskatoon', km: 239 },
  { from: 'Winnipeg', to: 'Regina', km: 571 },
  { from: 'Halifax', to: 'Moncton', km: 260 },
] as const;


/** Approximate city-centre coordinates, used to look for chargers along the way. */
export const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  'Toronto': { lat: 43.6532, lng: -79.3832 },
  'Montréal': { lat: 45.5019, lng: -73.5674 },
  'Ottawa': { lat: 45.4215, lng: -75.6972 },
  'Québec City': { lat: 46.8139, lng: -71.208 },
  'Windsor': { lat: 42.3149, lng: -83.0364 },
  'Niagara Falls': { lat: 43.0896, lng: -79.0849 },
  'Vancouver': { lat: 49.2827, lng: -123.1207 },
  'Whistler': { lat: 50.1163, lng: -122.9574 },
  'Kelowna': { lat: 49.888, lng: -119.496 },
  'Calgary': { lat: 51.0447, lng: -114.0719 },
  'Banff': { lat: 51.1784, lng: -115.5708 },
  'Edmonton': { lat: 53.5461, lng: -113.4938 },
  'Jasper': { lat: 52.8737, lng: -118.0814 },
  'Regina': { lat: 50.4452, lng: -104.6189 },
  'Saskatoon': { lat: 52.1332, lng: -106.67 },
  'Winnipeg': { lat: 49.8951, lng: -97.1384 },
  'Halifax': { lat: 44.6488, lng: -63.5752 },
  'Moncton': { lat: 46.0878, lng: -64.7782 },
};

export const WINTER_FACTOR = 0.7;
/** Highway driving uses more energy than the NRCan combined rating. */
export const HIGHWAY_FACTOR = 0.9;
export const MINUTES_PER_STOP = 30;
const START = 1.0;
const ARRIVE_MIN = 0.1;
const CHARGE_TO = 0.8;

export type TripPlan = {
  /** Realistic range used for the plan, km. */
  range: number;
  stops: number;
  chargingMinutes: number;
  /** Battery left on arrival, 0–1. */
  arrivePct: number;
  /** Road km from the start where each charging stop happens. */
  stopKm: number[];
};

export const tripRange = (car: Car) => (typeof car.specs.evRange === 'number' ? car.specs.evRange : null);

export function planTrip(evRangeKm: number, tripKm: number, winter: boolean): TripPlan {
  const range = evRangeKm * HIGHWAY_FACTOR * (winter ? WINTER_FACTOR : 1);
  const firstLeg = range * (START - ARRIVE_MIN);
  const perStop = range * (CHARGE_TO - ARRIVE_MIN);
  let stops = 0;
  let arrivePct: number;
  if (tripKm <= range * (START - ARRIVE_MIN)) {
    arrivePct = START - tripKm / range;
  } else {
    stops = Math.ceil((tripKm - firstLeg) / perStop);
    const lastLeg = tripKm - firstLeg - (stops - 1) * perStop;
    arrivePct = CHARGE_TO - lastLeg / range;
  }
  const stopKm = Array.from({ length: stops }, (_, i) => Math.round(firstLeg + i * perStop));
  return { range, stops, chargingMinutes: stops * MINUTES_PER_STOP, arrivePct: Math.max(0, arrivePct), stopKm };
}
