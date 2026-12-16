import { useState, type FormEvent } from 'react';
import { CircleCheck, Minus, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, LinkButton } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input, Textarea } from '@/components/ui/Field';
import { ContactConsentFields } from '@/features/customer/ContactConsentFields';
import { useCreateOrder, useProfile } from '@/features/customer/hooks';
import { orderErrorCode } from '@/features/customer/OrderRequestDialog';
import { usePriceLabel } from '@/features/public/ProductCard';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatCurrency } from '@/lib/format';
import { isValidQuantity, quantityStep } from '@/lib/quantity';
import type { CustomerOrder } from '@/services/contracts/customer';
import { CART_MAX_QUANTITY, useCart } from './CartContext';

/** The cart as one order request: review quantities, add a note, send to the farm. */
export function CartDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation(['customer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const priceLabel = usePriceLabel();
  const cart = useCart();
  const profile = useProfile();
  const create = useCreateOrder();

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');
  const [share, setShare] = useState(false);
  const [phoneEdit, setPhoneEdit] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [sent, setSent] = useState<CustomerOrder | null>(null);

  const phone = phoneEdit ?? profile.data?.phone ?? '';
  // What the customer sees (including half-typed values) decides whether they can send.
  const shownQty = (productId: string, stored: number) => (productId in drafts ? Number(drafts[productId]) : stored);
  const allValid = cart.items.length > 0 && cart.items.every((i) => isValidQuantity(i.unit, shownQty(i.productId, i.quantity)));
  const farmName = cart.farm ? localize(cart.farm.name) : '';

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!allValid) return;
    setErrorCode(null);
    try {
      const order = await create.mutateAsync({
        lines: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        note: note.trim() || undefined,
        contact: { share, phone: share ? phone.trim() : undefined },
      });
      cart.clear();
      setSent(order);
    } catch (err) {
      setErrorCode(orderErrorCode(err));
    }
  }

  if (sent) {
    return (
      <Dialog title={t('customer:order.sentTitle')} onClose={onClose}>
        <div className="flex flex-col items-center text-center">
          <CircleCheck size={40} className="text-palm" aria-hidden="true" />
          <p className="mt-3">{t('customer:order.sentBody', { farm: localize(sent.farm.name) })}</p>
          <p className="mt-2 text-sm text-muted">{t('customer:order.sentNote')}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <LinkButton to="/customer/orders" onClick={onClose}>
              {t('customer:order.viewOrders')}
            </LinkButton>
            <Button variant="secondary" onClick={onClose}>
              {t('common:actions.close')}
            </Button>
          </div>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title={t('customer:cart.title')} onClose={onClose} size="lg">
      {cart.items.length === 0 ? (
        <div className="py-6 text-center">
          <p className="font-medium">{t('customer:cart.empty')}</p>
          <p className="mt-1 text-sm text-muted">{t('customer:cart.emptyBody')}</p>
          <LinkButton to="/customer/products" className="mt-5" onClick={onClose}>
            {t('customer:cart.browse')}
          </LinkButton>
        </div>
      ) : (
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-5" noValidate>
          <div>
            <p className="text-sm text-muted">{t('customer:cart.fromFarm', { farm: farmName })}</p>
          </div>

          <ul className="divide-y divide-line rounded-lg border border-line">
            {cart.items.map((i) => {
              const unit = t(`catalog:units.${i.unit}`);
              const name = localize(i.name);
              const qty = shownQty(i.productId, i.quantity);
              const valid = isValidQuantity(i.unit, qty);
              const step = quantityStep(i.unit);
              return (
                <li key={i.productId} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      <bdi>{name}</bdi>
                    </p>
                    <bdi className="block whitespace-nowrap text-sm text-muted">{priceLabel(i)}</bdi>
                    {!valid && (
                      <p role="alert" className="text-sm text-clay">
                        {t(step === 1 ? 'customer:order.wholeOnly' : 'customer:order.halvesOnly')}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={t('customer:cart.decrease', { name })}
                      onClick={() => cart.setQuantity(i.productId, i.quantity - step)}
                      className="inline-flex size-10 items-center justify-center rounded-lg border border-line hover:bg-gold-soft"
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <Input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step={step}
                      aria-label={t('customer:cart.quantity', { name })}
                      aria-invalid={!valid}
                      value={productIdDraftValue(drafts, i.productId, i.quantity)}
                      className="w-24 text-center"
                      onChange={(e) => {
                        const raw = e.target.value;
                        setDrafts((d) => ({ ...d, [i.productId]: raw }));
                        const n = Number(raw);
                        if (isValidQuantity(i.unit, n)) cart.setQuantity(i.productId, Math.min(CART_MAX_QUANTITY, n));
                      }}
                      onBlur={() =>
                        setDrafts((d) => {
                          const next = { ...d };
                          delete next[i.productId];
                          return next;
                        })
                      }
                    />
                    <span className="w-12 text-sm text-muted">{unit}</span>
                    <button
                      type="button"
                      aria-label={t('customer:cart.increase', { name })}
                      onClick={() => cart.setQuantity(i.productId, Math.min(CART_MAX_QUANTITY, i.quantity + step))}
                      className="inline-flex size-10 items-center justify-center rounded-lg border border-line hover:bg-gold-soft"
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={t('customer:cart.remove', { name })}
                      onClick={() => cart.remove(i.productId)}
                      className="ms-1 inline-flex size-10 items-center justify-center rounded-lg text-clay hover:bg-clay-soft"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div>
            <label htmlFor="order-note" className="mb-1.5 block text-sm font-medium">
              {t('customer:order.note')}
            </label>
            <Textarea id="order-note" value={note} maxLength={300} placeholder={t('customer:order.notePlaceholder')} onChange={(e) => setNote(e.target.value)} />
          </div>

          <ContactConsentFields
            share={share}
            phone={phone}
            onShare={setShare}
            onPhone={setPhoneEdit}
            error={errorCode === 'invalid_phone' ? t('customer:order.errors.invalid_phone') : undefined}
          />

          <div className="rounded-lg bg-gold-soft px-3 py-2 text-sm text-gold-deeper">{t('customer:order.noPayment')}</div>

          <p className="flex items-baseline justify-between font-semibold">
            <span>{t('customer:order.estimatedTotal')}</span>
            <span>{formatCurrency(cart.total, lang)}</span>
          </p>

          {errorCode && errorCode !== 'invalid_phone' && (
            <p role="alert" className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
              {t(`customer:order.errors.${errorCode}`)}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="secondary" onClick={onClose}>
              {t('common:actions.cancel')}
            </Button>
            <Button type="submit" disabled={!allValid || create.isPending}>
              {t('customer:order.submit')}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

/** The value shown in a quantity box: the half-typed draft if there is one, else the stored amount. */
function productIdDraftValue(drafts: Record<string, string>, productId: string, stored: number): string {
  return productId in drafts ? drafts[productId] : String(stored);
}
