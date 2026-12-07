import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { ProvinceCode } from '@/features/finance/payments';
import { DEFAULT_PRICES, type EnergyPrices } from './energy-prices';

export type Lang = 'en' | 'fr';

export type { EnergyPrices } from './energy-prices';
export { DEFAULT_PRICES } from './energy-prices';

type Prefs = {
  lang: Lang;
  province: ProvinceCode;
  kmPerYear: number;
  prices: EnergyPrices;
  favourites: string[];
  /** Car ids, most recent first. */
  recent: string[];
};

type PrefsApi = Prefs & {
  loaded: boolean;
  setLang: (l: Lang) => void;
  setProvince: (p: ProvinceCode) => void;
  setKmPerYear: (km: number) => void;
  setPrices: (p: Partial<EnergyPrices>) => void;
  isFavourite: (carId: string) => boolean;
  toggleFavourite: (carId: string) => void;
  addRecent: (carId: string) => void;
  clearRecent: () => void;
};

const KEY = 'comparecar.prefs.v1';
const MAX_RECENT = 12;
const deviceLang = (): Lang => (getLocales()[0]?.languageCode === 'fr' ? 'fr' : 'en');
const defaults = (): Prefs => ({ lang: deviceLang(), province: 'ON', kmPerYear: 20000, prices: DEFAULT_PRICES, favourites: [], recent: [] });

const PrefsContext = createContext<PrefsApi | null>(null);

/** User settings and saved cars, kept on the phone only (no account, no server). */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(defaults);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as Partial<Prefs>;
        setPrefs((p) => ({ ...p, ...saved, prices: { ...DEFAULT_PRICES, ...saved.prices }, favourites: saved.favourites ?? [], recent: saved.recent ?? [] }));
      })
      .catch(() => {}) // a broken save just means default settings
      .finally(() => setLoaded(true));
  }, []);

  const update = useCallback((change: (p: Prefs) => Prefs) => {
    setPrefs((p) => {
      const next = change(p);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const api = useMemo<PrefsApi>(
    () => ({
      ...prefs,
      loaded,
      setLang: (lang) => update((p) => ({ ...p, lang })),
      setProvince: (province) => update((p) => ({ ...p, province })),
      setKmPerYear: (kmPerYear) => update((p) => ({ ...p, kmPerYear })),
      setPrices: (prices) => update((p) => ({ ...p, prices: { ...p.prices, ...prices } })),
      isFavourite: (id) => prefs.favourites.includes(id),
      toggleFavourite: (id) =>
        update((p) => ({ ...p, favourites: p.favourites.includes(id) ? p.favourites.filter((f) => f !== id) : [id, ...p.favourites] })),
      addRecent: (id) =>
        update((p) => (p.recent[0] === id ? p : { ...p, recent: [id, ...p.recent.filter((r) => r !== id)].slice(0, MAX_RECENT) })),
      clearRecent: () => update((p) => ({ ...p, recent: [] })),
    }),
    [prefs, loaded, update],
  );

  return <PrefsContext.Provider value={api}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): PrefsApi {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside <PrefsProvider>');
  return ctx;
}
