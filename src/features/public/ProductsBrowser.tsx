import { useSearchParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatNumber } from '@/lib/format';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/services/contracts/catalog';
import type { ProductSort } from '@/services/contracts/public';
import { usePublicFarms, usePublicProducts } from './hooks';
import { ProductCard } from './ProductCard';
import { ErrorBlock, LoadingBlock } from './states';

const SORTS: ProductSort[] = ['newest', 'priceAsc', 'priceDesc', 'name'];

/** Filters live in the URL, so a filtered list can be shared and the back button works. */
export function ProductsBrowser() {
  const { t } = useTranslation(['public', 'catalog']);
  const localize = useLocalized();
  const lang = useLang();
  const [params, setParams] = useSearchParams();

  const search = params.get('q') ?? '';
  const rawCategory = params.get('category');
  const category = PRODUCT_CATEGORIES.find((c) => c === rawCategory) as ProductCategory | undefined;
  const farmSlug = params.get('farm') ?? undefined;
  const inStockOnly = params.get('stock') === '1';
  const rawSort = params.get('sort');
  const sort = SORTS.find((s) => s === rawSort) ?? 'newest';

  function setParam(key: string, value: string | undefined) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  const farms = usePublicFarms();
  const products = usePublicProducts({ search, category, farmSlug, inStockOnly, lang }, sort);

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-4">
          <label htmlFor="product-search" className="mb-1.5 block text-sm font-medium">
            {t('products.searchLabel')}
          </label>
          <Input
            id="product-search"
            type="search"
            className="max-w-md"
            value={search}
            placeholder={t('products.searchPlaceholder')}
            onChange={(e) => setParam('q', e.target.value || undefined)}
          />
        </div>
        <div>
          <label htmlFor="product-category" className="mb-1.5 block text-sm font-medium">
            {t('products.category')}
          </label>
          <Select id="product-category" value={category ?? ''} onChange={(e) => setParam('category', e.target.value || undefined)}>
            <option value="">{t('products.allCategories')}</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`catalog:categories.${c}`)}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="product-farm" className="mb-1.5 block text-sm font-medium">
            {t('products.farm')}
          </label>
          <Select id="product-farm" value={farmSlug ?? ''} onChange={(e) => setParam('farm', e.target.value || undefined)}>
            <option value="">{t('products.allFarms')}</option>
            {farms.data?.map((f) => (
              <option key={f.slug} value={f.slug}>
                {localize(f.name)}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="product-sort" className="mb-1.5 block text-sm font-medium">
            {t('products.sortLabel')}
          </label>
          <Select id="product-sort" value={sort} onChange={(e) => setParam('sort', e.target.value === 'newest' ? undefined : e.target.value)}>
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {t(`products.sort.${s}`)}
              </option>
            ))}
          </Select>
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
          <input
            type="checkbox"
            className="size-4 accent-gold-dark"
            checked={inStockOnly}
            onChange={(e) => setParam('stock', e.target.checked ? '1' : undefined)}
          />
          {t('products.inStockOnly')}
        </label>
      </div>

      <div className="mt-8" aria-live="polite">
        {products.isPending ? (
          <LoadingBlock />
        ) : products.isError ? (
          <ErrorBlock onRetry={() => void products.refetch()} />
        ) : products.data.length === 0 ? (
          <EmptyState icon={PackageSearch} title={t('products.emptyTitle')} description={t('products.emptyBody')} />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted">{t('products.resultCount', { n: formatNumber(products.data.length, lang) })}</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.data.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
