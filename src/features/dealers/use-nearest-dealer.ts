import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { Car } from '@/features/cars/types';
import { findDealers } from './osm';
import type { DealerOrigin, DealerResult } from './types';
import { isLookupReady, isPostalCode, normalizePostal } from './validate';

export type DealerState = { status: 'idle' } | { status: 'locating' } | { status: 'loading'; /** Postal code, or YOUR_LOCATION */ where: string } | DealerResult;

const TIMEOUT_MS = 25000;
/** Origin label used when searching from GPS; the card shows it as "your location" in the user's language. */
export const YOUR_LOCATION = 'your location';

/**
 * Finds the nearest dealer for the car's make, straight from the phone (no server, no key).
 * - If location permission was already given, it searches straight away.
 * - Otherwise it waits for "Use my location" or a postal code, so opening a car page
 *   never pops a permission prompt.
 */
export function useNearestDealer(car: Car | null) {
  const [state, setState] = useState<DealerState>({ status: 'idle' });
  const ready = isLookupReady(car);
  const make = car?.make;
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(
    async (origin: DealerOrigin) => {
      if (!make) return;
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
      setState({ status: 'loading', where: origin.label });
      const result = await findDealers(make, origin, ctrl.signal);
      clearTimeout(timer);
      if (abortRef.current !== ctrl) return; // a newer search replaced this one
      setState(result);
    },
    [make],
  );

  const searchNearMe = useCallback(
    async (askPermission = true) => {
      setState({ status: 'locating' });
      try {
        const perm = askPermission ? await Location.requestForegroundPermissionsAsync() : await Location.getForegroundPermissionsAsync();
        if (perm.status !== 'granted') {
          setState(askPermission ? { status: 'error', error: 'permission', message: 'dealer.err.permission' } : { status: 'idle' });
          return;
        }
        const pos =
          (await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000, requiredAccuracy: 5000 })) ??
          (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
        await run({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: YOUR_LOCATION });
      } catch {
        setState({ status: 'error', error: 'permission', message: 'dealer.err.noLocation' });
      }
    },
    [run],
  );

  const searchPostal = useCallback(
    async (input: string) => {
      if (!isPostalCode(input)) {
        setState({ status: 'error', error: 'invalid_request', message: 'dealer.err.badPostal' });
        return;
      }
      const postal = normalizePostal(input);
      setState({ status: 'loading', where: postal });
      try {
        // Uses the phone's own free geocoder (Apple on iPhone, Google Play services on Android).
        const [hit] = await Location.geocodeAsync(`${postal}, Canada`);
        if (!hit) {
          setState({ status: 'error', error: 'not_found_location', message: 'dealer.err.postalNotFound', vars: { postal } });
          return;
        }
        await run({ lat: hit.latitude, lng: hit.longitude, label: postal });
      } catch {
        setState({ status: 'error', error: 'network', message: 'dealer.err.postalNetwork', vars: { postal } });
      }
    },
    [run],
  );

  // Selection validation: only a real car from our list starts a lookup, and only once per car.
  useEffect(() => {
    setState({ status: 'idle' });
    if (ready) void searchNearMe(false); // silent: uses location only if already allowed
    return () => abortRef.current?.abort();
  }, [ready, car?.id, searchNearMe]);

  return { ready, state, searchNearMe: () => searchNearMe(true), searchPostal };
}
