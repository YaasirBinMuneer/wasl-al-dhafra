import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLang } from '@/i18n/hooks';
import type { Language } from '@/services/contracts/types';

const NAMES: Record<Language, string> = { en: 'English', ar: 'العربية' };

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const lang = useLang();
  const next: Language = lang === 'ar' ? 'en' : 'ar';

  return (
    <button
      type="button"
      lang={next}
      onClick={() => void i18n.changeLanguage(next)}
      aria-label={`${t('actions.switchLanguage')}: ${NAMES[next]}`}
      className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-ink transition-colors hover:bg-gold-soft"
    >
      <Languages size={18} aria-hidden="true" />
      {NAMES[next]}
    </button>
  );
}
