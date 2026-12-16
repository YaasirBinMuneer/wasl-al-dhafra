import { useTranslation } from 'react-i18next';
import { PublicSection } from '@/features/public/states';
import { EventsBrowser } from './EventsBrowser';

/** Public /events page. */
export function EventsPage() {
  const { t } = useTranslation('events');
  return (
    <PublicSection title={t('title')} subtitle={t('subtitle')}>
      <EventsBrowser />
    </PublicSection>
  );
}
