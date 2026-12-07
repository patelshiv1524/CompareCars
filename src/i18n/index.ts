import { useCallback, useMemo } from 'react';

import { usePrefs, type Lang } from '@/features/prefs/prefs-context';
import { formatCad, formatNumber } from './format';
import { STRINGS } from './strings';
import { translateValue } from './values';

export { translateValue };

type Vars = Record<string, string | number>;

/** Looks up a string. Keys built at run time (e.g. `quiz.a.${q}.${opt}`) fall back to the key itself if missing. */
export function translate(lang: Lang, key: string, vars?: Vars): string {
  const entry = (STRINGS as Record<string, { en: string; fr: string }>)[key];
  if (!entry) {
    if (__DEV__) console.warn(`[i18n] missing string "${key}"`);
    return key;
  }
  let s: string = entry[lang] ?? entry.en;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

/** Hook for screens: t(), the current language and number/currency formatters. */
export function useT() {
  const { lang } = usePrefs();
  const t = useCallback((key: string, vars?: Vars) => translate(lang, key, vars), [lang]);
  return useMemo(
    () => ({
      t,
      lang,
      cad: (n: number, cents = false) => formatCad(n, lang, cents),
      num: (n: number, digits = 0) => formatNumber(n, lang, digits),
      tv: (value: string) => translateValue(lang, value),
    }),
    [t, lang],
  );
}
