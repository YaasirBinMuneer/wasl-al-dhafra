import type { AuthService } from '@/services/contracts/auth';
import { ServiceError } from '@/services/contracts/errors';

// PLACEHOLDER. Implement against the real backend once its specification is provided.
// Endpoints, token handling and session refresh are deliberately not invented here.
const notImplemented = (name: string): never => {
  throw new ServiceError('not_implemented', `auth.${name} is not connected to a backend yet`);
};

export const httpAuthService: AuthService = {
  getCurrentUser: async () => notImplemented('getCurrentUser'),
  signIn: async () => notImplemented('signIn'),
  signOut: async () => notImplemented('signOut'),
};
