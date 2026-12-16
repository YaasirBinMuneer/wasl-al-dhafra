import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { FarmsBrowser } from '@/features/public/FarmsBrowser';

/** /customer/discover reuses the public farm browser. */
export function DiscoverPage() {
  const { t } = useTranslation();
  return (
    <PageContainer title={t('nav.customer.discover')}>
      <FarmsBrowser />
    </PageContainer>
  );
}
