import { ServiceError } from '@/services/contracts/errors';

// The order form now lives in features/cart/CartDialog.tsx. This module keeps the shared error mapping.
const KNOWN_ERRORS = ['empty_order', 'invalid_quantity', 'single_farm', 'product_unavailable', 'insufficient_stock', 'invalid_phone'];

/** Reduces a service error to a known code; raw messages are never shown. */
export function orderErrorCode(e: unknown): string {
  const code = e instanceof ServiceError ? e.message : '';
  return KNOWN_ERRORS.includes(code) ? code : 'failed';
}
