import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, Boxes, ClipboardCheck, Clock, PackageCheck, Wheat } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { AvailabilityBadge } from '@/components/shared/AvailabilityBadge';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { useFarmUpdates } from '@/features/farm/hooks';
import { OrderVolumeChart, SalesTrendChart, ChartCard } from '@/features/analytics/charts';
import { useOverview } from '@/features/analytics/hooks';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatCurrency, formatDate, formatDateTime, formatNumber } from '@/lib/format';

function Section({ title, link, children }: { title: string; link?: { to: string; label: string }; children: ReactNode }) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        {link && (
          <Link to={link.to} className="text-sm font-medium text-gold-dark hover:underline">
            {link.label}
          </Link>
        )}
      </div>
      <div className="mt-3">{children}</div>
    </Card>
  );
}

export function OverviewPage() {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const overview = useOverview();
  const updates = useFarmUpdates();
  const n = (v: number) => formatNumber(v, lang);

  if (overview.isLoading) {
    return (
      <PageContainer title={t('overview.title')}>
        <p aria-busy="true" className="text-muted">
          {t('common:loading')}
        </p>
      </PageContainer>
    );
  }
  if (!overview.data) {
    return (
      <PageContainer title={t('overview.title')}>
        <p role="alert" className="text-clay">
          {t('produce.errors.loadFailed')}
        </p>
      </PageContainer>
    );
  }

  const { totals, salesByMonth, recentOrders, alerts, activity } = overview.data;

  return (
    <PageContainer title={t('overview.title')}>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard icon={Wheat} label={t('overview.kpis.products')} value={n(totals.listedProducts)} />
        <StatCard icon={Boxes} label={t('overview.kpis.inStock')} value={n(totals.inStockProducts)} />
        <StatCard icon={Clock} label={t('overview.kpis.pending')} value={n(totals.pendingOrders)} />
        <StatCard icon={ClipboardCheck} label={t('overview.kpis.confirmed')} value={n(totals.confirmedOrders)} />
        <StatCard icon={PackageCheck} label={t('overview.kpis.completed')} value={n(totals.completedOrders)} />
        <StatCard icon={Banknote} label={t('overview.kpis.sales')} value={formatCurrency(totals.totalSales, lang)} hint={t('overview.salesNote')} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ChartCard title={t('overview.salesTrend')}>
          <SalesTrendChart data={salesByMonth} />
        </ChartCard>
        <ChartCard title={t('overview.orderActivity')}>
          <OrderVolumeChart data={salesByMonth} />
        </ChartCard>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title={t('overview.alerts')} link={{ to: '/farmer/inventory', label: t('overview.viewAll') }}>
          {alerts.length === 0 && totals.pendingOrders === 0 ? (
            <p className="text-sm text-muted">{t('overview.noAlerts')}</p>
          ) : (
            <ul className="divide-y divide-line">
              {totals.pendingOrders > 0 && (
                <li className="py-2 text-sm">
                  <Link to="/farmer/orders" className="font-medium text-gold-dark hover:underline">
                    {t('overview.pendingAlert', { n: n(totals.pendingOrders) })}
                  </Link>
                </li>
              )}
              {alerts.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2 text-sm">
                  <bdi className="flex-1 truncate font-medium">{localize(p.name)}</bdi>
                  {p.quantity > 0 && p.isAvailable && (
                    <span className="text-muted">{t('overview.lowLeft', { qty: `${formatNumber(p.quantity, lang)} ${t(`catalog:units.${p.unit}`)}` })}</span>
                  )}
                  <AvailabilityBadge product={p} />
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title={t('overview.recentOrders')} link={{ to: '/farmer/orders', label: t('overview.viewAll') }}>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-muted">{t('overview.noOrders')}</p>
          ) : (
            <ul className="divide-y divide-line">
              {recentOrders.map((o) => (
                <li key={o.id} className="flex items-center gap-3 py-2 text-sm">
                  <div className="min-w-0 flex-1">
                    <bdi className="block truncate font-medium">{localize(o.customerName)}</bdi>
                    <span className="block truncate text-muted">
                      <bdi>{localize(o.items[0]?.name)}</bdi>
                      {o.items.length > 1 && ` ${t('orders.moreItems', { n: n(o.items.length - 1) })}`}
                    </span>
                  </div>
                  <span className="shrink-0">{formatCurrency(o.total, lang)}</span>
                  <OrderStatusBadge status={o.status} />
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title={t('overview.activity')}>
          {activity.length === 0 ? (
            <p className="text-sm text-muted">{t('overview.noOrders')}</p>
          ) : (
            <ul className="divide-y divide-line">
              {activity.map((a) => (
                <li key={`${a.orderId}-${a.status}`} className="py-2 text-sm">
                  <p>{t(`orders.events.${a.status}`, { name: localize(a.customerName) })}</p>
                  <p className="text-xs text-muted">{formatDateTime(a.at, lang)}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title={t('overview.updates')} link={{ to: '/farmer/farm', label: t('overview.viewAll') }}>
          {(updates.data ?? []).length === 0 ? (
            <p className="text-sm text-muted">{t('overview.noUpdates')}</p>
          ) : (
            <ul className="divide-y divide-line">
              {(updates.data ?? []).slice(0, 3).map((u) => (
                <li key={u.id} className="py-2 text-sm">
                  <bdi className="block font-medium">{localize(u.title)}</bdi>
                  <span className="text-xs text-muted">{formatDate(u.createdAt, lang)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </PageContainer>
  );
}
