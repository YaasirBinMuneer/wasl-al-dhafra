import { useTranslation } from 'react-i18next';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { Availability } from '@/services/contracts/catalog';

const tones: Record<Availability, BadgeTone> = { available: 'success', low: 'warning', out: 'danger' };

/** Public pages only know the derived status, never exact stock. */
export function PublicAvailability({ value }: { value: Availability }) {
  const { t } = useTranslation('catalog');
  return <Badge tone={tones[value]}>{t(`availability.${value}`)}</Badge>;
}
