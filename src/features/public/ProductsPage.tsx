import { useTranslation } from 'react-i18next';
import { ProductsBrowser } from './ProductsBrowser';
import { PublicSection } from './states';

export function ProductsPage() {
  const { t } = useTranslation('public');
  return (
    <PublicSection title={t('products.title')} subtitle={t('products.subtitle')}>
      <ProductsBrowser />
    </PublicSection>
  );
}
