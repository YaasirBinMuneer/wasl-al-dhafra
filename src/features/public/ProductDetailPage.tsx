import { ArrowLeft, PackageX } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ProductThumb } from '@/components/shared/ProductThumb';
import { Card } from '@/components/ui/Card';
import { LinkButton } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useLocalized } from '@/i18n/hooks';
import { useRecordProductView } from '@/features/customer/hooks';
import { CustomerActions } from './actions';
import { usePublicProduct } from './hooks';
import { ProductFacts } from './ProductFacts';
import { PublicAvailability } from './PublicAvailability';
import { ErrorBlock, LoadingBlock } from './states';

export function ProductDetailPage() {
  const { id = '' } = useParams();
  const { t } = useTranslation('public');
  const localize = useLocalized();
  const query = usePublicProduct(id);
  useRecordProductView(query.data?.id);

  if (query.isPending) return <LoadingBlock />;
  if (query.isError) {
    const notFound = (query.error as { code?: string }).code === 'not_found';
    return notFound ? (
      <EmptyState
        icon={PackageX}
        title={t('product.notFoundTitle')}
        description={t('product.notFoundBody')}
        action={<LinkButton to="/products">{t('product.backToProducts')}</LinkButton>}
      />
    ) : (
      <ErrorBlock onRetry={() => void query.refetch()} />
    );
  }

  const product = query.data;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      <Link to="/products" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
        {t('product.backToProducts')}
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <ProductThumb product={product} className="aspect-square w-full rounded-card [&_svg]:size-20" />
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold md:text-3xl">{localize(product.name)}</h1>
            <PublicAvailability value={product.availability} />
          </div>
          <p className="mt-4">{localize(product.description)}</p>
          <div className="mt-6">
            <ProductFacts product={product} />
          </div>
          <Card className="mt-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-muted">{t('product.from')}</p>
              <p className="font-semibold">{localize(product.farm.name)}</p>
              <p className="text-sm text-muted">{localize(product.farm.location)}</p>
            </div>
            <LinkButton to={`/farms/${product.farm.slug}`} variant="secondary" size="sm">
              {t('product.viewFarm')}
            </LinkButton>
          </Card>
          <div className="mt-6">
            <CustomerActions farm={product.farm} product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
