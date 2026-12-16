import { useState } from 'react';
import { Minus, Plus, ShoppingBasket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatNumber } from '@/lib/format';
import { isValidQuantity, quantityStep } from '@/lib/quantity';
import type { PublicFarmRef, PublicProduct } from '@/services/contracts/public';
import { CART_MAX_QUANTITY, useCart, type AddResult } from './CartContext';
import { CartDialog } from './CartDialog';

const stepBtn = 'inline-flex size-11 items-center justify-center rounded-lg border border-line bg-surface hover:bg-gold-soft disabled:opacity-40';

/** Quantity picker and "Add to cart" for one product on a product or QR page. */
export function AddToCartControl({ product, disabled = false }: { product: PublicProduct; disabled?: boolean }) {
  const { t } = useTranslation(['customer', 'catalog']);
  const lang = useLang();
  const localize = useLocalized();
  const cart = useCart();
  const [qty, setQty] = useState(1);
  const [result, setResult] = useState<AddResult | 'replaced' | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const step = quantityStep(product.unit);
  const unit = t(`catalog:units.${product.unit}`);
  const name = localize(product.name);
  const inCart = cart.quantityOf(product.id);
  const valid = isValidQuantity(product.unit, qty);
  const otherFarm = cart.farm !== null && cart.farm.id !== product.farm.id;

  function bump(direction: 1 | -1) {
    setResult(null);
    setQty((q) => Math.min(CART_MAX_QUANTITY, Math.max(step, Math.round((q + direction * step) * 100) / 100)));
  }

  function add() {
    if (!valid || disabled) return;
    setResult(cart.add(product, qty));
  }

  function startNewCart() {
    cart.replaceWith(product, qty);
    setResult('replaced');
  }

  return (
    <div className="w-full space-y-3 sm:w-auto">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={stepBtn} aria-label={t('customer:cart.decrease', { name })} disabled={disabled} onClick={() => bump(-1)}>
          <Minus size={18} aria-hidden="true" />
        </button>
        <Input
          type="number"
          inputMode="decimal"
          min="0"
          step={step}
          aria-label={t('customer:cart.quantity', { name })}
          aria-invalid={!valid}
          disabled={disabled}
          value={String(qty)}
          className="h-11 w-20 text-center"
          onChange={(e) => {
            setResult(null);
            const n = Number(e.target.value);
            setQty(Number.isFinite(n) ? n : 0);
          }}
        />
        <span className="min-w-12 text-sm text-muted">{unit}</span>
        <button type="button" className={stepBtn} aria-label={t('customer:cart.increase', { name })} disabled={disabled} onClick={() => bump(1)}>
          <Plus size={18} aria-hidden="true" />
        </button>
        <Button size="lg" disabled={disabled || !valid} onClick={add}>
          <ShoppingBasket size={18} aria-hidden="true" />
          {t('customer:cart.add')}
        </Button>
      </div>

      {!valid && (
        <p role="alert" className="text-sm text-clay">
          {t(step === 1 ? 'customer:order.wholeOnly' : 'customer:order.halvesOnly')}
        </p>
      )}

      {result === 'other_farm' && otherFarm && (
        <div role="alert" className="rounded-lg bg-amber-soft px-3 py-3 text-sm text-amber-ink">
          <p>{t('customer:cart.otherFarm', { farm: localize(cart.farm?.name) })}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={startNewCart}>
              {t('customer:cart.startNew')}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setResult(null)}>
              {t('customer:cart.keepCart')}
            </Button>
          </div>
        </div>
      )}

      {result === 'added' || result === 'replaced' ? (
        <p role="status" className="text-sm font-medium text-palm">
          {result === 'replaced' ? t('customer:cart.startedNew') : t('customer:cart.added')}
        </p>
      ) : null}

      {inCart > 0 && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-muted">{t('customer:cart.inCart', { qty: `${formatNumber(inCart, lang, { maximumFractionDigits: 2 })} ${unit}` })}</span>
          <Button size="sm" variant="secondary" onClick={() => setCartOpen(true)}>
            {t('customer:cart.viewCart')}
          </Button>
        </div>
      )}

      {cartOpen && <CartDialog onClose={() => setCartOpen(false)} />}
    </div>
  );
}

/** Farm-level entry point: opens the cart when it already holds products from this farm. */
export function OpenCartButton({ farm }: { farm: PublicFarmRef }) {
  const { t } = useTranslation('customer');
  const cart = useCart();
  const [open, setOpen] = useState(false);
  const count = cart.farm?.id === farm.id ? cart.items.length : 0;
  if (count === 0) return null;
  return (
    <>
      <Button size="lg" variant="secondary" onClick={() => setOpen(true)}>
        <ShoppingBasket size={18} aria-hidden="true" />
        {t('cart.viewCart')}
      </Button>
      {open && <CartDialog onClose={() => setOpen(false)} />}
    </>
  );
}
