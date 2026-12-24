import type { OrderStatus } from '../../../types/types';
import { getTodayInIndia } from '../../../utils/dates';

const OPEN_STATUSES: OrderStatus[] = [
  'CONFIRMED',
  'READY_FOR_PICKUP',
  'OUT_FOR_DELIVERY',
];

type DueOrder = {
  status: OrderStatus;
  requestedDate: string;
};

export function isOverdue({ status, requestedDate }: DueOrder) {
  return (
    OPEN_STATUSES.includes(status) &&
    requestedDate.slice(0, 10) < getTodayInIndia()
  );
}

export const statusActions: Partial<Record<OrderStatus, string>> = {
  READY_FOR_PICKUP: 'Mark ready for pickup',
  PICKED_UP: 'Mark picked up',
  OUT_FOR_DELIVERY: 'Mark out for delivery',
  DELIVERED: 'Mark delivered',
  REFUNDED: 'Mark refunded',
};
