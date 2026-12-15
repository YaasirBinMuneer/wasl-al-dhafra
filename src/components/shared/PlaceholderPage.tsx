import { Hammer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useLang } from '@/i18n/hooks';
import { formatNumber } from '@/lib/format';

interface PlaceholderPageProps {
  titleKey: string;
  stage: number;
}

/** Stand-in for screens built in later stages. Clearly labelled, never a fake feature. */
export function PlaceholderPage({ titleKey, stage }: PlaceholderPageProps) {
  const { t } = useTranslation();
  const lang = useLang();
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:py-12">
      <h1 className="text-2xl font-semibold md:text-3xl">{t(titleKey)}</h1>
      <Card className="mt-6">
        <EmptyState
          icon={Hammer}
          title={t('placeholder.title')}
          description={t('placeholder.body', { stage: formatNumber(stage, lang) })}
        />
      </Card>
    </div>
  );
}
