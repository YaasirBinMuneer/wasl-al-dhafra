import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ProductThumb } from '@/components/shared/ProductThumb';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatCurrency } from '@/lib/format';
import type { PublicProduct } from '@/services/contracts/public';
import { PublicAvailability } from './PublicAvailability';

/** "AED 45.00 / kg", formatted for the current language. */
export function usePriceLabel() {
  const { t } = useTranslation(['public', 'catalog']);
  const lang = useLang();
  return (p: Pick<PublicProduct, 'price' | 'unit'>) =>
    t('public:products.perUnit', { price: formatCurrency(p.price, lang), unit: t(`catalog:units.${p.unit}`) });
}

export function ProductCard({ product }: { product: PublicProduct }) {
  const localize = useLocalized();
  const priceLabel = usePriceLabel();

  return (
    <article className="relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-shadow focus-within:ring-2 focus-within:ring-gold-dark hover:shadow-md">
      <ProductThumb product={product} className="aspect-[4/3] w-full rounded-none [&_svg]:size-10" />
      <div className="flex flex-1 flex-col p-4">
        <h2 className="font-semibold">
          <Link to={`/products/${product.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {localize(product.name)}
          </Link>
        </h2>
        <p className="mt-0.5 text-sm text-muted">{localize(product.farm.name)}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <bdi className="font-semibold">{priceLabel(product)}</bdi>
          <PublicAvailability value={product.availability} />
        </div>
      </div>
    </article>
  );
}
