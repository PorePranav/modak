import {
  CustomerType,
  FulfilmentType,
  OrderEventType,
  OrderSource,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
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

export const staffOrderWhere = {
  source: { not: OrderSource.WEBSITE },
} satisfies Prisma.OrderWhereInput;

export const dueOrderWhere = {
  ...staffOrderWhere,
  ...activeOrderWhere,
  paymentStatus: false,
} satisfies Prisma.OrderWhereInput;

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
    [OrderStatus.CONFIRMED]: [
      OrderStatus.READY_FOR_PICKUP,
      OrderStatus.REFUNDED,
    ],
    [OrderStatus.READY_FOR_PICKUP]: [
      OrderStatus.PICKED_UP,
      OrderStatus.REFUNDED,
    ],
  },
  [FulfilmentType.DELIVERY]: {
    [OrderStatus.CONFIRMED]: [
      OrderStatus.PACKED,
      OrderStatus.OUT_FOR_DELIVERY,
      OrderStatus.REFUNDED,
    ],
    [OrderStatus.PACKED]: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.REFUNDED],
    [OrderStatus.OUT_FOR_DELIVERY]: [
      OrderStatus.DELIVERED,
      OrderStatus.REFUNDED,
    ],
  },
};

type StatusOrder = {
  source: OrderSource;
  fulfilmentType: FulfilmentType;
  status: OrderStatus;
  payments: { status: PaymentStatus }[];
};

export const isStaffOrder = ({ source }: { source: OrderSource }) =>
  source !== OrderSource.WEBSITE;

export const isLeavingShop = (status: OrderStatus) =>
  LEAVING_STATUSES.includes(status);

export const getNextStatuses = (
  order: StatusOrder,
  role: UserRole,
): OrderStatus[] => {
  const { source, fulfilmentType, status, payments } = order;

  if (status === OrderStatus.PENDING)
    return role === UserRole.ADMIN &&
      payments.some(({ status }) => status === PaymentStatus.SUCCESS)
      ? [OrderStatus.REFUNDED]
      : [];

  const statuses = nextStatuses[fulfilmentType][status] ?? [];

  if (!isStaffOrder({ source }))
    return role === UserRole.ADMIN
      ? statuses
      : statuses.filter((next) => next !== OrderStatus.REFUNDED);

  const staffStatuses = statuses.filter(
    (next) => next !== OrderStatus.REFUNDED,
  );

  return status === OrderStatus.CONFIRMED &&
    fulfilmentType === FulfilmentType.PICKUP
    ? [...staffStatuses, OrderStatus.PICKED_UP]
    : staffStatuses;
};

export const isClosedOrder = ({ status }: { status: OrderStatus }) =>
  CLOSED_STATUSES.includes(status);

export const canEditOrder = (order: {
  source: OrderSource;
  status: OrderStatus;
}) => isStaffOrder(order) && TO_PACK_STATUSES.includes(order.status);

export const canCancelOrder = (
  order: { source: OrderSource; status: OrderStatus },
  role: UserRole,
) =>
  isStaffOrder(order) &&
  (role === UserRole.ADMIN ? OPEN_STATUSES : TO_PACK_STATUSES).includes(
    order.status,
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

export const partRefundWhere = {
  status: PaymentStatus.SUCCESS,
  amount: { lt: 0 },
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
  payments: { status: PaymentStatus; amount: Prisma.Decimal }[];
}) => {
  if (
    isStaffOrder({ source }) ||
    !paymentStatus ||
    !COMPLETED_STATUSES.includes(status)
  )
    return new Prisma.Decimal(0);

  return payments
    .filter(
      ({ status, amount }) =>
        status === PaymentStatus.SUCCESS && amount.isNegative(),
    )
    .reduce((total, { amount }) => total.add(amount), totalAmount);
};

export const formatAdminOrder = <
  Order extends StatusOrder &
    Parameters<typeof getBalanceDue>[0] &
    Parameters<typeof getRefundableAmount>[0],
>(
  order: Order,
  role: UserRole,
) => ({
  ...order,
  balanceDue: getBalanceDue(order),
  nextStatuses: getNextStatuses(order, role),
  canEdit: canEditOrder(order),
  canCancel: canCancelOrder(order, role),
  isReadOnly: isClosedOrder(order),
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
    },
  });
};

export const addOrderEvent = (
  tx: Prisma.TransactionClient,
  event: {
    orderId: string;
    userId: string;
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
