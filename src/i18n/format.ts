import type { Lang } from '@/features/prefs/prefs-context';

const locale = (lang: Lang) => (lang === 'fr' ? 'fr-CA' : 'en-CA');

export const formatCad = (n: number, lang: Lang, cents = false) =>
  new Intl.NumberFormat(locale(lang), { style: 'currency', currency: 'CAD', maximumFractionDigits: cents ? 2 : 0, minimumFractionDigits: cents ? 2 : 0 }).format(n);

export const formatNumber = (n: number, lang: Lang, digits = 0) =>
  new Intl.NumberFormat(locale(lang), { maximumFractionDigits: digits }).format(n);
