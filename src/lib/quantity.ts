import type { ProductUnit } from '@/services/contracts/catalog';

// UI hints only. The service enforces the same rules and is the source of truth.
const COUNTABLE: ProductUnit[] = ['box', 'piece', 'bunch', 'jar'];

/** Countable units are ordered whole; weight and volume in halves. */
export const quantityStep = (unit: ProductUnit) => (COUNTABLE.includes(unit) ? 1 : 0.5);

export function isValidQuantity(unit: ProductUnit, q: number) {
  if (!Number.isFinite(q) || q <= 0 || q > 999) return false;
  return COUNTABLE.includes(unit) ? Number.isInteger(q) : Math.abs(q * 2 - Math.round(q * 2)) < 1e-9;
}
