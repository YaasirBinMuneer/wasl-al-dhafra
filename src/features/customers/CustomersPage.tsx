import { useState } from 'react';
import { Phone, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCustomers, useOrders } from '@/features/orders/hooks';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';
import type { CustomerSummary } from '@/services/contracts/orders';

function HistoryDialog({ customer, onClose }: { customer: CustomerSummary; onClose: () => void }) {
  const { t } = useTranslation(['farmer', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const orders = useOrders();
  const mine = (orders.data ?? []).filter((o) => o.customerId === customer.customerId);

  return (
    <Dialog title={`${t('customers.history')}: ${localize(customer.name)}`} onClose={onClose} size="lg">
      {customer.phone && (
        <a href={`tel:${customer.phone.replace(/\s/g, '')}`} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gold-dark hover:underline">
          <Phone size={16} aria-hidden="true" />
          {t('orders.details.call')}: <bdi dir="ltr">{customer.phone}</bdi>
        </a>
      )}
      {orders.isLoading ? (
        <p aria-busy="true" className="text-muted">{t('common:loading')}</p>
      ) : (
        <ul className="divide-y divide-line text-sm">
          {mine.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-muted">{formatDate(o.createdAt, lang)}</p>
                <p className="truncate"><bdi>{o.items.map((i) => localize(i.name)).join(' · ')}</bdi></p>
              </div>
              <span>{formatCurrency(o.total, lang)}</span>
              <OrderStatusBadge status={o.status} />
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}

export function CustomersPage() {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const customers = useCustomers();
  const [selected, setSelected] = useState<CustomerSummary | null>(null);
  const rows = customers.data ?? [];

  return (
    <PageContainer title={t('customers.title')}>
      <p className="-mt-3 mb-6 text-muted">{t('customers.intro')}</p>
      {customers.isLoading ? (
        <p aria-busy="true" className="text-muted">{t('common:loading')}</p>
      ) : customers.isError ? (
        <p role="alert" className="text-clay">{t('produce.errors.loadFailed')}</p>
      ) : rows.length === 0 ? (
        <Card>
          <EmptyState icon={Users} title={t('customers.empty.title')} description={t('customers.empty.body')} />
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((c) => (
            <li key={c.customerId}>
              <Card className="flex h-full flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold"><bdi>{localize(c.name)}</bdi></h2>
                  {c.orderCount >= 2 && <Badge tone="success">{t('customers.repeat')}</Badge>}
                </div>
                <dl className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <dt className="text-muted">{t('customers.orders')}</dt>
                    <dd className="font-medium">{formatNumber(c.orderCount, lang)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t('customers.spent')}</dt>
                    <dd className="font-medium">{formatCurrency(c.totalSpent, lang)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t('customers.last')}</dt>
                    <dd className="font-medium">{formatDate(c.lastOrderAt, lang)}</dd>
                  </div>
                </dl>
                {c.topProducts.length > 0 && (
                  <p className="text-sm text-muted">
                    {t('customers.often')}: <bdi>{c.topProducts.map((p) => localize(p.name)).join(' · ')}</bdi>
                  </p>
                )}
                <Button variant="secondary" size="sm" className="mt-auto self-start" onClick={() => setSelected(c)}>
                  {t('customers.view')}
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
      {selected && <HistoryDialog customer={selected} onClose={() => setSelected(null)} />}
    </PageContainer>
  );
}
