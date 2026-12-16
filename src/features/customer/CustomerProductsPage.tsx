import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { ProductsBrowser } from '@/features/public/ProductsBrowser';

/** /customer/products reuses the public product browser. */
export function CustomerProductsPage() {
  const { t } = useTranslation();
  return (
    <PageContainer title={t('nav.customer.products')}>
      <ProductsBrowser />
    </PageContainer>
  );
}
