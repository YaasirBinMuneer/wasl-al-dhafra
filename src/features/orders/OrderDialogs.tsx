import { useState } from 'react';
import { Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field, Textarea } from '@/components/ui/Field';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format';
import type { Order } from '@/services/contracts/orders';

export function ReasonDialog({
  order, mode, onClose, onConfirm,
}: {
  order: Order;
  mode: 'reject' | 'cancel';
  onClose: () => void;
  onConfirm: (reason?: string) => void;
}) {
  const { t } = useTranslation(['farmer', 'common']);
  const localize = useLocalized();
  const [reason, setReason] = useState('');
  const reject = mode === 'reject';

  return (
    <Dialog title={`${t(reject ? 'orders.dialog.rejectTitle' : 'orders.dialog.cancelTitle')}: ${localize(order.customerName)}`} onClose={onClose}>
      <div className="space-y-4">
        {reject ? (
          <Field label={t('orders.dialog.reason')} htmlFor="reject-reason" hint={t('orders.dialog.reasonHint')}>
            <Textarea id="reject-reason" value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} />
          </Field>
        ) : (
          <p className="text-sm text-muted">{t('orders.dialog.cancelNote')}</p>
        )}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" onClick={onClose}>
            {t('orders.dialog.back')}
          </Button>
          <Button variant="danger" onClick={() => onConfirm(reject ? reason : undefined)}>
            {t(reject ? 'orders.dialog.confirmReject' : 'orders.dialog.confirmCancel')}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function OrderDetailsDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();

  return (
    <Dialog title={`${t('orders.details.title')}: ${localize(order.customerName)}`} onClose={onClose} size="lg">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <span className="text-sm text-muted">{t('orders.requestedOn', { date: formatDateTime(order.createdAt, lang) })}</span>
        </div>

        <section>
          <h3 className="mb-2 font-semibold">{t('orders.items')}</h3>
          <ul className="divide-y divide-line rounded-lg border border-line text-sm">
            {order.items.map((i) => (
              <li key={i.productId} className="flex items-center gap-3 px-3 py-2">
                <bdi className="flex-1 font-medium">{localize(i.name)}</bdi>
                <span className="text-muted">
                  {formatNumber(i.quantity, lang, { maximumFractionDigits: 2 })} {t(`catalog:units.${i.unit}`)} × {formatCurrency(i.unitPrice, lang)}
                </span>
                <span className="w-24 text-end">{formatCurrency(i.quantity * i.unitPrice, lang)}</span>
              </li>
            ))}
            <li className="flex justify-between px-3 py-2 font-semibold">
              <span>{t('orders.total')}</span>
              <span>{formatCurrency(order.total, lang)}</span>
            </li>
          </ul>
        </section>

        {order.note && (
          <section>
            <h3 className="font-semibold">{t('orders.note')}</h3>
            <p className="mt-1 text-sm text-muted"><bdi>{order.note}</bdi></p>
          </section>
        )}
        {order.rejectionReason && (
          <section>
            <h3 className="font-semibold">{t('orders.details.rejectionReason')}</h3>
            <p className="mt-1 text-sm text-muted"><bdi>{order.rejectionReason}</bdi></p>
          </section>
        )}

        <section>
          <h3 className="mb-1 font-semibold">{t('orders.details.contact')}</h3>
          {order.customerPhone ? (
            <a
              href={`tel:${order.customerPhone.replace(/\s/g, '')}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-gold-dark hover:underline"
            >
              <Phone size={16} aria-hidden="true" />
              {t('orders.details.call')}: <bdi dir="ltr">{order.customerPhone}</bdi>
            </a>
          ) : (
            <p className="text-sm text-muted">{t('orders.details.noContact')}</p>
          )}
        </section>

        <section>
          <h3 className="mb-2 font-semibold">{t('orders.details.history')}</h3>
          <ol className="space-y-2">
            {order.history.map((h, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <OrderStatusBadge status={h.status} />
                <span className="text-muted">{formatDateTime(h.at, lang)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Dialog>
  );
}
