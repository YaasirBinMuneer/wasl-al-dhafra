import { ServiceError } from '@/services/contracts/errors';
import type { PassportService } from '@/services/contracts/passport';

// PLACEHOLDER. Implement against the real backend once its specification is provided.
// The backend creates stamps itself (idempotently) and verifies attendance codes server-side.
const todo = (name: string): never => {
  throw new ServiceError('not_implemented', `${name} is not connected to a backend yet`);
};

export const httpPassportService: PassportService = {
  getPassport: async () => todo('passport.getPassport'),
  markSeen: async () => todo('passport.markSeen'),
  redeemAttendanceCode: async () => todo('passport.redeemAttendanceCode'),
};
