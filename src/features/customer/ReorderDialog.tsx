import { useState, type FormEvent } from 'react';
import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, LinkButton } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatNumber } from '@/lib/format';
import type { CustomerOrder, ReorderResult } from '@/services/contracts/customer';
import { ContactConsentFields } from './ContactConsentFields';
import { useProfile, useReorder } from './hooks';
import { orderErrorCode } from './OrderRequestDialog';

/**
 * Re-requests an earlier order at today's prices. The service skips anything that is no longer
 * available and reports it, so the customer is told exactly what was left out.
 */
export function ReorderDialog({ order, onClose }: { order: CustomerOrder; onClose: () => void }) {
  const { t } = useTranslation(['customer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const reorder = useReorder();
  const profile = useProfile();

  const [share, setShare] = useState(false);
  const [phoneEdit, setPhoneEdit] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [result, setResult] = useState<ReorderResult | null>(null);
  const phone = phoneEdit ?? profile.data?.phone ?? '';

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorCode(null);
    try {
      setResult(await reorder.mutateAsync({ id: order.id, input: { contact: { share, phone: share ? phone.trim() : undefined } } }));
    } catch (err) {
      setErrorCode(orderErrorCode(err));
    }
  }

  const skippedList = (result?.skipped ?? []).length > 0 && (
    <div className="mt-4 rounded-lg bg-amber-soft px-3 py-2 text-start text-sm text-amber-ink">
      <p className="flex items-center gap-2 font-medium">
        <TriangleAlert size={16} aria-hidden="true" />
        {t('customer:reorder.skippedTitle')}
      </p>
      <ul className="mt-1 list-disc ps-5">
        {result!.skipped.map((s, i) => (
          <li key={i}>
            <bdi>{localize(s.name)}</bdi>: {t(`customer:reorder.reason.${s.reason}`)}
          </li>
        ))}
      </ul>
    </div>
  );

  if (result) {
    return (
      <Dialog title={t('customer:reorder.title')} onClose={onClose}>
        <div className="text-center">
          {result.order ? (
            <>
              <CircleCheck size={40} className="mx-auto text-palm" aria-hidden="true" />
              <p className="mt-3">{t('customer:reorder.done', { farm: localize(result.order.farm.name) })}</p>
            </>
          ) : (
            <>
              <TriangleAlert size={40} className="mx-auto text-amber-ink" aria-hidden="true" />
              <p className="mt-3">{t('customer:reorder.nothing')}</p>
            </>
          )}
          {skippedList}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {result.order && (
              <LinkButton to="/customer/orders" onClick={onClose}>
                {t('customer:order.viewOrders')}
              </LinkButton>
            )}
            <Button variant="secondary" onClick={onClose}>
              {t('common:actions.close')}
            </Button>
          </div>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title={t('customer:reorder.title')} onClose={onClose}>
      <form onSubmit={(e) => void onSubmit(e)} className="space-y-4" noValidate>
        <p className="text-sm">{t('customer:reorder.intro', { farm: localize(order.farm.name) })}</p>
        <ul className="rounded-lg border border-line p-3 text-sm">
          {order.items.map((i) => (
            <li key={i.productId}>
              <bdi>{localize(i.name)}</bdi> · {formatNumber(i.quantity, lang, { maximumFractionDigits: 2 })} {t(`catalog:units.${i.unit}`)}
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">{t('customer:reorder.prices')}</p>
        <ContactConsentFields
          share={share}
          phone={phone}
          onShare={setShare}
          onPhone={setPhoneEdit}
          error={errorCode === 'invalid_phone' ? t('customer:order.errors.invalid_phone') : undefined}
        />
        {errorCode && errorCode !== 'invalid_phone' && (
          <p role="alert" className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
            {t(`customer:order.errors.${errorCode}`)}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" disabled={reorder.isPending}>
            {t('customer:reorder.submit')}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
