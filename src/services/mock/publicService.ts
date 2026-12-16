import type { Farm, Product } from '@/services/contracts/catalog';
import { ServiceError } from '@/services/contracts/errors';
import type {
  PublicFarm, PublicFarmRef, PublicProduct, PublicService, ProductFilters, ProductSort,
} from '@/services/contracts/public';
import { getAvailability } from '@/lib/inventory';
import { localized } from '@/lib/localized';
import { generateId } from '@/lib/token';
import { farmsDb, isFarmApproved, productsDb, scansDb, sessionUser, tokensDb, updatesDb } from './db';
import { awardStamp } from './stamps';
import { delay } from './storage';

const MAX_SCAN_LOG = 500;

export const approvedFarms = () => farmsDb.all().filter(isFarmApproved);
export const liveProducts = () => productsDb.all().filter((p) => !p.archived);

const matches = (haystack: Array<string | undefined>, needle: string) =>
  haystack.some((h) => h?.toLowerCase().includes(needle));

export function toFarmRef(f: Farm): PublicFarmRef {
  return { id: f.id, slug: f.slug, name: f.name, location: f.location };
}

export function toPublicFarm(f: Farm, productCount: number): PublicFarm {
  return {
    ...toFarmRef(f), story: f.story, categories: f.categories, seasonMonths: f.seasonMonths,
    photos: f.photos, productCount,
  };
}

export function toPublicProduct(p: Product, farm: Farm): PublicProduct {
  return {
    id: p.id, name: p.name, description: p.description, variety: p.variety, category: p.category,
    unit: p.unit, price: p.price, availability: getAvailability(p), seasonMonths: p.seasonMonths,
    imageUrl: p.imageUrl, createdAt: p.createdAt, farm: toFarmRef(farm),
  };
}

/** Products that may be shown publicly: not archived, and the farm is approved. */
export function publicProducts(): PublicProduct[] {
  const farms = new Map(approvedFarms().map((f) => [f.id, f]));
  return liveProducts().flatMap((p) => {
    const farm = farms.get(p.farmId);
    return farm ? [toPublicProduct(p, farm)] : [];
  });
}

function sortProducts(list: PublicProduct[], sort: ProductSort, lang: 'en' | 'ar') {
  const byName = (a: PublicProduct, b: PublicProduct) =>
    localized(a.name, lang).localeCompare(localized(b.name, lang), lang);
  return [...list].sort((a, b) => {
    if (sort === 'priceAsc') return a.price - b.price || byName(a, b);
    if (sort === 'priceDesc') return b.price - a.price || byName(a, b);
    if (sort === 'name') return byName(a, b);
    return b.createdAt.localeCompare(a.createdAt) || byName(a, b);
  });
}

export const mockPublicService: PublicService = {
  async listFarms(query) {
    await delay();
    const counts = new Map<string, number>();
    liveProducts().forEach((p) => counts.set(p.farmId, (counts.get(p.farmId) ?? 0) + 1));
    const needle = query?.search?.trim().toLowerCase();
    return approvedFarms()
      .filter((f) => !query?.category || f.categories.includes(query.category))
      .filter((f) => !needle || matches([f.name.en, f.name.ar, f.location.en, f.location.ar, f.story.en, f.story.ar], needle))
      .map((f) => toPublicFarm(f, counts.get(f.id) ?? 0))
      .sort((a, b) => (a.name.en ?? '').localeCompare(b.name.en ?? ''));
  },

  async getFarmBySlug(slug) {
    await delay();
    const farm = approvedFarms().find((f) => f.slug === slug);
    if (!farm) throw new ServiceError('not_found');
    const products = publicProducts().filter((p) => p.farm.id === farm.id);
    const updates = updatesDb
      .all()
      .filter((u) => u.farmId === farm.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5)
      .map(({ id, title, body, createdAt }) => ({ id, title, body, createdAt }));
    return { farm: toPublicFarm(farm, products.length), products: sortProducts(products, 'name', 'en'), updates };
  },

  async listProducts(filters: ProductFilters = {}, sort: ProductSort = 'newest') {
    await delay();
    const needle = filters.search?.trim().toLowerCase();
    const list = publicProducts()
      .filter((p) => !filters.category || p.category === filters.category)
      .filter((p) => !filters.farmSlug || p.farm.slug === filters.farmSlug)
      .filter((p) => !filters.inStockOnly || p.availability !== 'out')
      .filter((p) => !needle || matches([
        p.name.en, p.name.ar, p.variety.en, p.variety.ar, p.farm.name.en, p.farm.name.ar,
      ], needle));
    return sortProducts(list, sort, filters.lang ?? 'en');
  },

  async getProductById(id) {
    await delay();
    const product = publicProducts().find((p) => p.id === id);
    if (!product) throw new ServiceError('not_found');
    return product;
  },

  async resolveToken(token) {
    await delay();
    const record = tokensDb.all().find((t) => t.token === token);
    if (!record) return { status: 'unknown' };
    // A revoked token must not reveal anything about the product behind it.
    if (record.status === 'revoked') return { status: 'revoked' };
    const product = productsDb.all().find((p) => p.id === record.productId);
    if (!product) return { status: 'unknown' };
    const farm = approvedFarms().find((f) => f.id === product.farmId);
    if (!farm) return { status: 'unknown' };
    if (product.archived) return { status: 'archived' };

    // Analytics: anonymous and signed-in opens are both logged.
    scansDb.save([
      ...scansDb.all(),
      { id: generateId('sc'), productId: product.id, tokenId: record.id, authenticated: Boolean(sessionUser()), at: new Date().toISOString() },
    ].slice(-MAX_SCAN_LOG));

    // Signed-in customers earn one QR stamp per product. Anonymous scans stay analytics only.
    const viewer = sessionUser();
    const newStamp =
      viewer?.role === 'customer' && viewer.status === 'active'
        ? awardStamp(viewer.id, 'qr_scan', product.id, { productId: product.id, farmId: farm.id }).created
        : false;

    const publicFarm = toPublicFarm(farm, liveProducts().filter((p) => p.farmId === farm.id).length);
    return { status: 'active', product: toPublicProduct(product, farm), farm: publicFarm, newStamp };
  },
};
