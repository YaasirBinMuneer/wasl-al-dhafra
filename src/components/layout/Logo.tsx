import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8 rtl:-scale-x-100', className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-gold-dark" />
      <path d="M9 22C14 22 14 10 23 10" className="stroke-white" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="9" cy="22" r="2.6" fill="#fff" />
      <circle cx="23" cy="10" r="2.6" fill="#fff" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <span className={cn('inline-flex items-center gap-2.5 font-semibold text-ink', className)}>
      <LogoMark />
      <span className="text-lg">{t('brand.name')}</span>
    </span>
  );
}
