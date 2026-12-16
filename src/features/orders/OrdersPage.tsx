import { useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Segmented } from '@/components/ui/Segmented';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format';
import { ServiceError } from '@/services/contracts/errors';
import type { Order, OrderStatus } from '@/services/contracts/orders';
import { useOrders, useUpdateOrderStatus } from './hooks';
import { OrderDetailsDialog, ReasonDialog } from './OrderDialogs';

type Group = 'pending' | 'active' | 'completed' | 'closed' | 'all';
const GROUPS: Record<Group, OrderStatus[] | null> = {
  pending: ['pending'],
  active: ['confirmed', 'ready', 'dispatched'],
  completed: ['completed'],
  closed: ['rejected', 'cancelled'],
  all: null,
};

interface Action {
  key: 'confirm' | 'reject' | 'ready' | 'dispatch' | 'complete' | 'cancel';
  to: OrderStatus;
  primary?: boolean;
  reason?: 'reject' | 'cancel';
}
const ACTIONS: Record<OrderStatus, Action[]> = {
  pending: [
    { key: 'confirm', to: 'confirmed', primary: true },
    { key: 'reject', to: 'rejected', reason: 'reject' },
  ],
  confirmed: [
    { key: 'ready', to: 'ready', primary: true },
    { key: 'dispatch', to: 'dispatched' },
    { key: 'cancel', to: 'cancelled', reason: 'cancel' },
  ],
  ready: [
    { key: 'complete', to: 'completed', primary: true },
    { key: 'dispatch', to: 'dispatched' },
    { key: 'cancel', to: 'cancelled', reason: 'cancel' },
  ],
  dispatched: [{ key: 'complete', to: 'completed', primary: true }],
  completed: [],
  rejected: [],
  cancelled: [],
};

export function OrdersPage() {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const orders = useOrders();
  const update = useUpdateOrderStatus();

  const [group, setGroup] = useState<Group>('pending');
  const [details, setDetails] = useState<Order | null>(null);
  const [reasonFor, setReasonFor] = useState<{ order: Order; mode: 'reject' | 'cancel' } | null>(null);
  const [error, setError] = useState<{ id: string; message: string } | null>(null);

  const all = orders.data ?? [];
  const inGroup = (g: Group) => all.filter((o) => !GROUPS[g] || GROUPS[g]!.includes(o.status));
  const rows = inGroup(group);

  async function run(order: Order, to: OrderStatus, reason?: string) {
    setError(null);
    try {
      await update.mutateAsync({ id: order.id, status: to, reason });
    } catch (e) {
      const stock = e instanceof ServiceError && e.message === 'insufficient_stock';
      setError({ id: order.id, message: t(stock ? 'orders.errors.insufficientStock' : 'orders.errors.failed') });
    }
  }

  return (
    <PageContainer title={t('orders.title')}>
      <Segmented<Group>
        value={group}
        onChange={setGroup}
        options={(Object.keys(GROUPS) as Group[]).map((g) => ({
          value: g,
          label: `${t(`orders.tabs.${g}`)} (${formatNumber(inGroup(g).length, lang)})`,
        }))}
      />

      <div className="mt-6">
        {orders.isLoading ? (
          <p aria-busy="true" className="text-muted">{t('common:loading')}</p>
        ) : orders.isError ? (
          <p role="alert" className="text-clay">{t('produce.errors.loadFailed')}</p>
        ) : rows.length === 0 ? (
          <Card>
            <EmptyState icon={ClipboardList} title={t('orders.empty')} />
          </Card>
        ) : (
          <ul className="space-y-4">
            {rows.map((o) => (
              <li key={o.id}>
                <Card className="space-y-3 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-semibold"><bdi>{localize(o.customerName)}</bdi></h2>
                      <p className="text-sm text-muted">{t('orders.requestedOn', { date: formatDateTime(o.createdAt, lang) })}</p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>

                  <ul className="text-sm">
                    {o.items.map((i) => (
                      <li key={i.productId}>
                        <bdi>{localize(i.name)}</bdi> · {formatNumber(i.quantity, lang, { maximumFractionDigits: 2 })} {t(`catalog:units.${i.unit}`)}
                      </li>
                    ))}
                  </ul>
                  {o.note && <p className="text-sm text-muted">{t('orders.note')}: <bdi>{o.note}</bdi></p>}
                  <p className="font-medium">{t('orders.total')}: {formatCurrency(o.total, lang)}</p>

                  {error?.id === o.id && <p role="alert" className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">{error.message}</p>}

                  <div className="flex flex-wrap gap-2">
                    {ACTIONS[o.status].map((a) => (
                      <Button
                        key={a.key}
                        size="sm"
                        variant={a.primary ? 'primary' : 'secondary'}
                        disabled={update.isPending}
                        onClick={() => (a.reason ? setReasonFor({ order: o, mode: a.reason }) : void run(o, a.to))}
                      >
                        {t(`orders.actions.${a.key}`)}
                      </Button>
                    ))}
                    <Button size="sm" variant="ghost" onClick={() => setDetails(o)}>
                      {t('orders.actions.details')}
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>

      {details && <OrderDetailsDialog order={details} onClose={() => setDetails(null)} />}
      {reasonFor && (
        <ReasonDialog
          order={reasonFor.order}
          mode={reasonFor.mode}
          onClose={() => setReasonFor(null)}
          onConfirm={(reason) => {
            const { order, mode } = reasonFor;
            setReasonFor(null);
            void run(order, mode === 'reject' ? 'rejected' : 'cancelled', reason);
          }}
        />
      )}
    </PageContainer>
  );
}
