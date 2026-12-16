import type { Announcement, EventItem } from '@/services/contracts/events';
import type { FollowRecord, StampRecord } from '../db';

const BASE = Date.parse('2026-12-10T09:00:00Z');
const daysAgo = (d: number) => new Date(BASE - d * 86_400_000).toISOString();

// Fatima already follows Al Ameri Farm; Noura follows nobody, so both states can be tested.
export const FOLLOWS: FollowRecord[] = [
  { id: 'fo-1', userId: 'u-customer-1', farmId: 'f-1', followedAt: daysAgo(100), notify: true },
];

// Sample passports. Keys follow the rules in mock/stamps.ts, so the live services stay consistent with
// them: Fatima has "many" stamps (two stamp pages), Noura has "few" (the guidance state).
const st = (id: string, userId: string, type: StampRecord['type'], key: string, days: number, refs: Partial<StampRecord> = {}): StampRecord =>
  ({ id, userId, type, key, at: daysAgo(days), ...refs });

export const STAMPS: StampRecord[] = [
  st('st-1', 'u-customer-1', 'farm_follow', 'f-1', 100, { farmId: 'f-1' }),
  st('st-2', 'u-customer-1', 'qr_scan', 'p-1', 98, { productId: 'p-1', farmId: 'f-1' }),
  st('st-3', 'u-customer-1', 'purchase_completed', 'o-1', 90, { farmId: 'f-1' }),
  st('st-4', 'u-customer-1', 'qr_scan', 'p-2', 70, { productId: 'p-2', farmId: 'f-1' }),
  st('st-5', 'u-customer-1', 'location_visit', 'f-1', 60, { farmId: 'f-1' }),
  st('st-6', 'u-customer-1', 'purchase_completed', 'o-17', 50, { farmId: 'f-2' }),
  st('st-7', 'u-customer-1', 'qr_scan', 'p-7', 49, { productId: 'p-7', farmId: 'f-2' }),
  st('st-8', 'u-customer-1', 'purchase_completed', 'o-10', 6, { farmId: 'f-1' }),
  st('st-9', 'u-customer-1', 'order_request', 'o-13', 1, { farmId: 'f-1' }),
  st('st-10', 'u-customer-2', 'qr_scan', 'p-4', 40, { productId: 'p-4', farmId: 'f-1' }),
  st('st-11', 'u-customer-2', 'purchase_completed', 'o-7', 28, { farmId: 'f-1' }),
  st('st-12', 'u-customer-2', 'order_request', 'o-11', 3, { farmId: 'f-1' }),
];

/**
 * Demo stand-in for the verification codes organisers issue at an event (admin tooling is Stage 4).
 * Kept out of storage and out of every public type: a code proves you were there.
 */
export const ATTENDANCE_CODES: Record<string, string> = {
  'ev-1': 'MARKET26', 'ev-2': 'DATES27', 'ev-3': 'CHEESE27', 'ev-4': 'HARVEST27',
  'ex-1': 'TOUR27', 'ex-2': 'PICK27', 'ex-3': 'CAMEL27',
};

/** Stored event. `bookedElsewhere` are seats already taken outside this demo's registrations. */
export type StoredEvent = Omit<EventItem, 'spotsLeft' | 'viewer' | 'farm'> & {
  farmId?: string;
  bookedElsewhere: number;
};

export const EVENTS: StoredEvent[] = [
  {
    id: 'ev-1', kind: 'event', category: 'market', farmId: undefined,
    title: { en: "Al Dhafra Farmers' Market", ar: 'سوق مزارعي الظفرة' },
    summary: { en: 'A morning market with growers from across the region.', ar: 'سوق صباحي يجمع المزارعين من أنحاء المنطقة.' },
    description: {
      en: 'Meet the growers, taste seasonal produce and collect orders in person. Dates, vegetables, honey and dairy from Al Dhafra farms, all in one place.',
      ar: 'التقِ بالمزارعين وتذوّق منتجات الموسم واستلم طلباتك مباشرةً. تمور وخضروات وعسل وألبان من مزارع الظفرة في مكان واحد.',
    },
    location: { en: 'Madinat Zayed Community Hall', ar: 'قاعة مجتمع مدينة زايد' },
    startsAt: '2026-12-26T09:00:00+04:00', endsAt: '2026-12-26T14:00:00+04:00',
    fee: 0, capacity: null, bookedElsewhere: 0,
  },
  {
    id: 'ev-2', kind: 'event', category: 'tasting', farmId: 'f-1',
    title: { en: 'Date Tasting Evening', ar: 'أمسية تذوّق التمور' },
    summary: { en: 'Taste Khalas, Sukkari and Khinaizi side by side.', ar: 'تذوّق الخلاص والسكري والخنيزي جنبًا إلى جنب.' },
    description: {
      en: 'Salem Al Ameri guides a relaxed tasting of three date varieties with Arabic coffee, and explains how each is grown and harvested.',
      ar: 'يقود سالم العامري جلسة تذوّق هادئة لثلاثة أصناف من التمور مع القهوة العربية، ويشرح كيف يُزرع كل صنف ويُحصد.',
    },
    location: { en: 'Al Ameri Farm, Liwa Oasis', ar: 'مزرعة العامري، واحة ليوا' },
    startsAt: '2027-01-09T17:00:00+04:00', endsAt: '2027-01-09T19:00:00+04:00',
    fee: 0, capacity: 30, bookedElsewhere: 18,
  },
  {
    id: 'ev-3', kind: 'event', category: 'workshop', farmId: 'f-2',
    title: { en: 'Camel Milk Cheese Workshop', ar: 'ورشة جبن حليب الإبل' },
    summary: { en: 'Learn to make fresh cheese from camel milk.', ar: 'تعلّم صنع الجبن الطازج من حليب الإبل.' },
    description: {
      en: 'A hands-on session with the Al Mazrouei family. You take home what you make. The fee is paid to the host on the day, not through Wasl.',
      ar: 'جلسة عملية مع عائلة المزروعي، وتأخذ معك ما تصنعه. تُدفع الرسوم للمضيف في اليوم نفسه وليس عبر وصل.',
    },
    location: { en: 'Al Mazrouei Farm, Madinat Zayed', ar: 'مزرعة المزروعي، مدينة زايد' },
    startsAt: '2027-01-23T10:00:00+04:00', endsAt: '2027-01-23T12:30:00+04:00',
    fee: 80, capacity: 16, bookedElsewhere: 14,
  },
  {
    id: 'ev-4', kind: 'event', category: 'festival', farmId: undefined,
    title: { en: 'Winter Harvest Festival', ar: 'مهرجان حصاد الشتاء' },
    summary: { en: 'An evening of food, crafts and music in Liwa.', ar: 'أمسية من الطعام والحرف والموسيقى في ليوا.' },
    description: {
      en: 'Celebrate the winter harvest with farm stalls, live demonstrations and traditional music. Free to attend; let us know you are coming so we can plan.',
      ar: 'احتفِ بحصاد الشتاء مع أكشاك المزارع وعروض حيّة وموسيقى تراثية. الدخول مجاني، أخبرنا بحضورك لنستعد.',
    },
    location: { en: 'Liwa Oasis', ar: 'واحة ليوا' },
    startsAt: '2027-02-06T16:00:00+04:00', endsAt: '2027-02-06T22:00:00+04:00',
    fee: 0, capacity: null, bookedElsewhere: 0,
  },
  {
    id: 'ex-1', kind: 'experience', category: 'tour', farmId: 'f-1',
    title: { en: 'Date Palm Farm Tour', ar: 'جولة في مزرعة النخيل' },
    summary: { en: 'Walk the palms with the family who tend them.', ar: 'تجوّل بين النخيل مع العائلة التي ترعاها.' },
    description: {
      en: 'A guided walk through the palm groves and the packing house, finishing with dates and coffee. Suitable for families. Wear walking shoes.',
      ar: 'جولة مع مرشد بين بساتين النخيل ومصنع التعبئة، وتنتهي بالتمر والقهوة. مناسبة للعائلات. يُنصح بارتداء حذاء مريح.',
    },
    location: { en: 'Al Ameri Farm, Liwa Oasis', ar: 'مزرعة العامري، واحة ليوا' },
    startsAt: '2027-01-02T08:00:00+04:00', endsAt: '2027-01-02T10:00:00+04:00',
    fee: 40, capacity: 12, bookedElsewhere: 5,
  },
  {
    id: 'ex-2', kind: 'experience', category: 'workshop', farmId: 'f-1',
    title: { en: 'Pick Your Own Greenhouse Vegetables', ar: 'اقطف خضروات البيوت المحمية بنفسك' },
    summary: { en: 'Harvest tomatoes and herbs, then take them home.', ar: 'اقطف الطماطم والأعشاب وخذها معك.' },
    description: {
      en: 'Spend a cool morning in the greenhouse picking your own produce, with tips on growing in the desert. Produce is weighed and paid for at the farm.',
      ar: 'اقضِ صباحًا لطيفًا في البيت المحمي لتقطف منتجاتك بنفسك مع نصائح للزراعة في الصحراء. تُوزن المنتجات وتُدفع قيمتها في المزرعة.',
    },
    location: { en: 'Al Ameri Farm, Liwa Oasis', ar: 'مزرعة العامري، واحة ليوا' },
    startsAt: '2027-01-10T09:00:00+04:00', endsAt: '2027-01-10T11:00:00+04:00',
    fee: 25, capacity: 10, bookedElsewhere: 3,
  },
  {
    id: 'ex-3', kind: 'experience', category: 'tasting', farmId: 'f-2',
    title: { en: 'Camel Dairy Visit and Tasting', ar: 'زيارة مزرعة الألبان وتذوّق' },
    summary: { en: 'Meet the herd and taste fresh camel milk.', ar: 'تعرّف على القطيع وتذوّق حليب الإبل الطازج.' },
    description: {
      en: 'Watch the morning milking, meet the herd and taste fresh camel milk and labneh. Small groups only.',
      ar: 'شاهد الحلب الصباحي وتعرّف على القطيع وتذوّق حليب الإبل الطازج واللبنة. مجموعات صغيرة فقط.',
    },
    location: { en: 'Al Mazrouei Farm, Madinat Zayed', ar: 'مزرعة المزروعي، مدينة زايد' },
    startsAt: '2027-01-30T07:30:00+04:00', endsAt: '2027-01-30T09:30:00+04:00',
    fee: 50, capacity: 10, bookedElsewhere: 4,
  },
];

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'an-1', createdAt: daysAgo(5),
    title: { en: 'Winter harvest season is here', ar: 'بدأ موسم الحصاد الشتوي' },
    body: {
      en: 'Greenhouse vegetables and fresh herbs are now arriving from Al Dhafra farms. Farms confirm requests as stock allows.',
      ar: 'تصل الآن خضروات البيوت المحمية والأعشاب الطازجة من مزارع الظفرة. تؤكد المزارع الطلبات بحسب المخزون المتاح.',
    },
  },
  {
    id: 'an-2', createdAt: daysAgo(2),
    title: { en: 'Winter events are open for requests', ar: 'فعاليات الشتاء مفتوحة لتسجيل الاهتمام' },
    body: {
      en: 'Tell us you are interested in the farmers market, tastings and farm visits. Nothing is charged through Wasl.',
      ar: 'أخبرنا باهتمامك بسوق المزارعين وجلسات التذوّق وزيارات المزارع. لا يتم أي خصم عبر وصل.',
    },
  },
];
