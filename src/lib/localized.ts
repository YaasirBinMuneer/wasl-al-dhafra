import type { Language, LocalizedText } from '@/services/contracts/types';

/** Picks the requested language, falls back to the other one, never returns a translation key. */
export function localized(text: LocalizedText | undefined, lang: Language): string {
  if (!text) return '';
  const other: Language = lang === 'ar' ? 'en' : 'ar';
  return text[lang]?.trim() || text[other]?.trim() || '';
}

export function hasLocalized(text: LocalizedText): boolean {
  return Boolean(text.en?.trim() || text.ar?.trim());
}

/** Trims both languages and drops empty ones, so storage never holds blank strings. */
export function cleanLocalized(text: LocalizedText): LocalizedText {
  const out: LocalizedText = {};
  if (text.en?.trim()) out.en = text.en.trim();
  if (text.ar?.trim()) out.ar = text.ar.trim();
  return out;
}
