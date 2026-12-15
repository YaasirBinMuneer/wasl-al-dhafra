import { SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LinkButton } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <EmptyState
        icon={SearchX}
        title={t('notFound.title')}
        description={t('notFound.body')}
        action={<LinkButton to="/">{t('notFound.action')}</LinkButton>}
      />
    </div>
  );
}
