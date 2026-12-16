import { useState } from 'react';
import { ShoppingBasket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/AuthContext';
import { useLang } from '@/i18n/hooks';
import { formatNumber } from '@/lib/format';
import { CartDialog } from './CartDialog';
import { useCart } from './CartContext';

/** Top-bar cart for customers. Shows how many products are waiting to be requested. */
export function CartButton() {
  const { t } = useTranslation('customer');
  const { user } = useAuth();
  const lang = useLang();
  const { items } = useCart();
  const [open, setOpen] = useState(false);
  if (user?.role !== 'customer') return null;
  const count = items.length;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={count > 0 ? t('cart.openCount', { n: formatNumber(count, lang) }) : t('cart.title')}
        className="relative inline-flex h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-medium transition-colors hover:bg-gold-soft"
      >
        <ShoppingBasket size={20} aria-hidden="true" />
        <span className="hidden md:inline">{t('cart.title')}</span>
        {count > 0 && (
          <span aria-hidden="true" className="absolute -end-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-gold-dark px-1 text-xs font-semibold text-white">
            {formatNumber(count, lang)}
          </span>
        )}
      </button>
      {open && <CartDialog onClose={() => setOpen(false)} />}
    </>
  );
}

/** Cart entry for the sidebar: same styling as the navigation links. */
export function SidebarCartButton() {
  const { t } = useTranslation('customer');
  const { user } = useAuth();
  const lang = useLang();
  const { items } = useCart();
  const [open, setOpen] = useState(false);
  if (user?.role !== 'customer') return null;
  const count = items.length;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start text-sm text-muted transition-colors hover:bg-gold-soft/60 hover:text-ink"
      >
        <ShoppingBasket size={18} aria-hidden="true" />
        <span className="flex-1">{t('cart.title')}</span>
        {count > 0 && (
          <span className="rounded-full bg-gold-dark px-2 text-xs font-semibold text-white">{formatNumber(count, lang)}</span>
        )}
      </button>
      {open && <CartDialog onClose={() => setOpen(false)} />}
    </>
  );
}
