import type { ReactElement } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { PlaceholderPage } from '@/components/shared/PlaceholderPage';
import { SignInPage } from '@/features/auth/SignInPage';
import { CustomerEventsPage } from '@/features/customer/CustomerEventsPage';
import { CustomerHomePage } from '@/features/customer/CustomerHomePage';
import { CustomerOrdersPage } from '@/features/customer/CustomerOrdersPage';
import { CustomerProductsPage } from '@/features/customer/CustomerProductsPage';
import { CustomerSettingsPage } from '@/features/customer/SettingsPage';
import { DiscoverPage } from '@/features/customer/DiscoverPage';
import { FollowingPage } from '@/features/customer/FollowingPage';
import { PassportPage } from '@/features/passport/PassportPage';
import { EventDetailPage } from '@/features/events/EventDetailPage';
import { EventsPage } from '@/features/events/EventsPage';
import { AboutPage } from '@/features/public/AboutPage';
import { FarmProfilePage } from '@/features/public/FarmProfilePage';
import { FarmsPage } from '@/features/public/FarmsPage';
import { HomePage } from '@/features/public/HomePage';
import { ProductDetailPage } from '@/features/public/ProductDetailPage';
import { ProductsPage } from '@/features/public/ProductsPage';
import { QrLandingPage } from '@/features/public/QrLandingPage';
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
  '/customer': <CustomerHomePage />,
  '/customer/discover': <DiscoverPage />,
  '/customer/following': <FollowingPage />,
  '/customer/orders': <CustomerOrdersPage />,
  '/customer/events': <CustomerEventsPage />,
  '/customer/passport': <PassportPage />,
  '/customer/settings': <CustomerSettingsPage />,
  '/customer/products': <CustomerProductsPage />,
};

function dashboardChildren(role: Role): RouteObject[] {
  return roleNav[role].map((item) => {
    const element = realPages[item.to] ?? <PlaceholderPage titleKey={item.labelKey} stage={stageFor[role]} />;
    return item.end ? { index: true, element } : { path: item.to.slice(role.length + 2), element };
  });
}

export const router = createBrowserRouter([
  {
    element: <AppRoot />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'signin', element: <SignInPage /> },
          { path: 'farms', element: <FarmsPage /> },
          { path: 'farms/:slug', element: <FarmProfilePage /> },
          { path: 'products', element: <ProductsPage /> },
          { path: 'products/:id', element: <ProductDetailPage /> },
          { path: 'about', element: <AboutPage /> },
          { path: 'p/:token', element: <QrLandingPage /> },
          { path: 'events', element: <EventsPage /> },
          { path: 'events/:id', element: <EventDetailPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      ...(['farmer', 'customer', 'admin'] as const).map<RouteObject>((role) => ({
        path: role,
        element: <RequireRole role={role} />,
        children: [
          {
            element: <DashboardLayout role={role} />,
            // The passport is opened from the sidebar, so it is not in the navigation list.
            children: [
              ...dashboardChildren(role),
              ...(role === 'customer' ? [{ path: 'passport', element: <PassportPage /> }] : []),
            ],
          },
        ],
      })),
    ],
  },
]);
