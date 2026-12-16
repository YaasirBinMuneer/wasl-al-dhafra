import { useState } from 'react';
import { RotateCcw, ShoppingBasket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button, LinkButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Segmented } from '@/components/ui/Segmented';
import { ErrorBlock, LoadingBlock } from '@/features/public/states';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format';
import type { CustomerOrder } from '@/services/contracts/customer';
import type { OrderStatus } from '@/services/contracts/orders';
import { useCancelOrder, useCustomerOrders } from './hooks';
import { ReorderDialog } from './ReorderDialog';

type Group = 'active' | 'completed' | 'closed' | 'all';
const GROUPS: Record<Group, OrderStatus[] | null> = {
  active: ['pending', 'confirmed', 'ready', 'dispatched'],
  completed: ['completed'],
  closed: ['rejected', 'cancelled'],
  all: null,
};

export function CustomerOrdersPage() {
  const { t } = useTranslation(['customer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const orders = useCustomerOrders();
  const cancel = useCancelOrder();

  const [group, setGroup] = useState<Group>('active');
  const [cancelling, setCancelling] = useState<CustomerOrder | null>(null);
  const [reordering, setReordering] = useState<CustomerOrder | null>(null);
  const [cancelFailed, setCancelFailed] = useState(false);

  const all = orders.data ?? [];
  const inGroup = (g: Group) => all.filter((o) => !GROUPS[g] || GROUPS[g]!.includes(o.status));
  const rows = inGroup(group);

  async function confirmCancel() {
    if (!cancelling) return;
    setCancelFailed(false);
    try {
      await cancel.mutateAsync(cancelling.id);
      setCancelling(null);
    } catch {
      setCancelFailed(true);
    }
  }

  return (
    <PageContainer title={t('customer:orders.title')}>
      <p className="mb-5 max-w-2xl text-muted">{t('customer:orders.intro')}</p>

      <Segmented<Group>
        value={group}
        onChange={setGroup}
        options={(Object.keys(GROUPS) as Group[]).map((g) => ({
          value: g,
          label: `${t(`customer:orders.tabs.${g}`)} (${formatNumber(inGroup(g).length, lang)})`,
        }))}
      />

      <div className="mt-6" aria-live="polite">
        {orders.isPending ? (
          <LoadingBlock />
        ) : orders.isError ? (
          <ErrorBlock onRetry={() => void orders.refetch()} />
        ) : rows.length === 0 ? (
          <Card>
            <EmptyState
              icon={ShoppingBasket}
              title={t('customer:orders.emptyTitle')}
              description={t('customer:orders.emptyBody')}
              action={<LinkButton to="/customer/products">{t('customer:orders.browse')}</LinkButton>}
            />
          </Card>
        ) : (
          <ul className="space-y-4">
            {rows.map((o) => (
              <li key={o.id}>
                <Card className="space-y-3 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-semibold">
                        {o.farm.slug ? (
                          <Link to={`/farms/${o.farm.slug}`} className="hover:underline">
                            <bdi>{localize(o.farm.name)}</bdi>
                          </Link>
                        ) : (
                          <bdi>{localize(o.farm.name) || t('customer:orders.farmUnavailable')}</bdi>
                        )}
                      </h2>
                      <p className="text-sm text-muted">{t('customer:orders.requestedOn', { date: formatDateTime(o.createdAt, lang) })}</p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>

                  <p className="text-sm">{t(`customer:orders.hint.${o.status}`)}</p>
                  {o.status === 'rejected' && o.rejectionReason && (
                    <p className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
                      {t('customer:orders.rejectionReason')}: <bdi>{o.rejectionReason}</bdi>
                    </p>
                  )}

                  <ul className="divide-y divide-line rounded-lg border border-line text-sm">
                    {o.items.map((i) => (
                      <li key={i.productId} className="flex items-baseline justify-between gap-3 px-3 py-2">
                        <span>
                          <bdi>{localize(i.name)}</bdi> · {formatNumber(i.quantity, lang, { maximumFractionDigits: 2 })} {t(`catalog:units.${i.unit}`)}
                        </span>
                        <bdi className="text-muted">{formatCurrency(i.unitPrice * i.quantity, lang)}</bdi>
                      </li>
                    ))}
                  </ul>
                  {o.note && (
                    <p className="text-sm text-muted">
                      {t('customer:orders.note')}: <bdi>{o.note}</bdi>
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">
                      {t('customer:orders.total')}: <bdi>{formatCurrency(o.total, lang)}</bdi>
                    </p>
                    {o.sharedContact && <Badge tone="gold">{t('customer:orders.phoneShared')}</Badge>}
                  </div>

                  <details className="text-sm">
                    <summary className="cursor-pointer font-medium text-gold-dark">{t('customer:orders.progress')}</summary>
                    <ol className="mt-2 space-y-1 border-s border-line ps-4">
                      {o.history.map((h, i) => (
                        <li key={i}>
                          {t(`catalog:orderStatus.${h.status}`)} <span className="text-muted">· {formatDateTime(h.at, lang)}</span>
                        </li>
                      ))}
                    </ol>
                  </details>

                  <div className="flex flex-wrap gap-2">
                    {o.status === 'pending' && (
                      <Button size="sm" variant="secondary" onClick={() => { setCancelFailed(false); setCancelling(o); }}>
                        {t('customer:orders.cancel')}
                      </Button>
                    )}
                    {o.farm.slug && (
                      <Button size="sm" variant={o.status === 'completed' ? 'primary' : 'secondary'} onClick={() => setReordering(o)}>
                        <RotateCcw size={15} className="rtl:-scale-x-100" aria-hidden="true" />
                        {t('customer:orders.reorder')}
                      </Button>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>

      {cancelling && (
        <Dialog title={t('customer:orders.cancelTitle')} onClose={() => setCancelling(null)}>
          <p>{t('customer:orders.cancelBody', { farm: localize(cancelling.farm.name) })}</p>
          {cancelFailed && (
            <p role="alert" className="mt-3 rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
              {t('customer:orders.cancelFailed')}
            </p>
          )}
          <div className="mt-5 flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="secondary" onClick={() => setCancelling(null)}>
              {t('customer:orders.keep')}
            </Button>
            <Button variant="danger" disabled={cancel.isPending} onClick={() => void confirmCancel()}>
              {t('customer:orders.cancelConfirm')}
            </Button>
          </div>
        </Dialog>
      )}
      {reordering && <ReorderDialog order={reordering} onClose={() => setReordering(null)} />}
    </PageContainer>
  );
}
