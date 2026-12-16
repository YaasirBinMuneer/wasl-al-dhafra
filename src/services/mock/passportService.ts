import { ServiceError } from '@/services/contracts/errors';
import type { PassportService, PassportStamp } from '@/services/contracts/passport';
import { eventsDb, farmsDb, productsDb, requireCustomer, stampsDb, type StampRecord } from './db';
import { patchProfile, profileRecord } from './profileService';
import { toFarmRef } from './publicService';
import { ATTENDANCE_CODES } from './seed/customer';
import { awardStamp } from './stamps';
import { delay } from './storage';

/** Stable, readable passport number derived from the account id (the backend would store one). */
function passportNumber(userId: string) {
  let h = 2166136261;
  for (const c of userId) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return `WSL-${String(h % 1_000_000).padStart(6, '0')}`;
}

function toView(s: StampRecord, seenAt: string): PassportStamp {
  const farm = s.farmId ? farmsDb.all().find((f) => f.id === s.farmId) : undefined;
  const product = s.productId ? productsDb.all().find((p) => p.id === s.productId) : undefined;
  const event = s.eventId ? eventsDb.all().find((e) => e.id === s.eventId) : undefined;
  return {
    id: s.id,
    type: s.type,
    earnedAt: s.at,
    isNew: s.at > seenAt,
    farm: farm && toFarmRef(farm),
    product: product && { id: product.id, name: product.name },
    event: event && { id: event.id, title: event.title },
  };
}

export const mockPassportService: PassportService = {
  async getPassport() {
    await delay();
    const user = requireCustomer();
    // Until the customer first opens the book, everything counts as new since they joined.
    const seenAt = profileRecord(user.id)?.passportSeenAt ?? user.createdAt;
    const stamps = stampsDb
      .all()
      .filter((s) => s.userId === user.id)
      .sort((a, b) => a.at.localeCompare(b.at))
      .map((s) => toView(s, seenAt));
    return { number: passportNumber(user.id), name: user.name, email: user.email, joinedAt: user.createdAt, stamps };
  },

  async markSeen() {
    await delay(40);
    patchProfile(requireCustomer().id, { passportSeenAt: new Date().toISOString() });
  },

  async redeemAttendanceCode(code) {
    await delay(200);
    const user = requireCustomer();
    const wanted = code.trim().toUpperCase();
    const eventId = wanted ? Object.keys(ATTENDANCE_CODES).find((id) => ATTENDANCE_CODES[id] === wanted) : undefined;
    const event = eventId ? eventsDb.all().find((e) => e.id === eventId) : undefined;
    if (!event) throw new ServiceError('invalid_input', 'invalid_code');
    const { stamp, created } = awardStamp(
      user.id, event.kind === 'experience' ? 'experience_joined' : 'event_attended', event.id,
      { eventId: event.id, farmId: event.farmId },
    );
    if (!stamp || !created) throw new ServiceError('invalid_input', 'already_collected');
    return toView(stamp, '');
  },
};
