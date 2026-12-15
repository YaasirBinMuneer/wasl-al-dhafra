import type { Availability, Product } from '@/services/contracts/catalog';

/** Single rule for stock status, shared by every screen. */
export function getAvailability(p: Pick<Product, 'quantity' | 'isAvailable' | 'lowStockThreshold'>): Availability {
  if (!p.isAvailable || p.quantity <= 0) return 'out';
  if (p.quantity <= p.lowStockThreshold) return 'low';
  return 'available';
}
