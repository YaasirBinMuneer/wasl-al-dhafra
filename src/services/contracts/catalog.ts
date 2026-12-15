import type { LocalizedText } from './types';

export const PRODUCT_CATEGORIES = ['dates', 'vegetables', 'fruits', 'dairy', 'honey', 'herbs', 'other'] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_UNITS = ['kg', 'box', 'piece', 'bunch', 'liter', 'jar'] as const;
export type ProductUnit = (typeof PRODUCT_UNITS)[number];

export type Availability = 'available' | 'low' | 'out';

export interface Farm {
  id: string;
  ownerId: string;
  slug: string;
  name: LocalizedText;
  story: LocalizedText;
  location: LocalizedText;
  phone?: string;
  email?: string;
  categories: ProductCategory[];
  seasonMonths: number[]; // empty = year-round
  photos: string[];
  createdAt: string;
}

export interface Product {
  id: string;
  farmId: string;
  name: LocalizedText;
  description: LocalizedText;
  variety: LocalizedText;
  category: ProductCategory;
  unit: ProductUnit;
  price: number; // AED per unit
  quantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  seasonMonths: number[]; // empty = year-round
  imageUrl?: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: LocalizedText;
  description: LocalizedText;
  variety: LocalizedText;
  category: ProductCategory;
  unit: ProductUnit;
  price: number;
  quantity: number; // starting stock; later changes go through InventoryService
  lowStockThreshold: number;
  isAvailable: boolean;
  seasonMonths: number[];
  imageUrl?: string;
}
export type ProductUpdate = Omit<ProductInput, 'quantity'>;

/** Public QR token. batchId is reserved for future batch-level traceability. */
export interface QrToken {
  id: string;
  productId: string;
  token: string;
  status: 'active' | 'revoked';
  batchId: string | null;
  createdAt: string;
  revokedAt?: string;
}

export type MovementReason = 'initial' | 'restock' | 'sale' | 'adjustment' | 'spoilage';

export interface InventoryMovement {
  id: string;
  productId: string;
  delta: number;
  quantityAfter: number;
  reason: MovementReason;
  note?: string;
  createdAt: string;
}

// The backend derives "mine" from the signed-in user and enforces ownership.
export interface FarmInput {
  name: LocalizedText;
  story: LocalizedText;
  location: LocalizedText;
  phone?: string;
  email?: string;
  categories: ProductCategory[];
  seasonMonths: number[];
  photos: string[];
}

export interface FarmUpdate {
  id: string;
  farmId: string;
  title: LocalizedText;
  body: LocalizedText;
  createdAt: string;
}
export type FarmUpdateInput = Pick<FarmUpdate, 'title' | 'body'>;

export interface FarmService {
  getMine(): Promise<Farm>;
  updateMine(input: FarmInput): Promise<Farm>;
  listUpdates(): Promise<FarmUpdate[]>; // newest first
  createUpdate(input: FarmUpdateInput): Promise<FarmUpdate>;
  deleteUpdate(id: string): Promise<void>;
}

export interface ProductService {
  listMine(): Promise<Product[]>;
  create(input: ProductInput): Promise<Product>;
  update(id: string, input: ProductUpdate): Promise<Product>;
  setArchived(id: string, archived: boolean): Promise<Product>;
  setAvailability(id: string, isAvailable: boolean): Promise<Product>;
}

export interface QrService {
  listTokens(productId: string): Promise<QrToken[]>; // newest first
  regenerate(productId: string): Promise<QrToken>; // old tokens keep working until deactivated
  setStatus(tokenId: string, status: 'active' | 'revoked'): Promise<QrToken>;
}

export interface InventoryService {
  listMovements(productId?: string): Promise<InventoryMovement[]>; // newest first
  adjust(productId: string, delta: number, reason: MovementReason, note?: string): Promise<Product>;
}
