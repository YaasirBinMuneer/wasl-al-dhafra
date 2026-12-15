import type { User } from '@/services/contracts/types';

// Demo accounts for development. Not real people.
export const DEMO_USERS: User[] = [
  {
    id: 'u-admin-1',
    role: 'admin',
    status: 'active',
    email: 'admin@wasl.test',
    name: { en: 'Mariam Al Mansoori', ar: 'مريم المنصوري' },
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'u-farmer-1',
    role: 'farmer',
    status: 'active',
    email: 'salem@wasl.test',
    name: { en: 'Salem Al Ameri', ar: 'سالم العامري' },
    createdAt: '2026-02-02T08:00:00Z',
  },
  {
    id: 'u-farmer-2',
    role: 'farmer',
    status: 'active',
    email: 'khalifa@wasl.test',
    name: { en: 'Khalifa Al Mazrouei', ar: 'خليفة المزروعي' },
    createdAt: '2026-02-14T08:00:00Z',
  },
  {
    id: 'u-farmer-3',
    role: 'farmer',
    status: 'pending',
    email: 'hamad@wasl.test',
    name: { en: 'Hamad Al Nuaimi', ar: 'حمد النعيمي' },
    createdAt: '2026-12-01T08:00:00Z',
  },
  {
    id: 'u-customer-1',
    role: 'customer',
    status: 'active',
    email: 'fatima@wasl.test',
    name: { en: 'Fatima Al Hosani', ar: 'فاطمة الحوسني' },
    createdAt: '2026-03-05T08:00:00Z',
  },
  {
    id: 'u-customer-2',
    role: 'customer',
    status: 'active',
    email: 'noura@wasl.test',
    name: { en: 'Noura Al Dhaheri', ar: 'نورة الظاهري' },
    createdAt: '2026-04-20T08:00:00Z',
  },
];
