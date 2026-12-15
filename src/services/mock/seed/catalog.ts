import type {
  Farm, InventoryMovement, MovementReason, Product, ProductCategory, ProductUnit, QrToken,
} from '@/services/contracts/catalog';
import type { LocalizedText } from '@/services/contracts/types';

const BASE = Date.parse('2026-12-10T09:00:00Z');
const daysAgo = (d: number) => new Date(BASE - d * 86_400_000).toISOString();

export const FARMS: Farm[] = [
  {
    id: 'f-1', ownerId: 'u-farmer-1', slug: 'al-ameri-farm',
    name: { en: 'Al Ameri Farm', ar: 'مزرعة العامري' },
    story: {
      en: 'A family date farm in Liwa, tended for three generations.',
      ar: 'مزرعة نخيل عائلية في ليوا، توارثتها ثلاثة أجيال.',
    },
    location: { en: 'Liwa Oasis', ar: 'واحة ليوا' },
    phone: '+971 50 000 0001', email: 'salem@wasl.test',
    categories: ['dates', 'vegetables', 'herbs', 'honey'], seasonMonths: [], photos: [],
    createdAt: daysAgo(120),
  },
  {
    id: 'f-2', ownerId: 'u-farmer-2', slug: 'al-mazrouei-farm',
    name: { en: 'Al Mazrouei Farm', ar: 'مزرعة المزروعي' },
    story: {
      en: 'Camel milk, citrus and vegetables from Madinat Zayed.',
      ar: 'حليب الإبل والحمضيات والخضروات من مدينة زايد.',
    },
    location: { en: 'Madinat Zayed', ar: 'مدينة زايد' },
    phone: '+971 50 000 0002', email: 'khalifa@wasl.test',
    categories: ['dairy', 'fruits', 'vegetables'], seasonMonths: [], photos: [],
    createdAt: daysAgo(100),
  },
];

interface SeedProduct {
  id: string; farmId: string; token: string;
  name: LocalizedText; variety: LocalizedText; description: LocalizedText;
  category: ProductCategory; unit: ProductUnit; price: number;
  quantity: number; lowStockThreshold: number; seasonMonths: number[];
  created: number; // days ago
  extras: Array<[number, MovementReason, number]>; // [delta, reason, days ago], oldest first
}

const SEED: SeedProduct[] = [
  { id: 'p-1', farmId: 'f-1', token: 'k3Vq9ZxT2mPaR7LdWb0eNc', category: 'dates', unit: 'kg', price: 45, quantity: 120, lowStockThreshold: 20, seasonMonths: [8, 9, 10], created: 40,
    name: { en: 'Khalas dates', ar: 'تمر خلاص' }, variety: { en: 'Khalas', ar: 'خلاص' },
    description: { en: 'Soft, caramel-sweet dates, hand-picked at full ripeness.', ar: 'تمر طري بحلاوة الكراميل، يُقطف يدويًا عند تمام النضج.' },
    extras: [[-15, 'sale', 12], [50, 'restock', 6], [-10, 'sale', 2]] },
  { id: 'p-2', farmId: 'f-1', token: 'Qd8sLw1HnYt4UeXr6ZkM5g', category: 'dates', unit: 'kg', price: 60, quantity: 18, lowStockThreshold: 20, seasonMonths: [8, 9, 10], created: 40,
    name: { en: 'Sukkari dates', ar: 'تمر سكري' }, variety: { en: 'Sukkari', ar: 'سكري' },
    description: { en: 'Golden, crisp-then-melting dates with a honeyed finish.', ar: 'تمر ذهبي يبدأ مقرمشًا ثم يذوب بنهاية تشبه العسل.' },
    extras: [[-12, 'sale', 9], [-5, 'sale', 3]] },
  { id: 'p-3', farmId: 'f-1', token: 'b7NcP0vJgA3WzTq9Rm2YxH', category: 'dates', unit: 'box', price: 25, quantity: 0, lowStockThreshold: 10, seasonMonths: [8, 9, 10], created: 38,
    name: { en: 'Khinaizi dates (500 g box)', ar: 'تمر خنيزي (علبة ٥٠٠ جم)' }, variety: { en: 'Khinaizi', ar: 'خنيزي' },
    description: { en: 'Dark, firm dates with a deep, slightly smoky sweetness.', ar: 'تمر داكن متماسك بحلاوة عميقة ولمسة دخانية خفيفة.' },
    extras: [[-20, 'sale', 5], [-10, 'sale', 2]] },
  { id: 'p-4', farmId: 'f-1', token: 'Xt5eMa8KfD1RuB4oWn7ZcS', category: 'vegetables', unit: 'kg', price: 8, quantity: 60, lowStockThreshold: 15, seasonMonths: [11, 12, 1, 2, 3], created: 30,
    name: { en: 'Greenhouse tomatoes', ar: 'طماطم البيوت المحمية' }, variety: { en: 'Vine-ripened', ar: 'ناضجة على العود' },
    description: { en: 'Firm, juicy tomatoes grown under shade nets.', ar: 'طماطم متماسكة وعصيرية تُزرع تحت شبكات التظليل.' },
    extras: [[-8, 'sale', 4]] },
  { id: 'p-5', farmId: 'f-1', token: 'Lg2yHs6QvC9TjE0pAz3NbW', category: 'honey', unit: 'jar', price: 30, quantity: 40, lowStockThreshold: 10, seasonMonths: [], created: 25,
    name: { en: 'Date molasses (dibs)', ar: 'دبس التمر' }, variety: { en: 'Pressed Khalas', ar: 'خلاص معصور' },
    description: { en: 'Slow-cooked date syrup, 350 g jar. Spoon it on yoghurt or bread.', ar: 'دبس تمر مطبوخ ببطء، مرطبان ٣٥٠ جم. يُقدَّم مع اللبن أو الخبز.' },
    extras: [] },
  { id: 'p-6', farmId: 'f-1', token: 'Zr4uKb1WoF8DhY5nJq2VeT', category: 'herbs', unit: 'bunch', price: 3, quantity: 80, lowStockThreshold: 20, seasonMonths: [10, 11, 12, 1, 2, 3, 4], created: 20,
    name: { en: 'Fresh mint', ar: 'نعناع طازج' }, variety: { en: 'Garden mint', ar: 'نعناع بلدي' },
    description: { en: 'Picked in the morning, bunched by hand.', ar: 'يُقطف صباحًا ويُربط يدويًا.' },
    extras: [[-20, 'sale', 3]] },
  { id: 'p-7', farmId: 'f-2', token: 'Hw9aCn3SdE6MpU1tGy0RfB', category: 'dairy', unit: 'liter', price: 18, quantity: 30, lowStockThreshold: 10, seasonMonths: [], created: 45,
    name: { en: 'Fresh camel milk', ar: 'حليب إبل طازج' }, variety: { en: 'Raw, chilled', ar: 'خام ومبرّد' },
    description: { en: 'Collected daily and kept chilled. Collect within two days.', ar: 'يُجمع يوميًا ويُحفظ مبرّدًا. يُستلم خلال يومين.' },
    extras: [[-6, 'sale', 2]] },
  { id: 'p-8', farmId: 'f-2', token: 'Vm7pTe2XqA5JkN8cLh1ZdS', category: 'fruits', unit: 'kg', price: 12, quantity: 50, lowStockThreshold: 10, seasonMonths: [11, 12, 1, 2], created: 35,
    name: { en: 'Liwa lemons', ar: 'ليمون ليوا' }, variety: { en: 'Local lemon', ar: 'ليمون محلي' },
    description: { en: 'Thin-skinned, very juicy, strongly fragrant.', ar: 'قشرة رقيقة وعصيرية جدًا برائحة قوية.' },
    extras: [] },
  { id: 'p-9', farmId: 'f-2', token: 'Gc1nRb4YzU8WoD6sKj3PaE', category: 'vegetables', unit: 'kg', price: 6, quantity: 14, lowStockThreshold: 15, seasonMonths: [10, 11, 12, 1, 2, 3], created: 28,
    name: { en: 'Crisp cucumbers', ar: 'خيار مقرمش' }, variety: { en: 'Baby cucumber', ar: 'خيار صغير' },
    description: { en: 'Small, thin-skinned cucumbers, harvested to order.', ar: 'خيار صغير بقشرة رقيقة يُحصد عند الطلب.' },
    extras: [[-16, 'sale', 1]] },
];

const lastTouched = (s: SeedProduct) => Math.min(s.created, ...s.extras.map((e) => e[2]));

export const PRODUCTS: Product[] = SEED.map((s) => ({
  id: s.id, farmId: s.farmId, name: s.name, description: s.description, variety: s.variety,
  category: s.category, unit: s.unit, price: s.price, quantity: s.quantity,
  lowStockThreshold: s.lowStockThreshold, isAvailable: true, seasonMonths: s.seasonMonths,
  archived: false, createdAt: daysAgo(s.created), updatedAt: daysAgo(lastTouched(s)),
}));

export const QR_TOKENS: QrToken[] = SEED.map((s) => ({
  id: `qr-${s.id}`, productId: s.id, token: s.token, status: 'active', batchId: null, createdAt: daysAgo(s.created),
}));

export const MOVEMENTS: InventoryMovement[] = SEED.flatMap((s) => {
  const start = s.quantity - s.extras.reduce((sum, e) => sum + e[0], 0);
  let running = start;
  const list: InventoryMovement[] = [
    { id: `mv-${s.id}-0`, productId: s.id, delta: start, quantityAfter: start, reason: 'initial', createdAt: daysAgo(s.created) },
  ];
  s.extras.forEach(([delta, reason, ago], i) => {
    running += delta;
    list.push({ id: `mv-${s.id}-${i + 1}`, productId: s.id, delta, quantityAfter: running, reason, createdAt: daysAgo(ago) });
  });
  return list;
});
