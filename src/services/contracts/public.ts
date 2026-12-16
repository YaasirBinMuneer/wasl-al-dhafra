import type { Availability, ProductCategory, ProductUnit } from './catalog';
import type { Language, LocalizedText } from './types';

/**
 * Public, purpose-built types. They deliberately exclude owner ids, phone numbers,
 * email addresses, exact stock levels and anything else a stranger should not see.
 */
export interface PublicFarmRef {
  id: string;
  slug: string;
  name: LocalizedText;
  location: LocalizedText;
}

export interface PublicFarm extends PublicFarmRef {
  story: LocalizedText;
  categories: ProductCategory[];
  seasonMonths: number[]; // empty = year-round
  photos: string[];
  productCount: number;
}

export interface PublicProduct {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  variety: LocalizedText;
  category: ProductCategory;
  unit: ProductUnit;
  price: number; // AED per unit
  availability: Availability; // derived by the service; exact quantity is never exposed
  seasonMonths: number[];
  imageUrl?: string;
  createdAt: string;
  farm: PublicFarmRef;
}

export interface PublicFarmUpdate {
  id: string;
  title: LocalizedText;
  body: LocalizedText;
  createdAt: string;
}

export interface PublicFarmProfile {
  farm: PublicFarm;
  products: PublicProduct[];
  updates: PublicFarmUpdate[]; // newest first
}

export interface FarmQuery {
  search?: string;
  category?: ProductCategory;
}

export type ProductSort = 'newest' | 'priceAsc' | 'priceDesc' | 'name';

export interface ProductFilters {
  search?: string;
  category?: ProductCategory;
  farmSlug?: string;
  inStockOnly?: boolean;
  /** Used only to sort by name in the reader's language. */
  lang?: Language;
}

/**
 * Result of opening a QR link. Revoked, archived and unknown codes are normal outcomes,
 * not errors, and never carry product data.
 */
export type TokenResolution =
  /** `newStamp` is true only when this open earned a signed-in customer their first QR stamp for the product. */
  | { status: 'active'; product: PublicProduct; farm: PublicFarm; newStamp?: boolean }
  | { status: 'revoked' | 'archived' | 'unknown' };

export interface PublicService {
  listFarms(query?: FarmQuery): Promise<PublicFarm[]>;
  /** Throws ServiceError('not_found') for unknown or unapproved farms. */
  getFarmBySlug(slug: string): Promise<PublicFarmProfile>;
  listProducts(filters?: ProductFilters, sort?: ProductSort): Promise<PublicProduct[]>;
  /** Throws ServiceError('not_found') for unknown, archived or unapproved-farm products. */
  getProductById(id: string): Promise<PublicProduct>;
  resolveToken(token: string): Promise<TokenResolution>;
}
