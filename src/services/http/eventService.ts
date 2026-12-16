import { ServiceError } from '@/services/contracts/errors';
import type { EventService } from '@/services/contracts/events';

// PLACEHOLDER. Implement against the real backend once its specification is provided.
const todo = (name: string): never => {
  throw new ServiceError('not_implemented', `${name} is not connected to a backend yet`);
};

export const httpEventService: EventService = {
  list: async () => todo('events.list'),
  getById: async () => todo('events.getById'),
  listAnnouncements: async () => todo('events.listAnnouncements'),
  setSaved: async () => todo('events.setSaved'),
  register: async () => todo('events.register'),
  cancelRegistration: async () => todo('events.cancelRegistration'),
};
