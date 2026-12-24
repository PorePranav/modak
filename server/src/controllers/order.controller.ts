import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { parseQuery } from '../utils/utilFunctions';
import {
  FulfilmentType,
  OrderStatus,
  PaymentStatus,
} from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import {
  listOrdersAdminQuerySchema,
  listOrdersQuerySchema,
} from '../validators/order.validations';

const orderDetailsInclude = {
  deliveryAddress: true,
  invoice: { select: { number: true, issuedAt: true } },
  orderItems: {
    include: {
      productOption: {
        select: { product: { select: { id: true, imageUrl: true } } },
      },
    },
  },
} satisfies Prisma.OrderInclude;

const adminOrderInclude = {
  ...orderDetailsInclude,
  user: { select: { id: true, name: true, email: true } },
  payments: true,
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
    [OrderStatus.PICKED_UP]: [OrderStatus.REFUNDED],
  },
  [FulfilmentType.DELIVERY]: {
    [OrderStatus.CONFIRMED]: [
      OrderStatus.OUT_FOR_DELIVERY,
      OrderStatus.REFUNDED,
    ],
    [OrderStatus.OUT_FOR_DELIVERY]: [
      OrderStatus.DELIVERED,
      OrderStatus.REFUNDED,
    ],
    [OrderStatus.DELIVERED]: [OrderStatus.REFUNDED],
  },
};

export const openOrderWhere = {
  paymentStatus: true,
  status: {
    in: [
      OrderStatus.CONFIRMED,
      OrderStatus.READY_FOR_PICKUP,
      OrderStatus.OUT_FOR_DELIVERY,
    ],
  },
} satisfies Prisma.OrderWhereInput;

const getNextStatuses = ({
  fulfilmentType,
  status,
  payments,
}: Prisma.OrderGetPayload<{ include: { payments: true } }>): OrderStatus[] => {
  if (status === OrderStatus.PENDING)
    return payments.some(({ status }) => status === PaymentStatus.SUCCESS)
      ? [OrderStatus.REFUNDED]
      : [];

  return nextStatuses[fulfilmentType][status] ?? [];
};

const getSearchFilter = (search: string): Prisma.OrderWhereInput => {
  const matchesSearch = { contains: search, mode: 'insensitive' } as const;
  const [, orderNumber] = search.match(/^#?([a-z\d]{4,})$/i) ?? [];
  const isPhoneNumber = /^\+?[\d\s-]+$/.test(search);

  return {
    OR: [
      { contactName: matchesSearch },
      { user: { name: matchesSearch } },
      { user: { email: matchesSearch } },
      ...(orderNumber
        ? [{ id: { ...matchesSearch, contains: orderNumber } }]
        : []),
      ...(isPhoneNumber
        ? [
            {
              contactPhone: {
                contains: search.replace(/\D/g, '').slice(-10),
              },
            },
          ]
        : []),
    ],
  };
};

const findOrderPage = async <Include extends Prisma.OrderInclude>(
  where: Prisma.OrderWhereInput,
  include: Include,
  { page, limit }: { page: number; limit: number },
  orderBy: Prisma.OrderOrderByWithRelationInput[] = [
    { createdAt: 'desc' },
    { id: 'desc' },
  ],
) => {
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  return { orders, total };
};

export const getMyOrders = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { page, limit, status, requestedDate } = parseQuery(
      listOrdersQuerySchema,
      req.query,
    );

    const { orders, total } = await findOrderPage(
      {
        userId: req.user!.id,
        ...(status ? { status } : { paymentStatus: true }),
        ...(requestedDate && { requestedDate: new Date(requestedDate) }),
      },
      orderDetailsInclude,
      { page, limit },
    );

    res.status(200).json({
      status: 'success',
      length: orders.length,
      total,
      page,
      limit,
      data: orders,
    });
  },
);

export const getMyOrderById = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: req.user!.id },
      include: orderDetailsInclude,
    });

    if (!order)
      return next(new AppError(`Order with id ${orderId} not found`, 404));

    res.status(200).json({
      status: 'success',
      data: order,
    });
  },
);

export const getAllOrdersAdmin = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { page, limit, status, requestedDate, fulfilmentType, search } =
      parseQuery(listOrdersAdminQuerySchema, req.query);

    const isOpenOnly = status === 'OPEN';

    const { orders, total } = await findOrderPage(
      {
        ...(isOpenOnly
          ? openOrderWhere
          : status
            ? { status }
            : !search && { paymentStatus: true }),
        ...(requestedDate && { requestedDate: new Date(requestedDate) }),
        ...(fulfilmentType && { fulfilmentType }),
        ...(search && getSearchFilter(search)),
      },
      adminOrderInclude,
      { page, limit },
      isOpenOnly
        ? [{ requestedDate: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }]
        : undefined,
    );

    res.status(200).json({
      status: 'success',
      length: orders.length,
      total,
      page,
      limit,
      data: orders,
    });
  },
);

export const getOrderByIdAdmin = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: adminOrderInclude,
    });

    if (!order)
      return next(new AppError(`Order with id ${orderId} not found`, 404));

    res.status(200).json({
      status: 'success',
      data: { ...order, nextStatuses: getNextStatuses(order) },
    });
  },
);

export const updateOrderStatusAdmin = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;
    const { status: newStatus } = req.body as { status: OrderStatus };

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payments: true },
    });

    if (!order)
      return next(new AppError(`Order with id ${orderId} not found`, 404));

    if (!getNextStatuses(order).includes(newStatus))
      return next(
        new AppError(
          `Cannot change order status from ${order.status} to ${newStatus}`,
          400,
        ),
      );

    const result = await prisma.order.updateMany({
      where: { id: orderId, status: order.status },
      data: {
        status: newStatus,
        ...(newStatus === OrderStatus.REFUNDED && { refundedAt: new Date() }),
      },
    });

    if (result.count === 0)
      return next(
        new AppError('Order status changed meanwhile, please refresh', 409),
      );

    const updatedOrder = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: adminOrderInclude,
    });

    res.status(200).json({
      status: 'success',
      data: { ...updatedOrder, nextStatuses: getNextStatuses(updatedOrder) },
    });
  },
);
