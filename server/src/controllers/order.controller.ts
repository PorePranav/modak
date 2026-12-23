import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { FulfilmentType, OrderStatus } from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import { listOrdersQuerySchema } from '../validators/order.validations';

const orderDetailsInclude = {
  deliveryAddress: true,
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

const parseListQuery = (query: unknown) => {
  const result = listOrdersQuerySchema.safeParse(query);

  if (!result.success)
    throw new AppError(
      (result.error as ZodError).issues.map((i) => i.message).join(', '),
      400,
    );

  return result.data;
};

const listOrders = async (
  where: Prisma.OrderWhereInput,
  query: unknown,
  include: Prisma.OrderInclude,
) => {
  const { page, limit, status, requestedDate } = parseListQuery(query);
  const filter: Prisma.OrderWhereInput = {
    ...where,
    ...(status ? { status } : { paymentStatus: true }),
    ...(requestedDate && { requestedDate: new Date(requestedDate) }),
  };

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where: filter,
      include,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where: filter }),
  ]);

  return { orders, total, page, limit };
};

export const getMyOrders = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { orders, total, page, limit } = await listOrders(
      { userId: req.user!.id },
      req.query,
      orderDetailsInclude,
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
    const { orders, total, page, limit } = await listOrders(
      {},
      req.query,
      adminOrderInclude,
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
      data: order,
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

    const order = await prisma.order.findUnique({ where: { id: orderId } });

    if (!order)
      return next(new AppError(`Order with id ${orderId} not found`, 404));

    const allowedStatuses =
      nextStatuses[order.fulfilmentType][order.status] ?? [];

    if (!allowedStatuses.includes(newStatus))
      return next(
        new AppError(
          `Cannot change order status from ${order.status} to ${newStatus}`,
          400,
        ),
      );

    const result = await prisma.order.updateMany({
      where: { id: orderId, status: order.status },
      data: { status: newStatus },
    });

    if (result.count === 0)
      return next(
        new AppError('Order status changed meanwhile, please refresh', 409),
      );

    const updatedOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: adminOrderInclude,
    });

    res.status(200).json({
      status: 'success',
      data: updatedOrder,
    });
  },
);
