import type { ProductUnit } from './catalog';
import type { OrderItem, OrderStatus, OrderStatusEvent } from './orders';
import type { PublicFarm, PublicFarmRef, PublicFarmUpdate, PublicProduct } from './public';
import type { EventItem, Announcement } from './events';
import type { Language, LocalizedText } from './types';

/**
 * Customer-side contracts. The backend resolves "me" from the signed-in identity and enforces
 * that every call belongs to an active customer account (see requireCustomer in the mock).
 */

// ---------- Following ----------

export interface FollowedFarm {
  farm: PublicFarm;
  followedAt: string;
  /** Per-farm switch: get notified about this farm's updates. */
  notify: boolean;
  latestUpdate?: PublicFarmUpdate;
}

export interface FollowedUpdate extends PublicFarmUpdate {
  farm: PublicFarmRef;
}

export interface FollowService {
  listMine(): Promise<FollowedFarm[]>; // newest follow first
  /** Idempotent. Following a farm earns one passport stamp per farm, ever. */
  follow(farmId: string): Promise<void>;
  unfollow(farmId: string): Promise<void>;
  setNotify(farmId: string, notify: boolean): Promise<void>;
  /** Updates from followed farms, newest first. */
  listUpdates(limit?: number): Promise<FollowedUpdate[]>;
}

// ---------- Orders ----------

/**
 * What a customer sees of their own order. No farm owner id, no farm contact details.
 * `sharedContact` says whether the customer agreed to share their phone with the farm.
 */
export interface CustomerOrder {
  id: string;
  farm: PublicFarmRef;
  items: OrderItem[]; // snapshot: name, unit and price at order time
  total: number; // AED
  status: OrderStatus;
  note?: string;
  rejectionReason?: string;
  sharedContact: boolean;
  history: OrderStatusEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderLineInput {
  productId: string;
  quantity: number;
}

/** The phone number is stored on the order only when `share` is true. */
export interface ContactConsent {
  share: boolean;
  phone?: string;
}

export interface CreateOrderInput {
  lines: OrderLineInput[]; // all from one farm: an order never mixes farms
  note?: string;
  contact?: ContactConsent;
}

export interface ReorderInput {
  contact?: ContactConsent;
  note?: string;
}

export interface SkippedItem {
  name: LocalizedText;
  unit: ProductUnit;
  reason: 'unavailable' | 'insufficient_stock';
}

/** `order` is null when nothing from the old order could be requested again. */
export interface ReorderResult {
  order: CustomerOrder | null;
  skipped: SkippedItem[];
}

/**
 * ServiceError('invalid_input') messages: empty_order, invalid_quantity, single_farm,
 * product_unavailable, insufficient_stock, invalid_phone, not_cancellable.
 */
export interface CustomerOrderService {
  listMine(): Promise<CustomerOrder[]>; // newest first
  create(input: CreateOrderInput): Promise<CustomerOrder>;
  /** Only pending orders can be cancelled by the customer. */
  cancel(id: string): Promise<CustomerOrder>;
  /** Re-requests the same items at today's prices, skipping anything unavailable. */
  reorder(id: string, input?: ReorderInput): Promise<ReorderResult>;
}

// ---------- Profile and notification preferences ----------

export interface NotificationPrefs {
  farmUpdates: boolean;
  orderStatus: boolean;
}

export interface CustomerProfile {
  name: LocalizedText;
  email: string; // read-only
  phone?: string; // optional; only ever shared with a farm when the customer ticks consent on an order
  language?: Language; // preferred language; unset until the customer chooses one
  notifications: NotificationPrefs;
}

export interface CustomerProfileInput {
  name: LocalizedText;
  phone?: string;
  language: Language;
  notifications: NotificationPrefs;
}

export interface CustomerProfileService {
  getMine(): Promise<CustomerProfile>;
  /** ServiceError('invalid_input'): name_required, invalid_phone. */
  updateMine(input: CustomerProfileInput): Promise<CustomerProfile>;
}

// ---------- Home and notifications ----------

/** Notifications are derived from followed-farm updates and order status changes. */
export type CustomerNotification =
  | { id: string; type: 'farm_update'; at: string; read: boolean; farm: PublicFarmRef; title: LocalizedText }
  | { id: string; type: 'order_status'; at: string; read: boolean; farm: PublicFarmRef; orderId: string; status: OrderStatus };

export interface NotificationList {
  items: CustomerNotification[]; // newest first
  unread: number;
}

export interface CustomerHome {
  featuredFarms: PublicFarm[];
  recommended: PublicProduct[];
  recentlyViewed: PublicProduct[];
  updates: FollowedUpdate[];
  upcomingEvents: EventItem[];
  announcements: Announcement[];
  orders: { open: number; awaitingFarm: number };
  followedCount: number;
  passport: { stampCount: number };
}

export interface CustomerHomeService {
  getHome(): Promise<CustomerHome>;
  /** Remembers a product the signed-in customer opened. Silently ignored for anyone else. */
  recordProductView(productId: string): Promise<void>;
  listNotifications(): Promise<NotificationList>;
  markNotificationsRead(): Promise<void>;
}
