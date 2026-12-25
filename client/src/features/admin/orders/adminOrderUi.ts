import type {
  AdminOrder,
  OrderEventType,
  OrderSource,
  PaymentMethod,
  StaffOrderSource,
  StaffPaymentMethod,
} from '../../../types/adminTypes';
import type { OrderStatus } from '../../../types/types';
import { getTodayInIndia } from '../../../utils/dates';

const OPEN_STATUSES: OrderStatus[] = [
  'CONFIRMED',
  'PACKED',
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
  PACKED: 'Mark packed',
  READY_FOR_PICKUP: 'Mark ready for pickup',
  PICKED_UP: 'Mark picked up',
  OUT_FOR_DELIVERY: 'Mark out for delivery',
  DELIVERED: 'Mark delivered',
  REFUNDED: 'Mark refunded',
};

export const sourceLabels: Record<OrderSource, string> = {
  WEBSITE: 'Website',
  WALK_IN: 'Walk In',
  PHONE: 'Phone',
  WHATSAPP: 'WhatsApp',
};

export const staffOrderSources: { value: StaffOrderSource; label: string }[] = [
  { value: 'WALK_IN', label: sourceLabels.WALK_IN },
  { value: 'PHONE', label: sourceLabels.PHONE },
  { value: 'WHATSAPP', label: sourceLabels.WHATSAPP },
];

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  RAZORPAY: 'Razorpay',
  CASH: 'Cash',
  UPI: 'UPI',
  BANK_TRANSFER: 'Bank transfer',
};

export const staffPaymentMethods: {
  value: StaffPaymentMethod;
  label: string;
}[] = [
  { value: 'UPI', label: paymentMethodLabels.UPI },
  { value: 'CASH', label: paymentMethodLabels.CASH },
  { value: 'BANK_TRANSFER', label: paymentMethodLabels.BANK_TRANSFER },
];

export const eventLabels: Record<OrderEventType, string> = {
  CREATED: 'Order added',
  EDITED: 'Order edited',
  STATUS_CHANGED: 'Status changed',
  PAYMENT_ADDED: 'Payment recorded',
  PAYMENT_CANCELLED: 'Payment removed',
  CANCELLED: 'Order cancelled',
};

const LEAVING_STATUSES: OrderStatus[] = ['OUT_FOR_DELIVERY', 'PICKED_UP'];

export function isLeavingShop(status: OrderStatus) {
  return LEAVING_STATUSES.includes(status);
}

export function isStaffOrder({ source }: Pick<AdminOrder, 'source'>) {
  return source !== 'WEBSITE';
}

export function getPackedStatus({ nextStatuses }: AdminOrder) {
  return nextStatuses.find(
    (status) => status === 'PACKED' || status === 'READY_FOR_PICKUP',
  );
}
