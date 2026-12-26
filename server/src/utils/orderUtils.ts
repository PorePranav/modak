import { isBorzoEnabled } from '../config/env.config';
import {
  CustomerType,
  FulfilmentType,
  OrderEventType,
  OrderSource,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  RefundStatus,
  RiderBookingStatus,
  UserRole,
} from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';

export const TO_PACK_STATUSES: OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.PACKED,
  OrderStatus.READY_FOR_PICKUP,
];

export const OPEN_STATUSES: OrderStatus[] = [
  ...TO_PACK_STATUSES,
  OrderStatus.OUT_FOR_DELIVERY,
];

export const ACTIVE_STATUSES: OrderStatus[] = [
  ...OPEN_STATUSES,
  OrderStatus.DELIVERED,
  OrderStatus.PICKED_UP,
];

const CLOSED_STATUSES: OrderStatus[] = [
  OrderStatus.DELIVERED,
  OrderStatus.PICKED_UP,
  OrderStatus.CANCELLED,
  OrderStatus.REFUNDED,
];

const COMPLETED_STATUSES: OrderStatus[] = [
  OrderStatus.DELIVERED,
  OrderStatus.PICKED_UP,
];

const LEAVING_STATUSES: OrderStatus[] = [
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.PICKED_UP,
];

export const activeOrderWhere = {
  status: { in: ACTIVE_STATUSES },
} satisfies Prisma.OrderWhereInput;

export const openOrderWhere = {
  status: { in: OPEN_STATUSES },
} satisfies Prisma.OrderWhereInput;

export const placedOrderWhere = {
  OR: [
    { status: { notIn: [OrderStatus.PENDING, OrderStatus.CANCELLED] } },
    {
      status: OrderStatus.CANCELLED,
      OR: [{ confirmedAt: { not: null } }, { cancelledAt: { not: null } }],
    },
  ],
} satisfies Prisma.OrderWhereInput;

export const staffOrderWhere = {
  source: { not: OrderSource.WEBSITE },
} satisfies Prisma.OrderWhereInput;

export const dueOrderWhere = {
  ...staffOrderWhere,
  ...activeOrderWhere,
  paymentStatus: false,
} satisfies Prisma.OrderWhereInput;

export const ACTIVE_RIDER_STATUSES: RiderBookingStatus[] = [
  RiderBookingStatus.UNCONFIRMED,
  RiderBookingStatus.SEARCHING,
  RiderBookingStatus.ASSIGNED,
  RiderBookingStatus.PICKED_UP,
];

export const orderDetailsInclude = {
  deliveryAddress: true,
  invoice: { select: { number: true, issuedAt: true, cancelledAt: true } },
  orderItems: {
    include: {
      productOption: {
        select: { product: { select: { id: true, imageUrl: true } } },
      },
    },
  },
} satisfies Prisma.OrderInclude;

export const customerOrderInclude = {
  ...orderDetailsInclude,
  riderBookings: {
    where: {
      status: {
        in: [RiderBookingStatus.ASSIGNED, RiderBookingStatus.PICKED_UP],
      },
      trackingUrl: { not: null },
    },
    select: { trackingUrl: true },
    orderBy: { createdAt: 'desc' },
    take: 1,
  },
  manualShipment: {
    select: { partnerName: true, reference: true, trackingUrl: true },
  },
  payments: { select: { status: true, amount: true, refundStatus: true } },
} satisfies Prisma.OrderInclude;

const staffName = { select: { name: true } } as const;

export const adminOrderInclude = {
  ...orderDetailsInclude,
  user: { select: { id: true, name: true, email: true } },
  takenBy: staffName,
  customer: true,
  payments: {
    include: { recordedBy: staffName, cancelledBy: staffName },
    orderBy: { createdAt: 'asc' },
  },
  riderBookings: { orderBy: { createdAt: 'desc' }, take: 1 },
  manualShipment: true,
  locationRequest: { select: { expiresAt: true, updatedAt: true } },
} satisfies Prisma.OrderInclude;

export const adminOrderDetailsInclude = {
  ...adminOrderInclude,
  events: { include: { user: staffName }, orderBy: { createdAt: 'desc' } },
} satisfies Prisma.OrderInclude;

const nextStatuses: Record<
  FulfilmentType,
  Partial<Record<OrderStatus, OrderStatus[]>>
> = {
  [FulfilmentType.PICKUP]: {
    [OrderStatus.CONFIRMED]: [OrderStatus.READY_FOR_PICKUP],
    [OrderStatus.READY_FOR_PICKUP]: [OrderStatus.PICKED_UP],
  },
  [FulfilmentType.DELIVERY]: {
    [OrderStatus.CONFIRMED]: [OrderStatus.PACKED, OrderStatus.OUT_FOR_DELIVERY],
    [OrderStatus.PACKED]: [OrderStatus.OUT_FOR_DELIVERY],
    [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED],
  },
};

type StatusOrder = {
  source: OrderSource;
  fulfilmentType: FulfilmentType;
  status: OrderStatus;
};

type RefundPayment = {
  status: PaymentStatus;
  razorpayPaymentId: string | null;
  refundStatus: RefundStatus | null;
};

export const isStaffOrder = ({ source }: { source: OrderSource }) =>
  source !== OrderSource.WEBSITE;

export const isLeavingShop = (status: OrderStatus) =>
  LEAVING_STATUSES.includes(status);

export const getNextStatuses = ({
  source,
  fulfilmentType,
  status,
}: StatusOrder): OrderStatus[] => {
  const statuses = nextStatuses[fulfilmentType][status] ?? [];

  return isStaffOrder({ source }) &&
    status === OrderStatus.CONFIRMED &&
    fulfilmentType === FulfilmentType.PICKUP
    ? [...statuses, OrderStatus.PICKED_UP]
    : statuses;
};

export const isClosedOrder = ({ status }: { status: OrderStatus }) =>
  CLOSED_STATUSES.includes(status);

export const isCompletedOrder = ({ status }: { status: OrderStatus }) =>
  COMPLETED_STATUSES.includes(status);

export const canEditOrder = (
  order: { source: OrderSource; status: OrderStatus },
  role: UserRole,
) =>
  isStaffOrder(order) &&
  (role === UserRole.ADMIN ? OPEN_STATUSES : TO_PACK_STATUSES).includes(
    order.status,
  );

export const ACTIVE_RIDER_MESSAGE =
  'A rider is booked for this order. Cancel the rider first';

export const hasActiveRider = ({
  riderBookings,
}: {
  riderBookings: { status: RiderBookingStatus }[];
}) =>
  riderBookings.some(({ status }) => ACTIVE_RIDER_STATUSES.includes(status));

export const canBookRider = (order: {
  fulfilmentType: FulfilmentType;
  status: OrderStatus;
  riderBookings: { status: RiderBookingStatus }[];
  manualShipment: object | null;
}) =>
  order.fulfilmentType === FulfilmentType.DELIVERY &&
  (order.status === OrderStatus.PACKED ||
    (order.status === OrderStatus.OUT_FOR_DELIVERY &&
      order.riderBookings.length > 0)) &&
  !order.manualShipment &&
  !hasActiveRider(order);

export const canEditShipment = (order: {
  fulfilmentType: FulfilmentType;
  status: OrderStatus;
  riderBookings: { status: RiderBookingStatus }[];
}) =>
  order.fulfilmentType === FulfilmentType.DELIVERY &&
  OPEN_STATUSES.includes(order.status) &&
  !hasActiveRider(order);

export const canSetLocation = (order: {
  source: OrderSource;
  fulfilmentType: FulfilmentType;
  status: OrderStatus;
  riderBookings: { status: RiderBookingStatus }[];
  deliveryAddress: { latitude: Prisma.Decimal | null } | null;
}) =>
  isStaffOrder(order) &&
  !order.deliveryAddress?.latitude &&
  order.fulfilmentType === FulfilmentType.DELIVERY &&
  TO_PACK_STATUSES.includes(order.status) &&
  !hasActiveRider(order);

export const getUnrefundedPayments = <Payment extends RefundPayment>(
  payments: Payment[],
) =>
  payments.filter(
    ({ status, razorpayPaymentId, refundStatus }) =>
      status === PaymentStatus.SUCCESS && razorpayPaymentId && !refundStatus,
  );

export const canCancelOrder = (
  order: {
    source: OrderSource;
    status: OrderStatus;
    packedAt: Date | null;
    payments: RefundPayment[];
  },
  role: UserRole,
) => {
  const isAdmin = role === UserRole.ADMIN;
  const isCancellable = isAdmin
    ? OPEN_STATUSES.includes(order.status)
    : order.status === OrderStatus.CONFIRMED && !order.packedAt;

  if (isStaffOrder(order)) return isCancellable;

  return (
    (isCancellable || (isAdmin && order.status === OrderStatus.PENDING)) &&
    getUnrefundedPayments(order.payments).length > 0
  );
};

export const canChooseRefund = (
  order: Parameters<typeof canCancelOrder>[0],
  role: UserRole,
) =>
  role === UserRole.ADMIN &&
  !isStaffOrder(order) &&
  OPEN_STATUSES.includes(order.status) &&
  (order.status !== OrderStatus.CONFIRMED || order.packedAt !== null);

export const getReturnedPayments = <
  Payment extends { status: PaymentStatus; amount: Prisma.Decimal },
>(
  payments: Payment[],
) =>
  payments.filter(
    ({ status, amount }) =>
      status === PaymentStatus.SUCCESS && amount.isNegative(),
  );

export const getRefundLeft = ({
  totalAmount,
  payments,
}: {
  totalAmount: Prisma.Decimal;
  payments: { status: PaymentStatus; amount: Prisma.Decimal }[];
}) =>
  getReturnedPayments(payments).reduce(
    (total, { amount }) => total.add(amount),
    totalAmount,
  );

export const isRefundedInFull = (order: {
  source: OrderSource;
  status: OrderStatus;
  paymentStatus: boolean;
  totalAmount: Prisma.Decimal;
  payments: { status: PaymentStatus; amount: Prisma.Decimal }[];
}) =>
  !isStaffOrder(order) &&
  order.paymentStatus &&
  OPEN_STATUSES.includes(order.status) &&
  getRefundLeft(order).lte(0);

export const getRefundDue = ({
  payments,
}: {
  payments: { refundStatus: RefundStatus | null; amount: Prisma.Decimal }[];
}) =>
  payments
    .filter(({ refundStatus }) => refundStatus === RefundStatus.DUE)
    .reduce(
      (total, { amount }) => total.add(amount.abs()),
      new Prisma.Decimal(0),
    );

export const getBalanceDue = ({
  source,
  status,
  totalAmount,
  amountPaid,
}: {
  source: OrderSource;
  status: OrderStatus;
  totalAmount: Prisma.Decimal;
  amountPaid: Prisma.Decimal;
}) => {
  if (!isStaffOrder({ source })) return new Prisma.Decimal(0);

  return status === OrderStatus.CANCELLED
    ? amountPaid.neg()
    : totalAmount.sub(amountPaid);
};

export const partlyKeptOrderWhere = {
  source: OrderSource.WEBSITE,
  status: OrderStatus.CANCELLED,
  paymentStatus: true,
  payments: {
    some: {
      status: PaymentStatus.SUCCESS,
      razorpayPaymentId: { not: null },
      refundStatus: null,
    },
  },
} satisfies Prisma.OrderWhereInput;

export const partRefundWhere = {
  status: PaymentStatus.SUCCESS,
  amount: { lt: 0 },
  OR: [{ refundStatus: null }, { refundStatus: { not: RefundStatus.DUE } }],
  order: { source: OrderSource.WEBSITE },
} satisfies Prisma.PaymentWhereInput;

export const getRefundableAmount = ({
  source,
  status,
  paymentStatus,
  totalAmount,
  payments,
}: {
  source: OrderSource;
  status: OrderStatus;
  paymentStatus: boolean;
  totalAmount: Prisma.Decimal;
  payments: (RefundPayment & { amount: Prisma.Decimal })[];
}) => {
  const isPartlyKept =
    status === OrderStatus.CANCELLED &&
    getUnrefundedPayments(payments).length > 0;

  if (
    isStaffOrder({ source }) ||
    !paymentStatus ||
    !(isCompletedOrder({ status }) || isPartlyKept)
  )
    return new Prisma.Decimal(0);

  return getRefundLeft({ totalAmount, payments });
};

export const formatAdminOrder = <
  Order extends StatusOrder &
    Parameters<typeof getBalanceDue>[0] &
    Parameters<typeof canBookRider>[0] &
    Parameters<typeof canSetLocation>[0] &
    Parameters<typeof getRefundableAmount>[0] &
    Parameters<typeof canCancelOrder>[0] &
    Parameters<typeof getRefundDue>[0],
>(
  order: Order,
  role: UserRole,
) => ({
  ...order,
  balanceDue: getBalanceDue(order),
  nextStatuses: getNextStatuses(order),
  canEdit: canEditOrder(order, role),
  canCancel: canCancelOrder(order, role),
  canChooseRefund: canChooseRefund(order, role),
  refundLeft: getRefundLeft(order),
  isRefundedInFull: isRefundedInFull(order),
  refundDue: getRefundDue(order),
  isReadOnly: isClosedOrder(order),
  canBookRider: isBorzoEnabled() && canBookRider(order),
  canEditShipment: canEditShipment(order),
  canSetLocation: canSetLocation(order),
  refundableAmount:
    role === UserRole.ADMIN
      ? getRefundableAmount(order)
      : new Prisma.Decimal(0),
});

export const lockOrder = async (
  tx: Prisma.TransactionClient,
  orderId: string,
) => {
  await tx.$queryRaw`SELECT "id" FROM "Order" WHERE "id" = ${orderId} FOR UPDATE`;

  return tx.order.findUnique({
    where: { id: orderId },
    include: {
      orderItems: true,
      deliveryAddress: true,
      payments: true,
      invoice: true,
      riderBookings: true,
      manualShipment: true,
      user: { select: { email: true } },
    },
  });
};

export const addOrderEvent = (
  tx: Prisma.TransactionClient,
  event: {
    orderId: string;
    userId: string | null;
    type: OrderEventType;
    changes?: string[];
  },
) => tx.orderEvent.create({ data: event });

export const updateAmountPaid = async (
  tx: Prisma.TransactionClient,
  orderId: string,
) => {
  const { totalAmount } = await tx.order.findUniqueOrThrow({
    where: { id: orderId },
    select: { totalAmount: true },
  });
  const { _sum } = await tx.payment.aggregate({
    where: { orderId, status: PaymentStatus.SUCCESS },
    _sum: { amount: true },
  });
  const amountPaid = _sum.amount ?? new Prisma.Decimal(0);

  await tx.order.update({
    where: { id: orderId },
    data: { amountPaid, paymentStatus: amountPaid.gte(totalAmount) },
  });
};

export const statusLabels: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PACKED: 'Packed',
  READY_FOR_PICKUP: 'Ready for pickup',
  PICKED_UP: 'Picked up',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

export const sourceLabels: Record<OrderSource, string> = {
  WEBSITE: 'Website',
  WALK_IN: 'Walk In',
  PHONE: 'Phone',
  WHATSAPP: 'WhatsApp',
};

export const customerTypeLabels: Record<CustomerType, string> = {
  RETAIL: 'Retail',
  WHOLESALE: 'Wholesale',
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  RAZORPAY: 'Razorpay',
  CASH: 'Cash',
  UPI: 'UPI',
  BANK_TRANSFER: 'Bank transfer',
};

export const getOrderNumber = (orderId: string) =>
  `#${orderId.slice(-8).toUpperCase()}`;

export const formatAddress = (
  address: {
    fullAddress: string | null;
    flatNumber: string | null;
    buildingName: string | null;
    roadName: string | null;
    area: string;
    postalCode: string | null;
  } | null,
  state = '',
) =>
  address &&
  [
    address.fullAddress,
    address.flatNumber,
    address.buildingName,
    address.roadName,
    address.area,
    [state, address.postalCode].filter(Boolean).join(' '),
  ]
    .map((part) => part?.replace(/[\s,]+$/, ''))
    .filter(Boolean)
    .join(', ');
