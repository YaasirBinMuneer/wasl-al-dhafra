import type { PublicFarmRef } from './public';
import type { LocalizedText } from './types';

/**
 * Passport stamp types. Stamps are created by the backend when the matching thing happens
 * (see mock/stamps.ts); the UI can only read them and redeem an attendance code.
 */
export const STAMP_TYPES = [
  'qr_scan',
  'farm_follow',
  'order_request',
  'purchase_completed',
  'event_attended',
  'experience_joined',
  'location_visit',
] as const;
export type StampType = (typeof STAMP_TYPES)[number];

export interface PassportStamp {
  id: string;
  type: StampType;
  earnedAt: string;
  /** True until the customer has seen it in the book; drives the reveal animation. */
  isNew: boolean;
  farm?: PublicFarmRef;
  product?: { id: string; name: LocalizedText };
  event?: { id: string; title: LocalizedText };
}

export interface Passport {
  number: string; // e.g. WSL-482913
  name: LocalizedText;
  email: string;
  joinedAt: string;
  stamps: PassportStamp[]; // oldest first
}

/**
 * ServiceError('invalid_input') messages for redeemAttendanceCode: invalid_code, already_collected.
 */
export interface PassportService {
  getPassport(): Promise<Passport>;
  /** Marks everything earned so far as seen, so it is not revealed again. */
  markSeen(): Promise<void>;
  /**
   * Event attendance needs a verification code issued by the organisers at the event.
   * Earns `event_attended` or `experience_joined` (by the event's kind), once per event.
   */
  redeemAttendanceCode(code: string): Promise<PassportStamp>;
}
