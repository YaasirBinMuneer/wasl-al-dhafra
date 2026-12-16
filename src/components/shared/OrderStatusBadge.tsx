import { useTranslation } from 'react-i18next';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { OrderStatus } from '@/services/contracts/orders';

// Colours follow the order lifecycle: amber waiting, gold in hand, blue on its way, green delivered.
const tones: Record<OrderStatus, BadgeTone> = {
  pending: 'warning',
  confirmed: 'gold',
  ready: 'gold',
  dispatched: 'info',
  completed: 'success',
  rejected: 'danger',
  cancelled: 'neutral',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useTranslation('catalog');
  return (
    <Badge tone={tones[status]} size="lg">
      {t(`orderStatus.${status}`)}
    </Badge>
  );
}
