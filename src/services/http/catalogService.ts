import type { FarmService, InventoryService, ProductService, QrService } from '@/services/contracts/catalog';
import { ServiceError } from '@/services/contracts/errors';

// PLACEHOLDERS. Implement against the real backend once its specification is provided.
// The backend must resolve "mine" from the authenticated identity and enforce ownership.
const todo = (name: string): never => {
  throw new ServiceError('not_implemented', `${name} is not connected to a backend yet`);
};

export const httpFarmService: FarmService = {
  getMine: async () => todo('farm.getMine'),
  updateMine: async () => todo('farm.updateMine'),
  listUpdates: async () => todo('farm.listUpdates'),
  createUpdate: async () => todo('farm.createUpdate'),
  deleteUpdate: async () => todo('farm.deleteUpdate'),
};

export const httpProductService: ProductService = {
  listMine: async () => todo('products.listMine'),
  create: async () => todo('products.create'),
  update: async () => todo('products.update'),
  setArchived: async () => todo('products.setArchived'),
  setAvailability: async () => todo('products.setAvailability'),
};

export const httpQrService: QrService = {
  listTokens: async () => todo('qr.listTokens'),
  regenerate: async () => todo('qr.regenerate'),
  setStatus: async () => todo('qr.setStatus'),
};

export const httpInventoryService: InventoryService = {
  listMovements: async () => todo('inventory.listMovements'),
  adjust: async () => todo('inventory.adjust'),
};
