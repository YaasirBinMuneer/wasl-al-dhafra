import { useTranslation } from 'react-i18next';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { getAvailability } from '@/lib/inventory';
import type { Availability, Product } from '@/services/contracts/catalog';

const tones: Record<Availability, BadgeTone> = { available: 'success', low: 'warning', out: 'danger' };

export function AvailabilityBadge({ product }: { product: Pick<Product, 'quantity' | 'isAvailable' | 'lowStockThreshold'> }) {
  const { t } = useTranslation('catalog');
  const status = getAvailability(product);
  return <Badge tone={tones[status]}>{t(`availability.${status}`)}</Badge>;
}
