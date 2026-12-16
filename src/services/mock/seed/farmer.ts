import type { FarmUpdate } from '@/services/contracts/catalog';
import type { Order, OrderItem, OrderStatus } from '@/services/contracts/orders';
import type { LocalizedText } from '@/services/contracts/types';
import { PRODUCTS } from './catalog';

const BASE = Date.parse('2026-12-10T09:00:00Z');
const at = (days: number, hours = 0) => new Date(BASE - days * 86_400_000 + hours * 3_600_000).toISOString();

interface Person { id: string; name: LocalizedText; phone?: string }
// Phone numbers appear only for customers who consented to share contact details.
const fatima: Person = { id: 'u-customer-1', name: { en: 'Fatima Al Hosani', ar: 'فاطمة الحوسني' }, phone: '+971 55 000 0101' };
const noura: Person = { id: 'u-customer-2', name: { en: 'Noura Al Dhaheri', ar: 'نورة الظاهري' } };
const rashid: Person = { id: 'c-ext-1', name: { en: 'Rashid Al Kaabi', ar: 'راشد الكعبي' }, phone: '+971 52 000 0102' };
const aisha: Person = { id: 'c-ext-2', name: { en: 'Aisha Al Shamsi', ar: 'عائشة الشامسي' } };

const PATH: Record<OrderStatus, OrderStatus[]> = {
  pending: ['pending'],
  confirmed: ['pending', 'confirmed'],
  ready: ['pending', 'confirmed', 'ready'],
  dispatched: ['pending', 'confirmed', 'ready', 'dispatched'],
  completed: ['pending', 'confirmed', 'ready', 'completed'],
  rejected: ['pending', 'rejected'],
  cancelled: ['pending', 'confirmed', 'cancelled'],
};

function mk(
  id: string, farmId: string, who: Person, lines: Array<[string, number]>,
  status: OrderStatus, daysAgo: number, extra: { note?: string; rejectionReason?: string } = {},
): Order {
  const items: OrderItem[] = lines.map(([pid, quantity]) => {
    const p = PRODUCTS.find((x) => x.id === pid)!;
    return { productId: pid, name: p.name, unit: p.unit, unitPrice: p.price, quantity };
  });
  const history = PATH[status].map((s, i) => ({ status: s, at: at(daysAgo, i * 4) }));
  return {
    id, farmId, customerId: who.id, customerName: who.name, customerPhone: who.phone, items,
    total: items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    status, history, createdAt: history[0].at, updatedAt: history[history.length - 1].at, ...extra,
  };
}

export const ORDERS: Order[] = [
  mk('o-1', 'f-1', fatima, [['p-1', 3]], 'completed', 160),
  mk('o-2', 'f-1', rashid, [['p-5', 2], ['p-4', 4]], 'completed', 120),
  mk('o-3', 'f-1', fatima, [['p-1', 4], ['p-6', 5]], 'completed', 95),
  mk('o-4', 'f-1', aisha, [['p-2', 2]], 'completed', 70),
  mk('o-5', 'f-1', fatima, [['p-5', 3]], 'completed', 55),
  mk('o-6', 'f-1', rashid, [['p-1', 6]], 'completed', 40),
  mk('o-16', 'f-1', rashid, [['p-6', 4]], 'cancelled', 30),
  mk('o-7', 'f-1', noura, [['p-4', 5], ['p-6', 6]], 'completed', 28),
  mk('o-8', 'f-1', fatima, [['p-2', 3], ['p-5', 1]], 'completed', 20),
  mk('o-15', 'f-1', noura, [['p-3', 3]], 'rejected', 15, { rejectionReason: 'Out of stock until next harvest.' }),
  mk('o-9', 'f-1', aisha, [['p-1', 4]], 'completed', 12),
  mk('o-10', 'f-1', fatima, [['p-4', 3]], 'completed', 6),
  mk('o-11', 'f-1', noura, [['p-1', 5]], 'confirmed', 3),
  mk('o-12', 'f-1', rashid, [['p-5', 2]], 'ready', 2),
  mk('o-13', 'f-1', fatima, [['p-1', 4], ['p-2', 2]], 'pending', 1, { note: 'Please pack in a gift box.' }),
  mk('o-14', 'f-1', aisha, [['p-4', 6]], 'pending', 0),
  mk('o-17', 'f-2', fatima, [['p-7', 4]], 'completed', 50),
  mk('o-18', 'f-2', noura, [['p-8', 3], ['p-9', 2]], 'completed', 25),
  mk('o-19', 'f-2', fatima, [['p-7', 3]], 'confirmed', 4),
  mk('o-20', 'f-2', rashid, [['p-8', 5]], 'pending', 1),
];

export const FARM_UPDATES: FarmUpdate[] = [
  {
    id: 'fu-1', farmId: 'f-1', createdAt: at(20),
    title: { en: 'The Khalas harvest has started', ar: 'بدأ موسم حصاد الخلاص' },
    body: { en: 'Fresh Khalas is being picked this week. Order early for the best selection.', ar: 'نقطف الخلاص الطازج هذا الأسبوع. اطلب مبكرًا لأفضل اختيار.' },
  },
  {
    id: 'fu-2', farmId: 'f-1', createdAt: at(8),
    title: { en: 'New: date molasses', ar: 'جديد: دبس التمر' },
    body: { en: 'Our slow-cooked date molasses is now available in 350 g jars.', ar: 'دبس التمر المطبوخ ببطء متوفر الآن في مرطبانات ٣٥٠ جم.' },
  },
];
