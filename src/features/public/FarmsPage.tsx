import { useTranslation } from 'react-i18next';
import { FarmsBrowser } from './FarmsBrowser';
import { PublicSection } from './states';

export function FarmsPage() {
  const { t } = useTranslation('public');
  return (
    <PublicSection title={t('farms.title')} subtitle={t('farms.subtitle')}>
      <FarmsBrowser />
    </PublicSection>
  );
}
