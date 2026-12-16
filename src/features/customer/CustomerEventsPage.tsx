import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { EventsBrowser } from '@/features/events/EventsBrowser';

/** /customer/events reuses the public events browser, with saved and requested views. */
export function CustomerEventsPage() {
  const { t } = useTranslation('common');
  return (
    <PageContainer title={t('nav.customer.events')}>
      <EventsBrowser />
    </PageContainer>
  );
}
