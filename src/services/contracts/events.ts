import type { PublicFarmRef } from './public';
import type { LocalizedText } from './types';

export const EVENT_CATEGORIES = ['festival', 'market', 'workshop', 'tour', 'tasting'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

/** Events are one-off gatherings; experiences are farm visits and activities you book. */
export type EventKind = 'event' | 'experience';

export type RegistrationStatus = 'requested' | 'confirmed' | 'declined' | 'cancelled';

/** Present only for a signed-in customer. Anonymous visitors get the public fields alone. */
export interface EventViewerState {
  saved: boolean;
  registration?: { status: RegistrationStatus; guests: number; at: string };
}

export interface EventItem {
  id: string;
  kind: EventKind;
  category: EventCategory;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  location: LocalizedText;
  farm?: PublicFarmRef;
  startsAt: string;
  endsAt?: string;
  /** Informational only: Wasl never takes payment. 0 means free. */
  fee: number;
  capacity: number | null; // null = no limit
  spotsLeft: number | null;
  viewer?: EventViewerState;
}

export interface Announcement {
  id: string;
  title: LocalizedText;
  body: LocalizedText;
  createdAt: string;
}

export interface EventFilters {
  kind?: EventKind;
  category?: EventCategory;
  includePast?: boolean;
}

export interface RegistrationInput {
  guests: number; // seats requested, 1 to 6
  note?: string;
}

/**
 * Registrations are requests (interest for events, booking requests for experiences).
 * ServiceError('invalid_input') messages: event_ended, invalid_guests, not_enough_spots, already_requested.
 */
export interface EventService {
  list(filters?: EventFilters): Promise<EventItem[]>; // soonest first
  /** Throws ServiceError('not_found') for unknown events. */
  getById(id: string): Promise<EventItem>;
  listAnnouncements(): Promise<Announcement[]>; // newest first
  setSaved(id: string, saved: boolean): Promise<EventItem>;
  register(id: string, input: RegistrationInput): Promise<EventItem>;
  cancelRegistration(id: string): Promise<EventItem>;
}
