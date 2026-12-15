import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { localized } from '@/lib/localized';
import type { Language, LocalizedText } from '@/services/contracts/types';

export function useLang(): Language {
  const { i18n } = useTranslation();
  return (i18n.resolvedLanguage ?? i18n.language)?.startsWith('ar') ? 'ar' : 'en';
}

/** Returns a function that picks the right language from bilingual content. */
export function useLocalized() {
  const lang = useLang();
  return useCallback((text?: LocalizedText) => localized(text, lang), [lang]);
}
