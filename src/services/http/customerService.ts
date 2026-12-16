import type {
  CustomerHomeService, CustomerOrderService, CustomerProfileService, FollowService,
} from '@/services/contracts/customer';
import { ServiceError } from '@/services/contracts/errors';

// PLACEHOLDERS. Implement against the real backend once its specification is provided.
// The backend must resolve "me" from the session, require an active customer account, validate
// quantities and stock on order creation, and create passport stamps itself (never the client).
const todo = (name: string): never => {
  throw new ServiceError('not_implemented', `${name} is not connected to a backend yet`);
};

export const httpFollowService: FollowService = {
  listMine: async () => todo('follows.listMine'),
  follow: async () => todo('follows.follow'),
  unfollow: async () => todo('follows.unfollow'),
  setNotify: async () => todo('follows.setNotify'),
  listUpdates: async () => todo('follows.listUpdates'),
};

export const httpCustomerOrderService: CustomerOrderService = {
  listMine: async () => todo('customerOrders.listMine'),
  create: async () => todo('customerOrders.create'),
  cancel: async () => todo('customerOrders.cancel'),
  reorder: async () => todo('customerOrders.reorder'),
};

export const httpCustomerProfileService: CustomerProfileService = {
  getMine: async () => todo('profile.getMine'),
  updateMine: async () => todo('profile.updateMine'),
};

export const httpCustomerHomeService: CustomerHomeService = {
  getHome: async () => todo('home.getHome'),
  recordProductView: async () => todo('home.recordProductView'),
  listNotifications: async () => todo('home.listNotifications'),
  markNotificationsRead: async () => todo('home.markNotificationsRead'),
};
