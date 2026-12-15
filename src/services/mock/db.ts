import type { Farm, FarmUpdate, InventoryMovement, Product, QrToken } from '@/services/contracts/catalog';
import type { Order } from '@/services/contracts/orders';
import { ServiceError } from '@/services/contracts/errors';
import { DEMO_USERS } from './seed/users';
import { FARMS, MOVEMENTS, PRODUCTS, QR_TOKENS } from './seed/catalog';
import { FARM_UPDATES, ORDERS } from './seed/farmer';
import { readStorage, writeStorage } from './storage';

function collection<T>(key: string, seed: T[]) {
  return {
    all: () => readStorage<T[]>(key, seed),
    save: (items: T[]) => writeStorage(key, items),
  };
}

export const farmsDb = collection<Farm>('farms', FARMS);
export const productsDb = collection<Product>('products', PRODUCTS);
export const tokensDb = collection<QrToken>('qr-tokens', QR_TOKENS);
export const movementsDb = collection<InventoryMovement>('movements', MOVEMENTS);
export const ordersDb = collection<Order>('orders', ORDERS);
export const updatesDb = collection<FarmUpdate>('farm-updates', FARM_UPDATES);

/** Mock stand-in for what the backend does from the signed-in identity. */
export function requireFarm(): Farm {
  const id = readStorage<string | null>('session', null);
  const user = DEMO_USERS.find((u) => u.id === id);
  if (!user || user.role !== 'farmer' || user.status !== 'active') throw new ServiceError('unauthorized');
  const farm = farmsDb.all().find((f) => f.ownerId === user.id);
  if (!farm) throw new ServiceError('not_found');
  return farm;
}

/** Finds a product and verifies the caller's farm owns it. */
export function requireOwnProduct(productId: string) {
  const farm = requireFarm();
  const all = productsDb.all();
  const product = all.find((p) => p.id === productId);
  if (!product) throw new ServiceError('not_found');
  if (product.farmId !== farm.id) throw new ServiceError('unauthorized');
  return { farm, all, product };
}
