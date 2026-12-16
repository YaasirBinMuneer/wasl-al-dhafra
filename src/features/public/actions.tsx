import { Heart, ShoppingBasket } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LinkButton } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { AddToCartControl, OpenCartButton } from '@/features/cart/AddToCartControl';
import { FollowButton } from '@/features/customer/FollowButton';
import type { PublicFarmRef, PublicProduct } from '@/services/contracts/public';

/** Where to send people after sign-in so they land back on the page they were viewing. */
function useReturnState() {
  const { pathname, search } = useLocation();
  return { from: pathname + search };
}

interface CustomerActionsProps {
  farm: PublicFarmRef;
  /** The product being viewed. Customers add it to their cart from here. */
  product?: PublicProduct;
  showOrder?: boolean;
}

/**
 * Follow and cart entry points. Signed-out visitors are sent to sign in and come back here.
 * Signed-in customers get the real actions; the services re-check the role and the data.
 */
export function CustomerActions({ farm, product, showOrder = true }: CustomerActionsProps) {
  const { t } = useTranslation('public');
  const { user, status } = useAuth();
  const state = useReturnState();

  if (status === 'loading') return null;

  if (!user) {
    return (
      <div>
        <div className="flex flex-wrap gap-3">
          {showOrder && (
            <LinkButton to="/signin" state={state} size="lg">
              <ShoppingBasket size={18} aria-hidden="true" />
              {t('cta.signInToOrder')}
            </LinkButton>
          )}
          <LinkButton to="/signin" state={state} variant="secondary" size="lg">
            <Heart size={18} aria-hidden="true" />
            {t('cta.signInToFollow')}
          </LinkButton>
        </div>
        <p className="mt-3 text-sm text-muted">{t('cta.signInNote')}</p>
      </div>
    );
  }

  if (user.role !== 'customer') {
    return <p className="rounded-lg bg-gold-soft px-3 py-2 text-sm text-gold-deeper">{t('cta.customersOnly')}</p>;
  }

  const soldOut = product?.availability === 'out';
  return (
    <div>
      <div className="flex flex-wrap items-start gap-3">
        {showOrder && product && <AddToCartControl product={product} disabled={soldOut} />}
        {showOrder && !product && <OpenCartButton farm={farm} />}
        <FollowButton farm={farm} size="lg" />
      </div>
      {showOrder && product && soldOut && <p className="mt-3 text-sm text-muted">{t('cta.soldOut')}</p>}
      {showOrder && product && !soldOut && <p className="mt-3 text-sm text-muted">{t('cta.orderNote')}</p>}
    </div>
  );
}

/** Compact follow button for cards: sign-in link for visitors, the real toggle for customers. */
export function CardFollowButton({ farm }: { farm: PublicFarmRef }) {
  const { t } = useTranslation('public');
  const { user, status } = useAuth();
  const state = useReturnState();
  if (status === 'loading') return null;
  if (!user) {
    return (
      <LinkButton to="/signin" state={state} variant="secondary" size="sm" className="relative z-10">
        <Heart size={16} aria-hidden="true" />
        {t('cta.follow')}
      </LinkButton>
    );
  }
  if (user.role !== 'customer') return null;
  return <FollowButton farm={farm} size="sm" className="relative z-10" />;
}
