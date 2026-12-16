import { BookMarked, PackageX, QrCode, SearchX, ShieldOff } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ProductThumb } from '@/components/shared/ProductThumb';
import { LinkButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useLocalized } from '@/i18n/hooks';
import { publicProductUrl } from '@/lib/qr';
import { useRecordProductView } from '@/features/customer/hooks';
import { CustomerActions } from './actions';
import { useTokenResolution } from './hooks';
import { ProductFacts } from './ProductFacts';
import { PublicAvailability } from './PublicAvailability';
import { ShareLink } from './ShareLink';
import { ErrorBlock, LoadingBlock } from './states';

const unavailableIcon = { revoked: ShieldOff, archived: PackageX, unknown: SearchX } as const;

/**
 * Public landing page for a QR code. Works without sign-in, mobile first. The language switcher
 * lives in the public header, so it stays visible on every state of this page.
 */
export function QrLandingPage() {
  const { token = '' } = useParams();
  const { t } = useTranslation('public');
  const localize = useLocalized();
  const query = useTokenResolution(token);
  useRecordProductView(query.data?.status === 'active' ? query.data.product.id : undefined);

  if (query.isPending) return <LoadingBlock />;
  if (query.isError) return <ErrorBlock onRetry={() => void query.refetch()} />;

  const result = query.data;
  if (result.status !== 'active') {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <EmptyState
          icon={unavailableIcon[result.status]}
          title={t(`qr.${result.status}.title`)}
          description={t(`qr.${result.status}.body`)}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <LinkButton to="/products">{t('qr.browseProducts')}</LinkButton>
              <LinkButton to="/farms" variant="secondary">
                {t('qr.discoverFarms')}
              </LinkButton>
            </div>
          }
        />
      </div>
    );
  }

  const { product, farm } = result;
  const url = publicProductUrl(token);

  return (
    <div className="mx-auto max-w-xl px-4 py-6 md:py-10">
      <p className="flex items-center gap-2 text-sm font-medium text-gold-deeper">
        <QrCode size={16} aria-hidden="true" />
        {t('qr.scanned')}
      </p>

      {result.newStamp && (
        <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-palm-soft px-3 py-2 text-sm text-palm">
          <span className="flex items-center gap-2 font-medium">
            <BookMarked size={16} aria-hidden="true" />
            {t('qr.stampEarned')}
          </span>
          <Link to="/customer/passport" className="font-medium underline underline-offset-4">{t('qr.viewPassport')}</Link>
        </div>
      )}

      <ProductThumb product={product} className="mt-3 aspect-[4/3] w-full rounded-card [&_svg]:size-16" />

      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="text-2xl font-semibold md:text-3xl">{localize(product.name)}</h1>
        <PublicAvailability value={product.availability} />
      </div>
      <p className="mt-3">{localize(product.description)}</p>

      <div className="mt-5">
        <ProductFacts product={product} />
      </div>

      <Card className="mt-5">
        <p className="text-sm text-muted">{t('qr.fromFarm')}</p>
        <p className="mt-1 text-lg font-semibold">{localize(farm.name)}</p>
        <p className="text-sm text-muted">{localize(farm.location)}</p>
        <p className="mt-3 line-clamp-3 text-sm">{localize(farm.story)}</p>
        <Link to={`/farms/${farm.slug}`} className="mt-3 inline-block text-sm font-medium text-gold-dark underline underline-offset-4">
          {t('product.viewFarm')}
        </Link>
      </Card>

      <div className="mt-6">
        <CustomerActions farm={farm} product={product} />
      </div>

      <div className="mt-8 border-t border-line pt-6">
        <ShareLink url={url} title={localize(product.name)} />
        <Link to={`/products/${product.id}`} className="mt-4 inline-block text-sm font-medium text-gold-dark underline underline-offset-4">
          {t('qr.fullPage')}
        </Link>
      </div>
    </div>
  );
}
