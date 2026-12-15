import { useMemo, useState } from 'react';
import { Archive, ArchiveRestore, Pencil, Plus, QrCode, Search, Wheat } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { AvailabilityBadge } from '@/components/shared/AvailabilityBadge';
import { ProductThumb } from '@/components/shared/ProductThumb';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatCurrency, formatSeason } from '@/lib/format';
import { PRODUCT_CATEGORIES, type Product, type ProductCategory } from '@/services/contracts/catalog';
import { useProductMutations, useProducts } from './hooks';
import { ProductFormDialog } from './ProductFormDialog';
import { QrDialog } from './QrDialog';

type StatusFilter = 'active' | 'archived' | 'all';

export function ProducePage() {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const products = useProducts();
  const { setArchived } = useProductMutations();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('active');
  const [category, setCategory] = useState<ProductCategory | 'all'>('all');
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [qrFor, setQrFor] = useState<Product | null>(null);

  const all = products.data ?? [];
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((p) => {
      if (status === 'active' && p.archived) return false;
      if (status === 'archived' && !p.archived) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return [p.name.en, p.name.ar, p.variety.en, p.variety.ar].join(' ').toLowerCase().includes(q);
    });
  }, [all, query, status, category]);

  return (
    <PageContainer
      title={t('produce.title')}
      actions={
        <Button onClick={() => setEditing('new')}>
          <Plus size={18} aria-hidden="true" />
          {t('produce.add')}
        </Button>
      }
    >
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-52 flex-1">
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('produce.search')}
            aria-label={t('produce.search')}
            className="ps-10"
          />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} aria-label={t('produce.filters.status')} className="w-auto">
          <option value="active">{t('produce.filters.active')}</option>
          <option value="archived">{t('produce.filters.archived')}</option>
          <option value="all">{t('produce.filters.all')}</option>
        </Select>
        <Select
          value={category}
          onChange={(e) => setCategory(e.target.value as ProductCategory | 'all')}
          aria-label={t('produce.filters.category')}
          className="w-auto"
        >
          <option value="all">{t('produce.filters.allCategories')}</option>
          {PRODUCT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t(`catalog:categories.${c}`)}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-6">
        {products.isLoading ? (
          <p aria-busy="true" className="text-muted">
            {t('common:loading')}
          </p>
        ) : products.isError ? (
          <p role="alert" className="text-clay">
            {t('produce.errors.loadFailed')}
          </p>
        ) : visible.length === 0 ? (
          <Card>
            {all.length === 0 ? (
              <EmptyState
                icon={Wheat}
                title={t('produce.empty.title')}
                description={t('produce.empty.body')}
                action={<Button onClick={() => setEditing('new')}>{t('produce.add')}</Button>}
              />
            ) : (
              <EmptyState icon={Search} title={t('produce.empty.noMatchTitle')} description={t('produce.empty.noMatchBody')} />
            )}
          </Card>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((p) => {
              const variety = localize(p.variety);
              return (
                <li key={p.id}>
                  <Card className="flex h-full flex-col gap-4 p-4">
                    <div className="flex gap-3">
                      <ProductThumb product={p} className="size-16 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <h2 className="truncate font-semibold">
                          <bdi>{localize(p.name)}</bdi>
                        </h2>
                        {variety && (
                          <p className="truncate text-sm text-muted">
                            <bdi>{variety}</bdi>
                          </p>
                        )}
                        <p className="mt-1 text-sm">
                          {formatCurrency(p.price, lang)} / {t(`catalog:units.${p.unit}`)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {p.archived ? <Badge>{t('produce.card.archivedBadge')}</Badge> : <AvailabilityBadge product={p} />}
                      <Badge tone="gold">{t(`catalog:categories.${p.category}`)}</Badge>
                    </div>
                    <p className="text-sm text-muted">
                      {t('produce.card.season')}: {formatSeason(p.seasonMonths, lang, t('catalog:yearRound'))}
                    </p>
                    <div className="mt-auto flex flex-wrap gap-2">
                      <Button variant="secondary" size="sm" onClick={() => setEditing(p)}>
                        <Pencil size={16} aria-hidden="true" />
                        {t('produce.card.edit')}
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setQrFor(p)}>
                        <QrCode size={16} aria-hidden="true" />
                        {t('produce.card.qr')}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={setArchived.isPending}
                        onClick={() => setArchived.mutate({ id: p.id, archived: !p.archived })}
                      >
                        {p.archived ? <ArchiveRestore size={16} aria-hidden="true" /> : <Archive size={16} aria-hidden="true" />}
                        {p.archived ? t('produce.card.restore') : t('produce.card.archive')}
                      </Button>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {editing && <ProductFormDialog product={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {qrFor && <QrDialog product={qrFor} onClose={() => setQrFor(null)} />}
    </PageContainer>
  );
}
