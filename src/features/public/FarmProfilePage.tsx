import { ArrowLeft, CalendarDays, MapPin, Sprout, TreePalm } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { LinkButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatDate, formatSeason } from '@/lib/format';
import { CustomerActions } from './actions';
import { usePublicFarm } from './hooks';
import { ProductCard } from './ProductCard';
import { ErrorBlock, LoadingBlock } from './states';

export function FarmProfilePage() {
  const { slug = '' } = useParams();
  const { t } = useTranslation(['public', 'catalog']);
  const localize = useLocalized();
  const lang = useLang();
  const query = usePublicFarm(slug);

  if (query.isPending) return <LoadingBlock />;
  if (query.isError) {
    const notFound = (query.error as { code?: string }).code === 'not_found';
    return notFound ? (
      <EmptyState
        icon={Sprout}
        title={t('farm.notFoundTitle')}
        description={t('farm.notFoundBody')}
        action={<LinkButton to="/farms">{t('farm.backToFarms')}</LinkButton>}
      />
    ) : (
      <ErrorBlock onRetry={() => void query.refetch()} />
    );
  }

  const { farm, products, updates } = query.data;
  const photos = farm.photos.slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <Link to="/farms" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
        {t('farm.backToFarms')}
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">{localize(farm.name)}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-muted">
            <MapPin size={17} aria-hidden="true" />
            {localize(farm.location)}
          </p>
          <p className="mt-5 max-w-prose text-lg">{localize(farm.story)}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {farm.categories.map((c) => (
              <Badge key={c} tone="gold">
                {t(`catalog:categories.${c}`)}
              </Badge>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            <CalendarDays size={16} aria-hidden="true" />
            {t('farm.season')}: {formatSeason(farm.seasonMonths, lang, t('catalog:yearRound'))}
          </p>
          <div className="mt-6">
            <CustomerActions farm={farm} />
          </div>
        </div>

        <div className={photos.length > 1 ? 'grid grid-cols-2 gap-2' : ''}>
          {photos.length === 0 ? (
            <div className="flex aspect-[4/3] items-center justify-center rounded-card bg-gold-soft text-gold-deeper">
              <TreePalm size={56} aria-hidden="true" />
            </div>
          ) : (
            photos.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={localize(farm.name)}
                className={`aspect-[4/3] w-full rounded-card object-cover ${photos.length > 1 && i === 0 && photos.length % 2 === 1 ? 'col-span-2' : ''}`}
              />
            ))
          )}
        </div>
      </div>

      <section className="mt-12" aria-labelledby="farm-products">
        <h2 id="farm-products" className="text-xl font-semibold">
          {t('farm.products')}
        </h2>
        {products.length === 0 ? (
          <p className="mt-3 text-muted">{t('farm.noProducts')}</p>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-12" aria-labelledby="farm-updates">
        <h2 id="farm-updates" className="text-xl font-semibold">
          {t('farm.updates')}
        </h2>
        {updates.length === 0 ? (
          <p className="mt-3 text-muted">{t('farm.noUpdates')}</p>
        ) : (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {updates.map((u) => (
              <li key={u.id}>
                <Card className="h-full">
                  <p className="text-sm text-muted">{formatDate(u.createdAt, lang)}</p>
                  <h3 className="mt-1 font-semibold">{localize(u.title)}</h3>
                  <p className="mt-2 text-sm">{localize(u.body)}</p>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
