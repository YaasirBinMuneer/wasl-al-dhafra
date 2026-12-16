import type { Farm, FarmUpdate, InventoryMovement, Product, QrToken } from '@/services/contracts/catalog';
import type { NotificationPrefs } from '@/services/contracts/customer';
import type { Order } from '@/services/contracts/orders';
import type { StampType } from '@/services/contracts/passport';
import { ServiceError } from '@/services/contracts/errors';
import type { Language, LocalizedText, User } from '@/services/contracts/types';
import { DEMO_USERS } from './seed/users';
import { FARMS, MOVEMENTS, PRODUCTS, QR_TOKENS } from './seed/catalog';
import { ANNOUNCEMENTS, EVENTS, FOLLOWS, STAMPS, type StoredEvent } from './seed/customer';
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

/** Analytics-only log of QR opens. Anonymous scans are recorded here and never become stamps. */
export interface ScanEvent {
  id: string;
  productId: string;
  tokenId: string;
  authenticated: boolean;
  at: string;
}
export const scansDb = collection<ScanEvent>('scans', []);

// ---- Customer collections (Stage 3B). Mock-only shapes; the real backend owns these tables. ----

export interface FollowRecord {
  id: string;
  userId: string;
  farmId: string;
  followedAt: string;
  notify: boolean;
}
export const followsDb = collection<FollowRecord>('follows', FOLLOWS);

/** Customer-edited profile fields. Absent fields fall back to the account. */
export interface ProfileRecord {
  userId: string;
  name?: LocalizedText;
  phone?: string;
  language?: Language;
  notifications?: NotificationPrefs;
  notificationsSeenAt?: string;
  passportSeenAt?: string;
}
export const profilesDb = collection<ProfileRecord>('profiles', []);

export interface ViewRecord {
  userId: string;
  productId: string;
  at: string;
}
export const viewsDb = collection<ViewRecord>('views', []);

/** Passport stamps. Created only by services through awardStamp(); never by the UI. */
export interface StampRecord {
  id: string;
  userId: string;
  type: StampType;
  /** Idempotency key: one stamp per (user, type, key). */
  key: string;
  farmId?: string;
  productId?: string;
  eventId?: string;
  at: string;
}
// Key renamed in Stage 3C so the larger demo stamp set replaces the single Stage 3B seed stamp.
export const stampsDb = collection<StampRecord>('stamps-v2', STAMPS);

export interface RegistrationRecord {
  id: string;
  eventId: string;
  userId: string;
  guests: number;
  note?: string;
  status: 'requested' | 'confirmed' | 'declined' | 'cancelled';
  at: string;
}
export const eventsDb = collection<StoredEvent>('events', EVENTS);
export const announcementsDb = collection<(typeof ANNOUNCEMENTS)[number]>('announcements', ANNOUNCEMENTS);
export const registrationsDb = collection<RegistrationRecord>('event-registrations', []);
export const savedEventsDb = collection<{ userId: string; eventId: string }>('saved-events', []);

/** The signed-in demo user, if any. Mock stand-in for the backend reading the session. */
export function sessionUser(): User | undefined {
  const id = readStorage<string | null>('session', null);
  const user = DEMO_USERS.find((u) => u.id === id);
  if (!user) return undefined;
  // A customer's edited name replaces the account name everywhere (orders, passport, header).
  const name = profilesDb.all().find((p) => p.userId === user.id)?.name;
  return name ? { ...user, name } : user;
}

/** Mock stand-in for the backend requiring an active customer account. */
export function requireCustomer(): User {
  const user = sessionUser();
  if (!user || user.role !== 'customer' || user.status !== 'active') throw new ServiceError('unauthorized');
  return user;
}

/** A farm is public only while its owner's account is approved (active). */
export function isFarmApproved(farm: Farm): boolean {
  return DEMO_USERS.some((u) => u.id === farm.ownerId && u.role === 'farmer' && u.status === 'active');
}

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
