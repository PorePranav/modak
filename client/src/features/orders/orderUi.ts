import type {
  FulfilmentType,
  Order,
  OrderItem,
  OrderSource,
  OrderStatus,
} from '../../types/types';

export const statusLabels: Record<OrderStatus, string> = {
  PENDING: 'Payment pending',
  CONFIRMED: 'Confirmed',
  PACKED: 'Packed',
  READY_FOR_PICKUP: 'Ready for pickup',
  PICKED_UP: 'Picked up',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

export const statusSteps: Record<FulfilmentType, OrderStatus[]> = {
  PICKUP: ['CONFIRMED', 'READY_FOR_PICKUP', 'PICKED_UP'],
  DELIVERY: ['CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED'],
};

export const placedLabels: Record<OrderSource, string> = {
  WEBSITE: 'Placed',
  PHONE: 'Placed by phone',
  WHATSAPP: 'Placed on WhatsApp',
  WALK_IN: 'Placed at the shop',
};

export function getAmountToPay({
  status,
  balanceDue,
}: Pick<Order, 'status' | 'balanceDue'>) {
  return status === 'CANCELLED' ? 0 : Math.max(0, Number(balanceDue));
}

export function hasPaymentCard({
  source,
  paymentStatus,
}: Pick<Order, 'source' | 'paymentStatus'>) {
  return source !== 'WEBSITE' || paymentStatus;
}

export function orderNumber(orderId: string) {
  return `#${orderId.slice(-8).toUpperCase()}`;
}

export function invoiceFileName(invoiceNumber: string) {
  return `invoice-${invoiceNumber.replaceAll('/', '-')}.pdf`;
}

export function gstLabel(tax: 'CGST' | 'SGST', orderItems: OrderItem[]) {
  const rates = new Set(orderItems.map(({ gstRate }) => Number(gstRate)));
  const [rate] = rates;

  return rates.size === 1 && rate > 0 ? `${tax} (${rate / 2}%)` : tax;
}
