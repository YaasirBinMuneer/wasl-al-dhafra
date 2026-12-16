import type { Farm, Product, ProductUnit } from '@/services/contracts/catalog';
import type {
  ContactConsent, CreateOrderInput, CustomerOrder, CustomerOrderService, OrderLineInput, SkippedItem,
} from '@/services/contracts/customer';
import { ServiceError } from '@/services/contracts/errors';
import type { Order, OrderItem } from '@/services/contracts/orders';
import type { User } from '@/services/contracts/types';
import { getAvailability } from '@/lib/inventory';
import { generateId } from '@/lib/token';
import { farmsDb, ordersDb, productsDb, requireCustomer } from './db';
import { approvedFarms, toFarmRef } from './publicService';
import { awardStamp } from './stamps';
import { delay } from './storage';

const MAX_LINES = 20;
const MAX_QUANTITY = 999;
const MAX_NOTE = 300;
const PHONE = /^\+?[0-9 ()-]{7,20}$/;

const bad = (code: string): never => {
  throw new ServiceError('invalid_input', code);
};

/** Countable units are whole numbers; weight and volume come in halves. */
const COUNTABLE: ProductUnit[] = ['box', 'piece', 'bunch', 'jar'];
function validQuantity(unit: ProductUnit, q: number) {
  if (!Number.isFinite(q) || q <= 0 || q > MAX_QUANTITY) return false;
  return COUNTABLE.includes(unit) ? Number.isInteger(q) : Math.abs(q * 2 - Math.round(q * 2)) < 1e-9;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

function toCustomerOrder(o: Order): CustomerOrder {
  const farm = farmsDb.all().find((f) => f.id === o.farmId);
  return {
    id: o.id,
    // A farm that is no longer public still shows its name on the customer's own history.
    farm: farm ? toFarmRef(farm) : { id: o.farmId, slug: '', name: {}, location: {} },
    items: o.items, total: o.total, status: o.status, note: o.note, rejectionReason: o.rejectionReason,
    sharedContact: Boolean(o.customerPhone), history: o.history, createdAt: o.createdAt, updatedAt: o.updatedAt,
  };
}

function checkContact(contact?: ContactConsent): string | undefined {
  if (!contact?.share) return undefined; // no consent: the phone number is never stored
  const phone = contact.phone?.trim() ?? '';
  if (!PHONE.test(phone)) return bad('invalid_phone');
  return phone;
}

/**
 * Validates and places one order. Everything is checked here, not in the UI: quantities per unit,
 * live and approved products, a single farm, and current stock. Stock itself is reserved later,
 * when the farm confirms (see mockOrderService).
 */
function placeOrder(user: User, input: CreateOrderInput): Order {
  if (!input.lines?.length) return bad('empty_order');
  if (input.lines.length > MAX_LINES) return bad('invalid_quantity');

  const merged = new Map<string, number>();
  for (const l of input.lines) merged.set(l.productId, (merged.get(l.productId) ?? 0) + Number(l.quantity));

  const farms = new Map(approvedFarms().map((f) => [f.id, f]));
  const products = productsDb.all();
  const items: OrderItem[] = [];
  let farm: Farm | undefined;

  for (const [productId, quantity] of merged) {
    const p: Product | undefined = products.find((x) => x.id === productId);
    const productFarm = p && farms.get(p.farmId);
    if (!p || p.archived || !productFarm) return bad('product_unavailable');
    if (farm && farm.id !== productFarm.id) return bad('single_farm'); // one order per farm
    farm = productFarm;
    if (!validQuantity(p.unit, quantity)) return bad('invalid_quantity');
    if (getAvailability(p) === 'out') return bad('product_unavailable');
    if (quantity > p.quantity) return bad('insufficient_stock');
    // Snapshot, so later edits to the product never rewrite this order.
    items.push({ productId: p.id, name: p.name, unit: p.unit, unitPrice: p.price, quantity });
  }
  if (!farm) return bad('empty_order');

  const note = input.note?.trim().slice(0, MAX_NOTE) || undefined;
  const phone = checkContact(input.contact);
  const now = new Date().toISOString();
  const order: Order = {
    id: generateId('o'), farmId: farm.id, customerId: user.id, customerName: user.name,
    customerPhone: phone, items, total: round2(items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)),
    status: 'pending', note, history: [{ status: 'pending', at: now }], createdAt: now, updatedAt: now,
  };
  ordersDb.save([...ordersDb.all(), order]);
  // A request earns an order_request stamp. Never a purchase stamp: that waits for the farm to complete it.
  awardStamp(user.id, 'order_request', order.id, { farmId: farm.id });
  return order;
}

function ownOrder(userId: string, id: string): Order {
  const order = ordersDb.all().find((o) => o.id === id);
  if (!order) throw new ServiceError('not_found');
  if (order.customerId !== userId) throw new ServiceError('unauthorized');
  return order;
}

export const mockCustomerOrderService: CustomerOrderService = {
  async listMine() {
    await delay();
    const user = requireCustomer();
    return ordersDb
      .all()
      .filter((o) => o.customerId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toCustomerOrder);
  },

  async create(input) {
    await delay(200);
    return toCustomerOrder(placeOrder(requireCustomer(), input));
  },

  async cancel(id) {
    await delay();
    const user = requireCustomer();
    const order = ownOrder(user.id, id);
    if (order.status !== 'pending') return bad('not_cancellable');
    const now = new Date().toISOString();
    const updated: Order = {
      ...order, status: 'cancelled', updatedAt: now, history: [...order.history, { status: 'cancelled', at: now, by: 'customer' }],
    };
    ordersDb.save(ordersDb.all().map((o) => (o.id === id ? updated : o)));
    return toCustomerOrder(updated);
  },

  async reorder(id, input) {
    await delay(200);
    const user = requireCustomer();
    const previous = ownOrder(user.id, id);
    const farms = new Set(approvedFarms().map((f) => f.id));
    const products = productsDb.all();

    const lines: OrderLineInput[] = [];
    const skipped: SkippedItem[] = [];
    for (const item of previous.items) {
      const p = products.find((x) => x.id === item.productId);
      const skip = (reason: SkippedItem['reason']) => skipped.push({ name: item.name, unit: item.unit, reason });
      if (!p || p.archived || !farms.has(p.farmId) || getAvailability(p) === 'out') skip('unavailable');
      else if (p.quantity < item.quantity) skip('insufficient_stock');
      else lines.push({ productId: item.productId, quantity: item.quantity });
    }
    if (lines.length === 0) return { order: null, skipped };
    const order = placeOrder(user, { lines, note: input?.note, contact: input?.contact });
    return { order: toCustomerOrder(order), skipped };
  },
};
