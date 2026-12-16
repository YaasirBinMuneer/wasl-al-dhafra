import { useTranslation } from 'react-i18next';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';

export function LoadingBlock() {
  const { t } = useTranslation();
  return (
    <div role="status" className="py-16 text-center text-muted">
      {t('loading')}
    </div>
  );
}

export function ErrorBlock({ onRetry }: { onRetry?: () => void }) {
  const { t } = useTranslation('public');
  return (
    <EmptyState
      icon={TriangleAlert}
      title={t('error.title')}
      description={t('error.body')}
      action={onRetry && <Button variant="secondary" onClick={onRetry}>{t('error.retry')}</Button>}
    />
  );
}

/** Heading block for public pages (customer pages use PageContainer instead). */
export function PublicSection({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <h1 className="text-2xl font-semibold md:text-4xl">{title}</h1>
      {subtitle && <p className="mt-3 max-w-2xl text-muted">{subtitle}</p>}
      <div className="mt-8">{children}</div>
    </div>
  );
}
