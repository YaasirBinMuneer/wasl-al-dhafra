import type { Language } from '@/services/contracts/types';

// Arabic uses Arabic-Indic digits (nu-arab); English uses Western digits. Currency stays AED.
const LOCALES: Record<Language, string> = {
  en: 'en-AE',
  ar: 'ar-AE-u-nu-arab',
};

export function formatNumber(value: number, lang: Language, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(LOCALES[lang], options).format(value);
}

export function formatCurrency(value: number, lang: Language) {
  return new Intl.NumberFormat(LOCALES[lang], { style: 'currency', currency: 'AED' }).format(value);
}

export function formatDate(
  value: Date | string | number,
  lang: Language,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
) {
  return new Intl.DateTimeFormat(LOCALES[lang], options).format(new Date(value));
}

export function formatDateTime(value: Date | string | number, lang: Language) {
  return formatDate(value, lang, { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatMonth(month: number, lang: Language, style: 'short' | 'long' = 'short') {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-AE' : 'en-AE', { month: style, timeZone: 'UTC' }).format(
    new Date(Date.UTC(2026, month - 1, 1)),
  );
}

/** Empty list or all 12 months means year-round. */
export function formatSeason(months: number[], lang: Language, yearRound: string) {
  if (months.length === 0 || months.length === 12) return yearRound;
  const names = [...months].sort((a, b) => a - b).map((m) => formatMonth(m, lang));
  return new Intl.ListFormat(lang === 'ar' ? 'ar' : 'en', { style: 'short', type: 'conjunction' }).format(names);
}
