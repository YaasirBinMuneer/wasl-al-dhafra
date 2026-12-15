import {
  BookMarked, Boxes, CalendarDays, ClipboardList, Compass, Heart, LayoutDashboard, Leaf,
  Package, Settings, ShoppingBasket, Store, TrendingUp, UserCheck, Users, Wheat,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '@/services/contracts/types';

export interface NavItem {
  to: string;
  labelKey: string;
  icon?: LucideIcon;
  end?: boolean;
}

export const roleHome: Record<Role, string> = {
  admin: '/admin',
  farmer: '/farmer',
  customer: '/customer',
};

export const publicNav: NavItem[] = [
  { to: '/', labelKey: 'nav.public.home', end: true },
  { to: '/farms', labelKey: 'nav.public.farms' },
  { to: '/products', labelKey: 'nav.public.products' },
  { to: '/events', labelKey: 'nav.public.events' },
  { to: '/about', labelKey: 'nav.public.about' },
];

export const roleNav: Record<Role, NavItem[]> = {
  farmer: [
    { to: '/farmer', labelKey: 'nav.farmer.overview', icon: LayoutDashboard, end: true },
    { to: '/farmer/farm', labelKey: 'nav.farmer.farm', icon: Store },
    { to: '/farmer/produce', labelKey: 'nav.farmer.produce', icon: Wheat },
    { to: '/farmer/inventory', labelKey: 'nav.farmer.inventory', icon: Boxes },
    { to: '/farmer/orders', labelKey: 'nav.farmer.orders', icon: ClipboardList },
    { to: '/farmer/customers', labelKey: 'nav.farmer.customers', icon: Users },
    { to: '/farmer/analytics', labelKey: 'nav.farmer.analytics', icon: TrendingUp },
    { to: '/farmer/settings', labelKey: 'nav.farmer.settings', icon: Settings },
  ],
  customer: [
    { to: '/customer', labelKey: 'nav.customer.home', icon: Leaf, end: true },
    { to: '/customer/discover', labelKey: 'nav.customer.discover', icon: Compass },
    { to: '/customer/products', labelKey: 'nav.customer.products', icon: Package },
    { to: '/customer/following', labelKey: 'nav.customer.following', icon: Heart },
    { to: '/customer/orders', labelKey: 'nav.customer.orders', icon: ShoppingBasket },
    { to: '/customer/events', labelKey: 'nav.customer.events', icon: CalendarDays },
    { to: '/customer/passport', labelKey: 'nav.customer.passport', icon: BookMarked },
    { to: '/customer/settings', labelKey: 'nav.customer.settings', icon: Settings },
  ],
  admin: [
    { to: '/admin', labelKey: 'nav.admin.overview', icon: LayoutDashboard, end: true },
    { to: '/admin/applications', labelKey: 'nav.admin.applications', icon: UserCheck },
    { to: '/admin/farmers', labelKey: 'nav.admin.farmers', icon: Store },
    { to: '/admin/customers', labelKey: 'nav.admin.customers', icon: Users },
    { to: '/admin/products', labelKey: 'nav.admin.products', icon: Package },
    { to: '/admin/orders', labelKey: 'nav.admin.orders', icon: ClipboardList },
    { to: '/admin/events', labelKey: 'nav.admin.events', icon: CalendarDays },
    { to: '/admin/analytics', labelKey: 'nav.admin.analytics', icon: TrendingUp },
    { to: '/admin/settings', labelKey: 'nav.admin.settings', icon: Settings },
  ],
};
