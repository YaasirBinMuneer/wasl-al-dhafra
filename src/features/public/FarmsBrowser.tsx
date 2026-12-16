import { useState } from 'react';
import { Sprout } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Field';
import { Segmented } from '@/components/ui/Segmented';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/services/contracts/catalog';
import { FarmCard } from './FarmCard';
import { usePublicFarms } from './hooks';
import { ErrorBlock, LoadingBlock } from './states';

type CategoryFilter = ProductCategory | 'all';

/** Search and category filter plus the farm grid. Reused by the public page and /customer/discover. */
export function FarmsBrowser() {
  const { t } = useTranslation(['public', 'catalog']);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const farms = usePublicFarms({ search, category: category === 'all' ? undefined : category });

  return (
    <div>
      <div className="space-y-4">
        <div className="max-w-md">
          <label htmlFor="farm-search" className="mb-1.5 block text-sm font-medium">
            {t('farms.searchLabel')}
          </label>
          <Input
            id="farm-search"
            type="search"
            value={search}
            placeholder={t('farms.searchPlaceholder')}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Segmented<CategoryFilter>
          value={category}
          onChange={setCategory}
          options={[
            { value: 'all', label: t('farms.allCategories') },
            ...PRODUCT_CATEGORIES.map((c) => ({ value: c, label: t(`catalog:categories.${c}`) })),
          ]}
        />
      </div>

      <div className="mt-8" aria-live="polite">
        {farms.isPending ? (
          <LoadingBlock />
        ) : farms.isError ? (
          <ErrorBlock onRetry={() => void farms.refetch()} />
        ) : farms.data.length === 0 ? (
          <EmptyState icon={Sprout} title={t('farms.emptyTitle')} description={t('farms.emptyBody')} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {farms.data.map((farm) => (
              <FarmCard key={farm.id} farm={farm} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
