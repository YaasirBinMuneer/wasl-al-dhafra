import type { InventoryMovement } from '@/services/contracts/catalog';
import { ServiceError } from '@/services/contracts/errors';
import type {
  Analytics, AnalyticsService, CustomerService, CustomerSummary, MonthlyPoint, Order, OrderService, OrderStatus, Overview,
} from '@/services/contracts/orders';
import { getAvailability } from '@/lib/inventory';
import { generateId } from '@/lib/token';
import { movementsDb, ordersDb, productsDb, requireFarm } from './db';
import { awardStamp } from './stamps';
import { delay } from './storage';

const DAY = 86_400_000;
const nowIso = () => new Date().toISOString();
const newestFirst = <T extends { createdAt: string }>(a: T, b: T) => b.createdAt.localeCompare(a.createdAt);
const isLive = (o: Order) => o.status !== 'rejected' && o.status !== 'cancelled';

const ALLOWED: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'rejected'],
  confirmed: ['ready', 'dispatched', 'cancelled'],
  ready: ['dispatched', 'completed', 'cancelled'],
  dispatched: ['completed'],
  completed: [],
  rejected: [],
  cancelled: [],
};

const ownOrders = () => {
  const farm = requireFarm();
  return ordersDb.all().filter((o) => o.farmId === farm.id);
};

/**
 * Confirming reserves stock (sale movements); cancelling a confirmed order puts it back.
 * The real backend must do this atomically inside one transaction.
 */
function applyStock(order: Order, direction: 1 | -1) {
  let products = productsDb.all();
  if (direction === -1) {
    for (const item of order.items) {
      const p = products.find((x) => x.id === item.productId);
      if (!p || p.quantity < item.quantity) throw new ServiceError('invalid_input', 'insufficient_stock');
    }
  }
  const now = nowIso();
  const moves: InventoryMovement[] = [];
  products = products.map((p) => {
    const item = order.items.find((i) => i.productId === p.id);
    if (!item) return p;
    const quantity = Math.round((p.quantity + direction * item.quantity) * 100) / 100;
    moves.push({
      id: generateId('mv'), productId: p.id, delta: direction * item.quantity, quantityAfter: quantity,
      reason: direction === -1 ? 'sale' : 'adjustment', note: `Order ${order.id}`, createdAt: now,
    });
    return { ...p, quantity, updatedAt: now };
  });
  productsDb.save(products);
  movementsDb.save([...movementsDb.all(), ...moves]);
}

export const mockOrderService: OrderService = {
  async listMine() {
    await delay();
    return ownOrders().sort(newestFirst);
  },

  async updateStatus(id, status, reason) {
    await delay();
    const farm = requireFarm();
    const all = ordersDb.all();
    const order = all.find((o) => o.id === id);
    if (!order) throw new ServiceError('not_found');
    if (order.farmId !== farm.id) throw new ServiceError('unauthorized');
    if (!ALLOWED[order.status].includes(status)) throw new ServiceError('invalid_input', 'invalid_transition');

    if (status === 'confirmed') applyStock(order, -1);
    if (status === 'cancelled' && ['confirmed', 'ready', 'dispatched'].includes(order.status)) applyStock(order, 1);

    const now = nowIso();
    const updated: Order = {
      ...order, status, updatedAt: now, history: [...order.history, { status, at: now }],
      rejectionReason: status === 'rejected' && reason?.trim() ? reason.trim() : order.rejectionReason,
    };
    ordersDb.save(all.map((o) => (o.id === id ? updated : o)));
    // The only place a purchase stamp is earned: the farm marking the order completed.
    if (status === 'completed') awardStamp(order.customerId, 'purchase_completed', order.id, { farmId: order.farmId });
    return updated;
  },
};

export const mockCustomerService: CustomerService = {
  async listMine() {
    await delay();
    const groups = new Map<string, Order[]>();
    for (const o of ownOrders()) groups.set(o.customerId, [...(groups.get(o.customerId) ?? []), o]);

    const out: CustomerSummary[] = [];
    for (const [customerId, orders] of groups) {
      const sorted = [...orders].sort(newestFirst);
      const qty = new Map<string, CustomerSummary['topProducts'][number]>();
      for (const o of orders.filter(isLive)) {
        for (const i of o.items) {
          const prev = qty.get(i.productId);
          qty.set(i.productId, { productId: i.productId, name: i.name, unit: i.unit, quantity: (prev?.quantity ?? 0) + i.quantity });
        }
      }
      out.push({
        customerId,
        name: sorted[0].customerName,
        phone: sorted.find((o) => o.customerPhone)?.customerPhone,
        orderCount: orders.filter(isLive).length,
        completedCount: orders.filter((o) => o.status === 'completed').length,
        totalSpent: orders.filter((o) => o.status === 'completed').reduce((s, o) => s + o.total, 0),
        lastOrderAt: sorted[0].createdAt,
        topProducts: [...qty.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 3),
      });
    }
    return out.sort((a, b) => b.lastOrderAt.localeCompare(a.lastOrderAt));
  },
};

function referenceTime(orders: Order[]) {
  return Math.max(Date.now(), ...orders.map((o) => Date.parse(o.createdAt)));
}

function salesByMonth(orders: Order[], ref: number, months = 6): MonthlyPoint[] {
  const refDate = new Date(ref);
  const points: MonthlyPoint[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(refDate.getFullYear(), refDate.getMonth() - i, 1);
    points.push({ year: d.getFullYear(), month: d.getMonth() + 1, sales: 0, orders: 0 });
  }
  for (const o of orders) {
    const d = new Date(o.createdAt);
    const point = points.find((p) => p.year === d.getFullYear() && p.month === d.getMonth() + 1);
    if (!point) continue;
    point.orders += 1;
    if (o.status === 'completed') point.sales += o.total;
  }
  return points;
}

export const mockAnalyticsService: AnalyticsService = {
  async getOverview() {
    await delay();
    const farm = requireFarm();
    const orders = ownOrders().sort(newestFirst);
    const products = productsDb.all().filter((p) => p.farmId === farm.id && !p.archived);
    const overview: Overview = {
      totals: {
        listedProducts: products.length,
        inStockProducts: products.filter((p) => getAvailability(p) !== 'out').length,
        pendingOrders: orders.filter((o) => o.status === 'pending').length,
        confirmedOrders: orders.filter((o) => ['confirmed', 'ready', 'dispatched'].includes(o.status)).length,
        completedOrders: orders.filter((o) => o.status === 'completed').length,
        totalSales: orders.filter((o) => o.status === 'completed').reduce((s, o) => s + o.total, 0),
      },
      salesByMonth: salesByMonth(orders, referenceTime(orders)),
      recentOrders: orders.slice(0, 5),
      alerts: products
        .filter((p) => getAvailability(p) !== 'available')
        .sort((a, b) => Number(getAvailability(b) === 'out') - Number(getAvailability(a) === 'out')),
      activity: orders
        .flatMap((o) => o.history.map((h) => ({ orderId: o.id, customerName: o.customerName, status: h.status, at: h.at })))
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 6),
    };
    return overview;
  },

  async getAnalytics() {
    await delay();
    const farm = requireFarm();
    const orders = ownOrders();
    const products = productsDb.all().filter((p) => p.farmId === farm.id);
    const ref = referenceTime(orders);
    const completed = orders.filter((o) => o.status === 'completed');

    const perProduct = new Map<string, Analytics['topProducts'][number]>();
    const perCategory = new Map<string, number>();
    for (const o of completed) {
      for (const i of o.items) {
        const revenue = i.unitPrice * i.quantity;
        const prev = perProduct.get(i.productId);
        perProduct.set(i.productId, {
          productId: i.productId, name: i.name, unit: i.unit,
          quantity: (prev?.quantity ?? 0) + i.quantity, revenue: (prev?.revenue ?? 0) + revenue,
        });
        const category = products.find((p) => p.id === i.productId)?.category ?? 'other';
        perCategory.set(category, (perCategory.get(category) ?? 0) + revenue);
      }
    }

    const byStatus: Record<OrderStatus, number> = { pending: 0, confirmed: 0, ready: 0, dispatched: 0, completed: 0, rejected: 0, cancelled: 0 };
    for (const o of orders) byStatus[o.status] += 1;

    const perCustomer = new Map<string, number>();
    for (const o of orders.filter(isLive)) perCustomer.set(o.customerId, (perCustomer.get(o.customerId) ?? 0) + 1);

    const ownIds = new Set(products.map((p) => p.id));
    const weeks = Array.from({ length: 8 }, (_, k) => {
      const index = 7 - k; // oldest first
      return { start: ref - (index + 1) * 7 * DAY, end: ref - index * 7 * DAY, added: 0, removed: 0 };
    });
    for (const m of movementsDb.all()) {
      if (!ownIds.has(m.productId) || m.reason === 'initial') continue;
      const t = Date.parse(m.createdAt);
      const w = weeks.find((x) => t > x.start && t <= x.end);
      if (!w) continue;
      if (m.delta > 0) w.added += m.delta;
      else w.removed += -m.delta;
    }

    return {
      salesByMonth: salesByMonth(orders, ref),
      topProducts: [...perProduct.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
      byCategory: [...perCategory.entries()]
        .map(([category, revenue]) => ({ category: category as Analytics['byCategory'][number]['category'], revenue }))
        .sort((a, b) => b.revenue - a.revenue),
      byStatus,
      customers: { total: perCustomer.size, repeat: [...perCustomer.values()].filter((n) => n >= 2).length },
      inventoryByWeek: weeks.map((w) => ({ weekStart: new Date(w.start).toISOString(), added: w.added, removed: w.removed })),
    };
  },
};
