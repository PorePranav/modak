import type { OrderStatus } from '../../types/types';
import { statusLabels } from './orderUi';

type StatusBadgeProps = {
  status: OrderStatus;
};

const statusClasses: Record<OrderStatus, string> = {
  PENDING: 'bg-warning/25',
  CONFIRMED: 'bg-accent/50',
  PACKED: 'bg-warning/25',
  READY_FOR_PICKUP: 'bg-warning/25',
  OUT_FOR_DELIVERY: 'bg-warning/25',
  PICKED_UP: 'bg-success/25',
  DELIVERED: 'bg-success/25',
  CANCELLED: 'bg-danger/25',
  REFUNDED: 'bg-danger/25',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-block shrink-0 rounded-full px-3 py-1 text-sm font-bold text-text ${statusClasses[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}
