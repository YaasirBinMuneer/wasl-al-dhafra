import { useState } from 'react';
import { Boxes, Eye, EyeOff, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { AvailabilityBadge } from '@/components/shared/AvailabilityBadge';
import { ProductThumb } from '@/components/shared/ProductThumb';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/Field';
import { useLang, useLocalized } from '@/i18n/hooks';
import { cn } from '@/lib/cn';
import { formatDate, formatDateTime, formatNumber } from '@/lib/format';
import { getAvailability } from '@/lib/inventory';
import type { Product } from '@/services/contracts/catalog';
import { useMovements, useProductMutations, useProducts } from '@/features/produce/hooks';
import { AdjustStockDialog } from './AdjustStockDialog';

type Tab = 'stock' | 'history';
type Filter = 'all' | 'low' | 'out';

const th = 'px-4 py-3 text-start font-medium';
const td = 'px-4 py-3 align-middle';

function Segmented<T extends string>({
  value, options, onChange,
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'h-9 rounded-full border px-4 text-sm font-medium transition-colors',
            value === o.value ? 'border-gold-dark bg-gold-soft text-gold-deeper' : 'border-line text-muted hover:bg-gold-soft/60',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function InventoryPage() {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const products = useProducts();
  const { setAvailability } = useProductMutations();

  const [tab, setTab] = useState<Tab>('stock');
  const [filter, setFilter] = useState<Filter>('all');
  const [adjusting, setAdjusting] = useState<Product | null>(null);

  const all = products.data ?? [];
  const tracked = all.filter((p) => !p.archived);
  const rows = tracked.filter((p) => filter === 'all' || getAvailability(p) === filter);
  const count = (f: Filter) => tracked.filter((p) => f === 'all' || getAvailability(p) === f).length;
  const fmt = (n: number) => formatNumber(n, lang, { maximumFractionDigits: 2 });

  return (
    <PageContainer title={t('inventory.title')}>
      <Segmented<Tab>
        value={tab}
        onChange={setTab}
        options={[
          { value: 'stock', label: t('inventory.tabs.stock') },
          { value: 'history', label: t('inventory.tabs.history') },
        ]}
      />

      <div className="mt-6">
        {products.isLoading ? (
          <p aria-busy="true" className="text-muted">
            {t('common:loading')}
          </p>
        ) : products.isError ? (
          <p role="alert" className="text-clay">
            {t('produce.errors.loadFailed')}
          </p>
        ) : tab === 'history' ? (
          <MovementHistory products={all} />
        ) : tracked.length === 0 ? (
          <Card>
            <EmptyState icon={Boxes} title={t('inventory.empty.title')} description={t('inventory.empty.body')} />
          </Card>
        ) : (
          <>
            <Segmented<Filter>
              value={filter}
              onChange={setFilter}
              options={(['all', 'low', 'out'] as const).map((f) => ({
                value: f,
                label: `${t(`inventory.filters.${f}`)} (${formatNumber(count(f), lang)})`,
              }))}
            />
            <Card className="mt-4 overflow-x-auto p-0">
              {rows.length === 0 ? (
                <p className="p-6 text-center text-muted">{t('inventory.empty.noMatch')}</p>
              ) : (
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="border-b border-line text-muted">
                    <tr>
                      <th className={th}>{t('inventory.columns.product')}</th>
                      <th className={th}>{t('inventory.columns.quantity')}</th>
                      <th className={th}>{t('inventory.columns.status')}</th>
                      <th className={th}>{t('inventory.columns.updated')}</th>
                      <th className={th}>{t('inventory.columns.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {rows.map((p) => (
                      <tr key={p.id}>
                        <td className={td}>
                          <div className="flex items-center gap-3">
                            <ProductThumb product={p} className="size-10 shrink-0" />
                            <bdi className="font-medium">{localize(p.name)}</bdi>
                          </div>
                        </td>
                        <td className={td}>
                          {fmt(p.quantity)} {t(`catalog:units.${p.unit}`)}
                        </td>
                        <td className={td}>
                          <AvailabilityBadge product={p} />
                        </td>
                        <td className={cn(td, 'text-muted')}>{formatDate(p.updatedAt, lang)}</td>
                        <td className={td}>
                          <div className="flex flex-wrap gap-2">
                            <Button variant="secondary" size="sm" onClick={() => setAdjusting(p)}>
                              <SlidersHorizontal size={16} aria-hidden="true" />
                              {t('inventory.adjust')}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={setAvailability.isPending}
                              onClick={() => setAvailability.mutate({ id: p.id, isAvailable: !p.isAvailable })}
                            >
                              {p.isAvailable ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                              {p.isAvailable ? t('inventory.markUnavailable') : t('inventory.markAvailable')}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </>
        )}
      </div>

      {adjusting && <AdjustStockDialog product={adjusting} onClose={() => setAdjusting(null)} />}
    </PageContainer>
  );
}

function MovementHistory({ products }: { products: Product[] }) {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const [productId, setProductId] = useState('');
  const [limit, setLimit] = useState(25);
  const movements = useMovements(productId || undefined);

  const names = new Map(products.map((p) => [p.id, localize(p.name)]));
  const all = movements.data ?? [];
  const rows = all.slice(0, limit);

  return (
    <div className="space-y-4">
      <Select
        value={productId}
        onChange={(e) => {
          setProductId(e.target.value);
          setLimit(25);
        }}
        aria-label={t('inventory.columns.product')}
        className="w-auto min-w-52"
      >
        <option value="">{t('inventory.allProducts')}</option>
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            {localize(p.name)}
          </option>
        ))}
      </Select>

      <Card className="overflow-x-auto p-0">
        {movements.isLoading ? (
          <p aria-busy="true" className="p-6 text-muted">
            {t('common:loading')}
          </p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-center text-muted">{t('inventory.noMovements')}</p>
        ) : (
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className={th}>{t('inventory.columns.date')}</th>
                <th className={th}>{t('inventory.columns.product')}</th>
                <th className={th}>{t('inventory.columns.change')}</th>
                <th className={th}>{t('inventory.columns.after')}</th>
                <th className={th}>{t('inventory.columns.reason')}</th>
                <th className={th}>{t('inventory.columns.note')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((m) => (
                <tr key={m.id}>
                  <td className={cn(td, 'whitespace-nowrap text-muted')}>{formatDateTime(m.createdAt, lang)}</td>
                  <td className={td}>
                    <bdi>{names.get(m.productId) ?? ''}</bdi>
                  </td>
                  <td className={cn(td, 'font-medium', m.delta >= 0 ? 'text-palm' : 'text-clay')}>
                    <bdi dir="ltr">{formatNumber(m.delta, lang, { signDisplay: 'exceptZero', maximumFractionDigits: 2 })}</bdi>
                  </td>
                  <td className={td}>{formatNumber(m.quantityAfter, lang, { maximumFractionDigits: 2 })}</td>
                  <td className={td}>{t(`inventory.reasons.${m.reason}`)}</td>
                  <td className={cn(td, 'text-muted')}>{m.note ? <bdi>{m.note}</bdi> : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {all.length > limit && (
        <Button variant="secondary" onClick={() => setLimit((n) => n + 25)}>
          {t('inventory.showMore')}
        </Button>
      )}
    </div>
  );
}
