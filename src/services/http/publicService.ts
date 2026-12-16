import { ServiceError } from '@/services/contracts/errors';
import type { PublicService } from '@/services/contracts/public';

// PLACEHOLDER. Implement against the real backend once its specification is provided.
const todo = (name: string): never => {
  throw new ServiceError('not_implemented', `${name} is not connected to a backend yet`);
};

export const httpPublicService: PublicService = {
  listFarms: async () => todo('public.listFarms'),
  getFarmBySlug: async () => todo('public.getFarmBySlug'),
  listProducts: async () => todo('public.listProducts'),
  getProductById: async () => todo('public.getProductById'),
  resolveToken: async () => todo('public.resolveToken'),
};
