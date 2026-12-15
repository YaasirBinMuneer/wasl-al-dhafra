import type { ReactElement } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { PlaceholderPage } from '@/components/shared/PlaceholderPage';
import { SignInPage } from '@/features/auth/SignInPage';
import { HomePage } from '@/features/public/HomePage';
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage';
import { CustomersPage } from '@/features/customers/CustomersPage';
import { MyFarmPage } from '@/features/farm/MyFarmPage';
import { InventoryPage } from '@/features/inventory/InventoryPage';
import { OrdersPage } from '@/features/orders/OrdersPage';
import { OverviewPage } from '@/features/overview/OverviewPage';
import { ProducePage } from '@/features/produce/ProducePage';
import type { Role } from '@/services/contracts/types';
import { AppRoot } from './AppRoot';
import { DashboardLayout } from './DashboardLayout';
import { RequireRole } from './guards';
import { NotFoundPage } from './NotFoundPage';
import { roleNav } from './navigation';
import { PublicLayout } from './PublicLayout';

// Stage in which each area's real screens are built (see docs/PROGRESS.md).
const stageFor: Record<Role, number> = { farmer: 2, customer: 3, admin: 4 };

// Screens that are built; everything else stays a labelled placeholder.
const realPages: Record<string, ReactElement> = {
  '/farmer': <OverviewPage />,
  '/farmer/farm': <MyFarmPage />,
  '/farmer/orders': <OrdersPage />,
  '/farmer/customers': <CustomersPage />,
  '/farmer/analytics': <AnalyticsPage />,
  '/farmer/produce': <ProducePage />,
  '/farmer/inventory': <InventoryPage />,
};

function dashboardChildren(role: Role): RouteObject[] {
  return roleNav[role].map((item) => {
    const element = realPages[item.to] ?? <PlaceholderPage titleKey={item.labelKey} stage={stageFor[role]} />;
    return item.end ? { index: true, element } : { path: item.to.slice(role.length + 2), element };
  });
}

const publicPlaceholders: Array<{ path: string; titleKey: string }> = [
  { path: 'farms', titleKey: 'nav.public.farms' },
  { path: 'products', titleKey: 'nav.public.products' },
  { path: 'events', titleKey: 'nav.public.events' },
  { path: 'about', titleKey: 'nav.public.about' },
  { path: 'p/:token', titleKey: 'nav.public.products' }, // QR landing page (Stage 3)
];

export const router = createBrowserRouter([
  {
    element: <AppRoot />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'signin', element: <SignInPage /> },
          ...publicPlaceholders.map((p) => ({
            path: p.path,
            element: <PlaceholderPage titleKey={p.titleKey} stage={3} />,
          })),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      ...(['farmer', 'customer', 'admin'] as const).map<RouteObject>((role) => ({
        path: role,
        element: <RequireRole role={role} />,
        children: [{ element: <DashboardLayout role={role} />, children: dashboardChildren(role) }],
      })),
    ],
  },
]);
