import { ServiceError } from '@/services/contracts/errors';
import type { EventFilters, EventItem, EventService } from '@/services/contracts/events';
import type { User } from '@/services/contracts/types';
import { generateId } from '@/lib/token';
import {
  announcementsDb, eventsDb, farmsDb, isFarmApproved, registrationsDb, requireCustomer, savedEventsDb, sessionUser,
  type RegistrationRecord,
} from './db';
import type { StoredEvent } from './seed/customer';
import { toFarmRef } from './publicService';
import { delay } from './storage';

const MAX_GUESTS = 6;
const MAX_NOTE = 300;
const bad = (code: string): never => {
  throw new ServiceError('invalid_input', code);
};

const isActive = (r: RegistrationRecord) => r.status === 'requested' || r.status === 'confirmed';
const hasEnded = (e: StoredEvent) => Date.parse(e.endsAt ?? e.startsAt) < Date.now();

/** Adds derived capacity and, for a signed-in customer, their own saved/registration state. */
export function toEventItem(e: StoredEvent, viewer?: User): EventItem {
  const registrations = registrationsDb.all().filter((r) => r.eventId === e.id);
  const taken = e.bookedElsewhere + registrations.filter(isActive).reduce((s, r) => s + r.guests, 0);
  const farm = e.farmId ? farmsDb.all().find((f) => f.id === e.farmId && isFarmApproved(f)) : undefined;
  const { farmId: _farmId, bookedElsewhere: _booked, ...rest } = e;
  void _farmId; void _booked;
  const item: EventItem = {
    ...rest,
    farm: farm ? toFarmRef(farm) : undefined,
    spotsLeft: e.capacity === null ? null : Math.max(0, e.capacity - taken),
  };
  if (viewer?.role === 'customer') {
    const mine = registrations.filter((r) => r.userId === viewer.id).sort((a, b) => b.at.localeCompare(a.at))[0];
    item.viewer = {
      saved: savedEventsDb.all().some((s) => s.userId === viewer.id && s.eventId === e.id),
      registration: mine && { status: mine.status, guests: mine.guests, at: mine.at },
    };
  }
  return item;
}

export function listEventItems(filters: EventFilters = {}, viewer?: User): EventItem[] {
  return eventsDb
    .all()
    .filter((e) => !filters.kind || e.kind === filters.kind)
    .filter((e) => !filters.category || e.category === filters.category)
    .filter((e) => filters.includePast || !hasEnded(e))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((e) => toEventItem(e, viewer));
}

function find(id: string): StoredEvent {
  const e = eventsDb.all().find((x) => x.id === id);
  if (!e) throw new ServiceError('not_found');
  return e;
}

export const mockEventService: EventService = {
  async list(filters) {
    await delay();
    return listEventItems(filters, sessionUser());
  },

  async getById(id) {
    await delay();
    return toEventItem(find(id), sessionUser());
  },

  async listAnnouncements() {
    await delay();
    return announcementsDb.all().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async setSaved(id, saved) {
    await delay(60);
    const user = requireCustomer();
    const event = find(id);
    const rest = savedEventsDb.all().filter((s) => !(s.userId === user.id && s.eventId === id));
    savedEventsDb.save(saved ? [...rest, { userId: user.id, eventId: id }] : rest);
    return toEventItem(event, user);
  },

  async register(id, input) {
    await delay(200);
    const user = requireCustomer();
    const event = find(id);
    if (hasEnded(event)) return bad('event_ended');
    const guests = Number(input.guests);
    if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) return bad('invalid_guests');
    const all = registrationsDb.all();
    if (all.some((r) => r.eventId === id && r.userId === user.id && isActive(r))) return bad('already_requested');
    const current = toEventItem(event, user);
    if (current.spotsLeft !== null && guests > current.spotsLeft) return bad('not_enough_spots');
    registrationsDb.save([
      ...all,
      {
        id: generateId('rg'), eventId: id, userId: user.id, guests,
        note: input.note?.trim().slice(0, MAX_NOTE) || undefined, status: 'requested', at: new Date().toISOString(),
      },
    ]);
    return toEventItem(event, user);
  },

  async cancelRegistration(id) {
    await delay();
    const user = requireCustomer();
    const event = find(id);
    const all = registrationsDb.all();
    if (!all.some((r) => r.eventId === id && r.userId === user.id && isActive(r))) throw new ServiceError('not_found');
    registrationsDb.save(all.map((r) => (r.eventId === id && r.userId === user.id && isActive(r) ? { ...r, status: 'cancelled' as const } : r)));
    return toEventItem(event, user);
  },
};
