import { useTranslation } from 'react-i18next';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { OrderStatus } from '@/services/contracts/orders';

const tones: Record<OrderStatus, BadgeTone> = {
  pending: 'warning', confirmed: 'gold', ready: 'gold', completed: 'success', rejected: 'danger', cancelled: 'neutral',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useTranslation('catalog');
  return <Badge tone={tones[status]}>{t(`orderStatus.${status}`)}</Badge>;
}
