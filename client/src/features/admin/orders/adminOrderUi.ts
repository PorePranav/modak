import toast from 'react-hot-toast';

import type {
  AdminOrder,
  OrderEventType,
  PaymentMethod,
  StaffPaymentMethod,
} from '../../../types/adminTypes';
import type {
  OrderSource,
  OrderStatus,
  StaffOrderSource,
} from '../../../types/types';
import { getTodayInIndia } from '../../../utils/dates';
import { formatAddress } from '../../addresses/addressUi';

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
  REFUND_SENT: 'Refund sent',
  REFUND_FAILED: 'Refund failed',
  RIDER_BOOKED: 'Rider booked',
  RIDER_CANCELLED: 'Rider cancelled',
  SHIPMENT_ADDED: 'Shipment details added',
  SHIPMENT_EDITED: 'Shipment details changed',
  SHIPMENT_REMOVED: 'Shipment details removed',
  LOCATION_CONFIRMED: 'Delivery location confirmed',
  LOCATION_REMOVED: 'Delivery location removed',
};

const LEAVING_STATUSES: OrderStatus[] = ['OUT_FOR_DELIVERY', 'PICKED_UP'];

export function isLeavingShop(status: OrderStatus) {
  return LEAVING_STATUSES.includes(status);
}

export function isStaffOrder({ source }: Pick<AdminOrder, 'source'>) {
  return source !== 'WEBSITE';
}

export function getMapUrl(address: NonNullable<AdminOrder['deliveryAddress']>) {
  const { latitude, longitude } = address;
  const query =
    latitude && longitude ? `${latitude},${longitude}` : formatAddress(address);

  return getMapSearchUrl(query);
}

export function getMapSearchUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function getPackedStatus({ nextStatuses }: AdminOrder) {
  return nextStatuses.find(
    (status) => status === 'PACKED' || status === 'READY_FOR_PICKUP',
  );
}

export function getUnrefundedTotal({ payments }: AdminOrder) {
  return payments
    .filter(
      ({ status, method, refundStatus, amount }) =>
        status === 'SUCCESS' &&
        method === 'RAZORPAY' &&
        (!refundStatus || Number(amount) < 0),
    )
    .reduce((total, { amount }) => total + Number(amount), 0);
}

export function showRefundResult(order: AdminOrder, isRefunded = true) {
  if (Number(order.refundDue) > 0)
    toast.error(
      order.status === 'CANCELLED'
        ? 'The order is cancelled, but the refund was not sent'
        : 'Razorpay did not answer, so the refund may not be sent yet',
    );
  else
    toast.success(
      isStaffOrder(order) || !isRefunded ? 'Order cancelled' : 'Refund sent',
    );
}
