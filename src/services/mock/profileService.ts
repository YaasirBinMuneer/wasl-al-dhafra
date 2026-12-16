import type { CustomerProfileService, NotificationPrefs } from '@/services/contracts/customer';
import { ServiceError } from '@/services/contracts/errors';
import { cleanLocalized, hasLocalized } from '@/lib/localized';
import { profilesDb, requireCustomer, type ProfileRecord } from './db';
import { delay } from './storage';

const PHONE = /^\+?[0-9 ()-]{7,20}$/;
export const DEFAULT_PREFS: NotificationPrefs = { farmUpdates: true, orderStatus: true };

export const profileRecord = (userId: string): ProfileRecord | undefined =>
  profilesDb.all().find((p) => p.userId === userId);

export const prefsFor = (userId: string): NotificationPrefs => profileRecord(userId)?.notifications ?? DEFAULT_PREFS;

/** Merges fields into the customer's profile record, creating it on first use. */
export function patchProfile(userId: string, patch: Partial<ProfileRecord>) {
  const all = profilesDb.all();
  const exists = all.some((p) => p.userId === userId);
  profilesDb.save(exists ? all.map((p) => (p.userId === userId ? { ...p, ...patch } : p)) : [...all, { userId, ...patch }]);
}

export const mockProfileService: CustomerProfileService = {
  async getMine() {
    await delay();
    const user = requireCustomer();
    const rec = profileRecord(user.id);
    return {
      name: user.name, // already includes the customer's own edit, if any
      email: user.email,
      phone: rec?.phone,
      language: rec?.language,
      notifications: prefsFor(user.id),
    };
  },

  async updateMine(input) {
    await delay(200);
    const user = requireCustomer();
    const name = cleanLocalized(input.name);
    if (!hasLocalized(name)) throw new ServiceError('invalid_input', 'name_required');
    const phone = input.phone?.trim() || undefined;
    if (phone && !PHONE.test(phone)) throw new ServiceError('invalid_input', 'invalid_phone');
    patchProfile(user.id, {
      name, phone, language: input.language === 'ar' ? 'ar' : 'en',
      notifications: { farmUpdates: Boolean(input.notifications.farmUpdates), orderStatus: Boolean(input.notifications.orderStatus) },
    });
    const rec = profileRecord(user.id);
    return { name, email: user.email, phone, language: rec?.language, notifications: prefsFor(user.id) };
  },
};
