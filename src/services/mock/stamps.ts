import type { StampType } from '@/services/contracts/passport';
import { generateId } from '@/lib/token';
import { DEMO_USERS } from './seed/users';
import { stampsDb, type StampRecord } from './db';

export interface AwardResult {
  stamp: StampRecord | null;
  /** False when the stamp already existed (idempotent) or the user is not a customer account. */
  created: boolean;
}

/**
 * The only way a stamp is ever created (the backend's job; the UI never calls it).
 * Idempotent: the same (user, type, key) never produces a second stamp. Only customer accounts
 * hold a passport, so anyone else (a farmer, or an order-only contact) is ignored.
 *
 * Keys used: farm_follow = farm id, qr_scan = product id, order_request and purchase_completed =
 * order id, event_attended and experience_joined = event id.
 */
export function awardStamp(
  userId: string, type: StampType, key: string, refs: { farmId?: string; productId?: string; eventId?: string } = {},
): AwardResult {
  if (!DEMO_USERS.some((u) => u.id === userId && u.role === 'customer')) return { stamp: null, created: false };
  const all = stampsDb.all();
  const existing = all.find((s) => s.userId === userId && s.type === type && s.key === key);
  if (existing) return { stamp: existing, created: false };
  const stamp: StampRecord = { id: generateId('st'), userId, type, key, ...refs, at: new Date().toISOString() };
  stampsDb.save([...all, stamp]);
  return { stamp, created: true };
}
