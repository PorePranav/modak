import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { formatCustomerOrder } from '../utils/customerOrderUtils';
import {
  addOrderEvent,
  adminOrderDetailsInclude,
  adminOrderInclude,
  customerOrderInclude,
  dueOrderWhere,
  formatAdminOrder,
  getNextStatuses,
  getRefundableAmount,
  lockOrder,
  openOrderWhere,
  placedOrderWhere,
  staffOrderWhere,
  statusLabels,
} from '../utils/orderUtils';
import { changeOrderStatus } from '../utils/orderStatusUtils';
import { checkRazorpayRefund } from '../utils/partRefundUtils';
import { describePayment, getPaymentTime } from '../utils/paymentUtils';
import { formatMoney } from '../utils/pdfUtils';
import { getTodayInIndia, parseQuery } from '../utils/utilFunctions';
import {
  OrderEventType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  RefundStatus,
} from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import {
  listOrdersAdminQuerySchema,
  listOrdersQuerySchema,
} from '../validators/order.validations';
import type { AddRefundInput } from '../validators/staffOrder.validations';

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

const moneyToReturnWhere = {
  OR: [
    {
      ...staffOrderWhere,
      status: OrderStatus.CANCELLED,
      amountPaid: { gt: 0 },
    },
    {
      ...staffOrderWhere,
      amountPaid: { gt: prisma.order.fields.totalAmount },
    },
    { payments: { some: { refundStatus: RefundStatus.DUE } } },
  ],
} satisfies Prisma.OrderWhereInput;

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
        ...(status
          ? { status }
          : { OR: [{ paymentStatus: true }, staffOrderWhere] }),
        ...(requestedDate && { requestedDate: new Date(requestedDate) }),
      },
      customerOrderInclude,
      { page, limit },
    );

    res.status(200).json({
      status: 'success',
      length: orders.length,
      total,
      page,
      limit,
      data: orders.map(formatCustomerOrder),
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
      include: customerOrderInclude,
    });

    if (!order)
      return next(new AppError(`Order with id ${orderId} not found`, 404));

    res.status(200).json({
      status: 'success',
      data: formatCustomerOrder(order),
    });
  },
);

export const getAllOrdersAdmin = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const {
      page,
      limit,
      status,
      requestedDate,
      fulfilmentType,
      source,
      customerType,
      payment,
      search,
    } = parseQuery(listOrdersAdminQuerySchema, req.query);

    const isOpenOnly = status === 'OPEN';

    const { orders, total } = await findOrderPage(
      {
        AND: [
          isOpenOnly
            ? openOrderWhere
            : status
              ? { status }
              : search
                ? {}
                : placedOrderWhere,
          requestedDate ? { requestedDate: new Date(requestedDate) } : {},
          fulfilmentType ? { fulfilmentType } : {},
          source === 'STAFF' ? staffOrderWhere : source ? { source } : {},
          customerType ? { customerType } : {},
          payment === 'DUE'
            ? dueOrderWhere
            : payment === 'RETURN'
              ? moneyToReturnWhere
              : {},
          search ? getSearchFilter(search) : {},
        ],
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
      data: orders.map((order) => formatAdminOrder(order, req.user!.role)),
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
      include: adminOrderDetailsInclude,
    });

    if (!order)
      return next(new AppError(`Order with id ${orderId} not found`, 404));

    res.status(200).json({
      status: 'success',
      data: formatAdminOrder(order, req.user!.role),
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
    const { id: userId, role } = req.user!;

    await prisma.$transaction(async (tx) => {
      const order = await lockOrder(tx, orderId);

      if (!order) throw new AppError(`Order with id ${orderId} not found`, 404);

      if (!getNextStatuses(order).includes(newStatus))
        throw new AppError(
          `Cannot change order status from ${statusLabels[order.status]} to ${statusLabels[newStatus]}. Please refresh`,
          400,
        );

      await changeOrderStatus(tx, order, newStatus, userId);
    });

    const updatedOrder = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: adminOrderDetailsInclude,
    });

    res.status(200).json({
      status: 'success',
      data: formatAdminOrder(updatedOrder, role),
    });
  },
);

export const addRefund = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;
    const { amount, reference, reason, paidOn } = req.body as AddRefundInput;
    const { id: userId, role } = req.user!;
    const paymentTime = getPaymentTime(paidOn);

    await checkRazorpayRefund(orderId, reference, amount);

    await prisma.$transaction(async (tx) => {
      const order = await lockOrder(tx, orderId);

      if (!order) throw new AppError(`Order with id ${orderId} not found`, 404);

      const isRecorded = await tx.payment.count({
        where: { reference, status: PaymentStatus.SUCCESS },
      });

      if (isRecorded)
        throw new AppError('This refund is already recorded', 409);

      const refundableAmount = getRefundableAmount(order);

      if (refundableAmount.lt(amount))
        throw new AppError(
          refundableAmount.lte(0)
            ? 'There is nothing to refund here. Only delivered or picked up website orders can have a refund added'
            : `The refund can be at most ₹${formatMoney(refundableAmount)}`,
          400,
        );

      if (paidOn < getTodayInIndia(order.createdAt))
        throw new AppError('The refund cannot be before the order date', 400);

      const refund = await tx.payment.create({
        data: {
          orderId,
          method: PaymentMethod.RAZORPAY,
          reference,
          amount: -amount,
          paymentTime,
          status: PaymentStatus.SUCCESS,
          recordedById: userId,
        },
      });

      await addOrderEvent(tx, {
        orderId,
        userId,
        type: OrderEventType.PAYMENT_ADDED,
        changes: [describePayment(refund), `Reason: ${reason}`],
      });
    });

    const updatedOrder = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: adminOrderDetailsInclude,
    });

    res.status(201).json({
      status: 'success',
      data: formatAdminOrder(updatedOrder, role),
    });
  },
);
