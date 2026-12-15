import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { Card } from '@/components/ui/Card';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatCurrency, formatNumber } from '@/lib/format';
import type { OrderStatus } from '@/services/contracts/orders';
import { ChartCard, InventoryMovementChart, OrderVolumeChart, RankedBars, SalesTrendChart } from './charts';
import { useAnalytics } from './hooks';

export function AnalyticsPage() {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const analytics = useAnalytics();

  if (analytics.isLoading) {
    return (
      <PageContainer title={t('analytics.title')}>
        <p aria-busy="true" className="text-muted">{t('common:loading')}</p>
      </PageContainer>
    );
  }
  if (!analytics.data) {
    return (
      <PageContainer title={t('analytics.title')}>
        <p role="alert" className="text-clay">{t('produce.errors.loadFailed')}</p>
      </PageContainer>
    );
  }

  const a = analytics.data;
  const n = (v: number) => formatNumber(v, lang, { maximumFractionDigits: 2 });
  const noData = <p className="text-sm text-muted">{t('analytics.noData')}</p>;

  return (
    <PageContainer title={t('analytics.title')}>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title={t('analytics.sales')} note={t('analytics.salesNote')}>
          <SalesTrendChart data={a.salesByMonth} />
        </ChartCard>
        <ChartCard title={t('analytics.volume')} note={t('analytics.volumeNote')}>
          <OrderVolumeChart data={a.salesByMonth} />
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold">{t('analytics.topProducts')}</h2>
          {a.topProducts.length === 0 ? noData : (
            <RankedBars
              rows={a.topProducts.map((p) => ({
                key: p.productId,
                label: localize(p.name),
                value: p.revenue,
                display: formatCurrency(p.revenue, lang),
                sub: t('analytics.sold', { qty: `${n(p.quantity)} ${t(`catalog:units.${p.unit}`)}` }),
              }))}
            />
          )}
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold">{t('analytics.byCategory')}</h2>
          {a.byCategory.length === 0 ? noData : (
            <RankedBars
              rows={a.byCategory.map((c) => ({
                key: c.category,
                label: t(`catalog:categories.${c.category}`),
                value: c.revenue,
                display: formatCurrency(c.revenue, lang),
              }))}
            />
          )}
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">{t('analytics.repeat')}</h2>
          {a.customers.total === 0 ? <div className="mt-3">{noData}</div> : (
            <>
              <p className="mt-3 text-3xl font-semibold">{formatNumber(a.customers.repeat, lang)}</p>
              <p className="mt-1 text-sm text-muted">
                {t('analytics.repeatBody', { repeat: formatNumber(a.customers.repeat, lang), total: formatNumber(a.customers.total, lang) })}
              </p>
            </>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">{t('analytics.byStatus')}</h2>
          <ul className="space-y-2 text-sm">
            {(Object.keys(a.byStatus) as OrderStatus[]).map((s) => (
              <li key={s} className="flex items-center justify-between">
                <OrderStatusBadge status={s} />
                <span className="font-medium">{formatNumber(a.byStatus[s], lang)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-4">
        <ChartCard title={t('analytics.inventory')} note={t('analytics.inventoryNote')}>
          <InventoryMovementChart data={a.inventoryByWeek} addedLabel={t('analytics.added')} removedLabel={t('analytics.removed')} />
        </ChartCard>
      </div>
    </PageContainer>
  );
}
