import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { isValidQuantity } from '@/lib/quantity';
import type { ProductUnit } from '@/services/contracts/catalog';
import type { PublicFarmRef, PublicProduct } from '@/services/contracts/public';
import type { LocalizedText } from '@/services/contracts/types';

export const CART_MAX_QUANTITY = 999;
const STORAGE_KEY = 'wasl.carts';

/**
 * A line in the customer's cart. The cart lives in this browser only, keyed by customer id, and is
 * never a source of truth: price and stock are checked again when the request is sent.
 */
export interface CartItem {
  productId: string;
  name: LocalizedText;
  unit: ProductUnit;
  price: number;
  quantity: number;
  farm: PublicFarmRef;
}

type Carts = Record<string, CartItem[]>;
export type AddResult = 'added' | 'invalid_quantity' | 'other_farm';

function readCarts(): Carts {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Carts) : {};
  } catch {
    return {};
  }
}

function writeCarts(carts: Carts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(carts));
  } catch {
    /* storage unavailable: the cart simply is not remembered */
  }
}

interface CartState {
  items: CartItem[];
  /** The one farm this cart is for. An order never mixes farms. */
  farm: PublicFarmRef | null;
  total: number;
  quantityOf: (productId: string) => number;
  add: (product: PublicProduct, quantity: number) => AddResult;
  /** Empties the cart and adds this product only (used after the customer agrees to switch farms). */
  replaceWith: (product: PublicProduct, quantity: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartState | null>(null);

function lineFor(prev: CartItem[], product: PublicProduct, quantity: number): CartItem[] {
  const existing = prev.find((i) => i.productId === product.id);
  const merged: CartItem = {
    productId: product.id,
    name: product.name,
    unit: product.unit,
    price: product.price,
    quantity: Math.min(CART_MAX_QUANTITY, (existing?.quantity ?? 0) + quantity),
    farm: product.farm,
  };
  return existing ? prev.map((i) => (i.productId === product.id ? merged : i)) : [...prev, merged];
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const ownerId = user?.role === 'customer' ? user.id : null;
  const [carts, setCarts] = useState<Carts>(readCarts);
  const items = useMemo(() => (ownerId ? carts[ownerId] ?? [] : []), [carts, ownerId]);

  const commit = useCallback(
    (change: (prev: CartItem[]) => CartItem[]) => {
      if (!ownerId) return;
      setCarts((prev) => {
        const next = { ...prev, [ownerId]: change(prev[ownerId] ?? []) };
        writeCarts(next);
        return next;
      });
    },
    [ownerId],
  );

  const add = useCallback(
    (product: PublicProduct, quantity: number): AddResult => {
      if (!isValidQuantity(product.unit, quantity)) return 'invalid_quantity';
      if (items.length > 0 && items[0].farm.id !== product.farm.id) return 'other_farm';
      commit((prev) => lineFor(prev, product, quantity));
      return 'added';
    },
    [items, commit],
  );

  const replaceWith = useCallback(
    (product: PublicProduct, quantity: number) => {
      if (!isValidQuantity(product.unit, quantity)) return;
      commit(() => lineFor([], product, quantity));
    },
    [commit],
  );

  const setQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        commit((prev) => prev.filter((i) => i.productId !== productId));
        return;
      }
      commit((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(CART_MAX_QUANTITY, quantity) } : i)),
      );
    },
    [commit],
  );

  const remove = useCallback((productId: string) => commit((prev) => prev.filter((i) => i.productId !== productId)), [commit]);
  const clear = useCallback(() => commit(() => []), [commit]);

  const value = useMemo<CartState>(
    () => ({
      items,
      farm: items[0]?.farm ?? null,
      total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      quantityOf: (productId) => items.find((i) => i.productId === productId)?.quantity ?? 0,
      add,
      replaceWith,
      setQuantity,
      remove,
      clear,
    }),
    [items, add, replaceWith, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
