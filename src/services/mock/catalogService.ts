import type {
  FarmService, FarmUpdate, InventoryMovement, InventoryService, MovementReason, Product, ProductService, QrService, QrToken,
} from '@/services/contracts/catalog';
import { ServiceError } from '@/services/contracts/errors';
import { generateId, generateToken } from '@/lib/token';
import { farmsDb, movementsDb, productsDb, requireFarm, requireOwnProduct, tokensDb, updatesDb } from './db';
import { delay } from './storage';

const nowIso = () => new Date().toISOString();
const newestFirst = <T extends { createdAt: string }>(a: T, b: T) => b.createdAt.localeCompare(a.createdAt);

function newToken(productId: string): QrToken {
  return { id: generateId('qr'), productId, token: generateToken(), status: 'active', batchId: null, createdAt: nowIso() };
}

function newMovement(
  productId: string, delta: number, quantityAfter: number, reason: MovementReason, note?: string,
): InventoryMovement {
  return { id: generateId('mv'), productId, delta, quantityAfter, reason, note, createdAt: nowIso() };
}

export const mockFarmService: FarmService = {
  async getMine() {
    await delay();
    return requireFarm();
  },

  async updateMine(input) {
    await delay();
    const farm = requireFarm();
    const updated = { ...farm, ...input };
    farmsDb.save(farmsDb.all().map((f) => (f.id === farm.id ? updated : f)));
    return updated;
  },

  async listUpdates() {
    await delay();
    const farm = requireFarm();
    return updatesDb.all().filter((u) => u.farmId === farm.id).sort(newestFirst);
  },

  async createUpdate(input) {
    await delay();
    const farm = requireFarm();
    const update: FarmUpdate = { id: generateId('fu'), farmId: farm.id, ...input, createdAt: nowIso() };
    updatesDb.save([...updatesDb.all(), update]);
    return update;
  },

  async deleteUpdate(id) {
    await delay();
    const farm = requireFarm();
    const all = updatesDb.all();
    const found = all.find((u) => u.id === id);
    if (!found) throw new ServiceError('not_found');
    if (found.farmId !== farm.id) throw new ServiceError('unauthorized');
    updatesDb.save(all.filter((u) => u.id !== id));
  },
};

export const mockProductService: ProductService = {
  async listMine() {
    await delay();
    const farm = requireFarm();
    return productsDb
      .all()
      .filter((p) => p.farmId === farm.id)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async create(input) {
    await delay();
    const farm = requireFarm();
    const now = nowIso();
    const product: Product = { ...input, id: generateId('p'), farmId: farm.id, archived: false, createdAt: now, updatedAt: now };
    productsDb.save([...productsDb.all(), product]);
    tokensDb.save([...tokensDb.all(), newToken(product.id)]); // every product gets a QR token automatically
    if (product.quantity > 0) {
      movementsDb.save([...movementsDb.all(), newMovement(product.id, product.quantity, product.quantity, 'initial')]);
    }
    return product;
  },

  async update(id, input) {
    await delay();
    const { all, product } = requireOwnProduct(id);
    const updated: Product = { ...product, ...input, updatedAt: nowIso() };
    productsDb.save(all.map((p) => (p.id === id ? updated : p)));
    return updated;
  },

  async setArchived(id, archived) {
    await delay();
    const { all, product } = requireOwnProduct(id);
    const updated: Product = { ...product, archived, updatedAt: nowIso() };
    productsDb.save(all.map((p) => (p.id === id ? updated : p)));
    return updated;
  },

  async setAvailability(id, isAvailable) {
    await delay();
    const { all, product } = requireOwnProduct(id);
    const updated: Product = { ...product, isAvailable, updatedAt: nowIso() };
    productsDb.save(all.map((p) => (p.id === id ? updated : p)));
    return updated;
  },
};

export const mockQrService: QrService = {
  async listTokens(productId) {
    await delay();
    requireOwnProduct(productId);
    return tokensDb.all().filter((t) => t.productId === productId).sort(newestFirst);
  },

  async regenerate(productId) {
    await delay();
    requireOwnProduct(productId);
    const token = newToken(productId);
    tokensDb.save([...tokensDb.all(), token]);
    return token;
  },

  async setStatus(tokenId, status) {
    await delay();
    const all = tokensDb.all();
    const token = all.find((t) => t.id === tokenId);
    if (!token) throw new ServiceError('not_found');
    requireOwnProduct(token.productId);
    const updated: QrToken = {
      ...token,
      status,
      revokedAt: status === 'revoked' ? nowIso() : undefined,
    };
    tokensDb.save(all.map((t) => (t.id === tokenId ? updated : t)));
    return updated;
  },
};

export const mockInventoryService: InventoryService = {
  async listMovements(productId) {
    await delay();
    const farm = requireFarm();
    if (productId) requireOwnProduct(productId);
    const ownIds = new Set(productsDb.all().filter((p) => p.farmId === farm.id).map((p) => p.id));
    return movementsDb
      .all()
      .filter((m) => ownIds.has(m.productId) && (!productId || m.productId === productId))
      .sort(newestFirst);
  },

  async adjust(productId, delta, reason, note) {
    await delay();
    const { all, product } = requireOwnProduct(productId);
    const next = Math.round((product.quantity + delta) * 100) / 100;
    if (!Number.isFinite(next) || next < 0) throw new ServiceError('invalid_input', 'negative_stock');
    const updated: Product = { ...product, quantity: next, updatedAt: nowIso() };
    productsDb.save(all.map((p) => (p.id === productId ? updated : p)));
    movementsDb.save([...movementsDb.all(), newMovement(productId, delta, next, reason, note)]);
    return updated;
  },
};
