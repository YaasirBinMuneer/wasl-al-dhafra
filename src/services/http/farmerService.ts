import type { AnalyticsService, CustomerService, OrderService } from '@/services/contracts/orders';
import { ServiceError } from '@/services/contracts/errors';

// PLACEHOLDERS. Implement against the real backend. Order status transitions and stock effects
// must be enforced server-side, atomically. Customer and analytics data should come from
// database views (see docs/database.md in Stage 5).
const todo = (name: string): never => {
  throw new ServiceError('not_implemented', `${name} is not connected to a backend yet`);
};

export const httpOrderService: OrderService = {
  listMine: async () => todo('orders.listMine'),
  updateStatus: async () => todo('orders.updateStatus'),
};
export const httpCustomerService: CustomerService = {
  listMine: async () => todo('customers.listMine'),
};
export const httpAnalyticsService: AnalyticsService = {
  getOverview: async () => todo('analytics.getOverview'),
  getAnalytics: async () => todo('analytics.getAnalytics'),
};
