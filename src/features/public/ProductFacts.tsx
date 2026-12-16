import { useTranslation } from 'react-i18next';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatSeason } from '@/lib/format';
import type { PublicProduct } from '@/services/contracts/public';
import { usePriceLabel } from './ProductCard';

/** Variety, price and season as a definition list, shared by the product page and the QR page. */
export function ProductFacts({ product }: { product: PublicProduct }) {
  const { t } = useTranslation(['public', 'catalog']);
  const localize = useLocalized();
  const lang = useLang();
  const priceLabel = usePriceLabel();
  const variety = localize(product.variety);

  const rows: Array<[string, React.ReactNode]> = [
    [t('product.price'), <bdi key="price" className="font-semibold">{priceLabel(product)}</bdi>],
    [t('product.category'), t(`catalog:categories.${product.category}`)],
  ];
  if (variety) rows.push([t('product.variety'), variety]);
  rows.push([t('product.season'), formatSeason(product.seasonMonths, lang, t('catalog:yearRound'))]);

  return (
    <dl className="divide-y divide-line rounded-card border border-line bg-surface">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 px-4 py-3">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-end">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
