import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { issueInvoice, updateInvoiceBuyer } from '../utils/invoiceUtils';
import {
  addOrderEvent,
  adminOrderDetailsInclude,
  canCancelOrder,
  canEditOrder,
  formatAdminOrder,
  getBalanceDue,
  isClosedOrder,
  isStaffOrder,
  lockOrder,
  updateAmountPaid,
} from '../utils/orderUtils';
import { describePayment, getPaymentTime } from '../utils/paymentUtils';
import { formatMoney } from '../utils/pdfUtils';
import { isUniqueConstraintError } from '../utils/prismaErrors';
import {
  describeChanges,
  getStaffOrderData,
  saveCustomer,
} from '../utils/staffOrderUtils';
import { getTodayInIndia, toDateOnly } from '../utils/utilFunctions';
import {
  OrderEventType,
  OrderStatus,
  PaymentStatus,
  UserRole,
} from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import type {
  AddPaymentInput,
  CreateStaffOrderInput,
  UpdateStaffOrderInput,
} from '../validators/staffOrder.validations';

const sendOrder = async (
  req: Request<any>,
  res: Response,
  where: Prisma.OrderWhereUniqueInput,
  statusCode = 200,
) => {
  const order = await prisma.order.findUniqueOrThrow({
    where,
    include: adminOrderDetailsInclude,
  });

  res.status(statusCode).json({
    status: 'success',
    data: formatAdminOrder(order, req.user!.role),
  });
};

const lockStaffOrder = async (
  tx: Prisma.TransactionClient,
  orderId: string,
) => {
  const order = await lockOrder(tx, orderId);

  if (!order) throw new AppError(`Order with id ${orderId} not found`, 404);

  if (!isStaffOrder(order))
    throw new AppError(
      'Website orders cannot be changed here. Only orders added by staff can',
      400,
    );

  return order;
};

export const createStaffOrder = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const input = req.body as CreateStaffOrderInput;
    const { requestId, payment } = input;
    const userId = req.user!.id;
    const checkoutKey = `staff:${requestId}`;

    if (input.requestedDate < getTodayInIndia())
      return next(new AppError('Please choose today or a later date', 400));

    try {
      await prisma.$transaction(async (tx) => {
        const { order, orderItems, deliveryAddress, changedDiscounts } =
          await getStaffOrderData(tx, input);

        if (payment && order.totalAmount.lt(payment.amount))
          throw new AppError('The payment is more than the order total', 400);

        const confirmedAt = new Date();
        const newOrder = await tx.order.create({
          data: {
            ...order,
            checkoutKey,
            takenById: userId,
            status: OrderStatus.CONFIRMED,
            confirmedAt,
            orderItems: { create: orderItems },
            ...(deliveryAddress && {
              deliveryAddress: { create: deliveryAddress },
            }),
            ...(payment && {
              payments: {
                create: {
                  ...payment,
                  paymentTime: new Date(),
                  status: PaymentStatus.SUCCESS,
                  recordedById: userId,
                },
              },
            }),
          },
        });

        const { id: orderId } = newOrder;

        await saveCustomer(tx, input);
        await updateAmountPaid(tx, orderId);
        await issueInvoice(tx, newOrder, confirmedAt);
        await addOrderEvent(tx, {
          orderId,
          userId,
          type: OrderEventType.CREATED,
          changes: [
            ...changedDiscounts,
            ...(payment ? [describePayment(payment)] : []),
          ],
        });
      });
    } catch (err) {
      const isSameRequest =
        isUniqueConstraintError(err) &&
        (await prisma.order.count({
          where: { checkoutKey, takenById: userId },
        })) > 0;

      if (!isSameRequest) throw err;
    }

    await sendOrder(req, res, { checkoutKey }, 201);
  },
);

export const updateStaffOrder = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;
    const input = req.body as UpdateStaffOrderInput;

    await prisma.$transaction(async (tx) => {
      const oldOrder = await lockStaffOrder(tx, orderId);

      if (!canEditOrder(oldOrder))
        throw new AppError(
          'This order can no longer be edited because it has left the shop or was cancelled',
          400,
        );

      if (oldOrder.updatedAt.toISOString() !== input.updatedAt)
        throw new AppError(
          'Someone else changed this order meanwhile. Please open it again',
          409,
        );

      if (oldOrder.invoice && input.customerType !== oldOrder.customerType)
        throw new AppError(
          'This order already has an invoice, so it cannot change between retail and wholesale. Cancel it and add a new order',
          400,
        );

      const isNewDate =
        input.requestedDate !== toDateOnly(oldOrder.requestedDate);

      if (isNewDate && input.requestedDate < getTodayInIndia())
        throw new AppError('Please choose today or a later date', 400);

      const newOrder = await getStaffOrderData(tx, input, oldOrder);
      const { itemChanges, changes } = describeChanges(oldOrder, newOrder);

      if (changes.length === 0) return;

      const { order, orderItems, deliveryAddress } = newOrder;
      const mustPackAgain =
        oldOrder.status !== OrderStatus.CONFIRMED &&
        (itemChanges.length > 0 ||
          order.fulfilmentType !== oldOrder.fulfilmentType);

      await tx.orderItem.deleteMany({ where: { orderId } });
      await tx.orderAddress.deleteMany({ where: { orderId } });
      await tx.order.update({
        where: { id: orderId },
        data: {
          ...order,
          ...(mustPackAgain && { status: OrderStatus.CONFIRMED }),
          orderItems: { create: orderItems },
          ...(deliveryAddress && {
            deliveryAddress: { create: deliveryAddress },
          }),
        },
      });

      await saveCustomer(tx, input);
      await updateInvoiceBuyer(tx, orderId, order.customerId);
      await updateAmountPaid(tx, orderId);
      await addOrderEvent(tx, {
        orderId,
        userId: req.user!.id,
        type: OrderEventType.EDITED,
        changes: mustPackAgain
          ? [...changes, 'Moved back to Confirmed so it is packed again']
          : changes,
      });
    });

    await sendOrder(req, res, { id: orderId });
  },
);

export const cancelStaffOrder = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;
    const { reason } = req.body as { reason: string };

    await prisma.$transaction(async (tx) => {
      const order = await lockStaffOrder(tx, orderId);

      if (order.status === OrderStatus.CANCELLED)
        throw new AppError('This order is already cancelled', 400);

      if (isClosedOrder(order))
        throw new AppError(
          'This order is already completed, so it cannot be cancelled',
          400,
        );

      if (!canCancelOrder(order, req.user!.role))
        throw new AppError(
          'This order has left the shop. Only an admin can cancel it now',
          403,
        );

      const cancelledAt = new Date();

      await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.CANCELLED, cancelledAt },
      });
      await tx.invoice.updateMany({
        where: { orderId },
        data: { cancelledAt },
      });
      await addOrderEvent(tx, {
        orderId,
        userId: req.user!.id,
        type: OrderEventType.CANCELLED,
        changes: [`Reason: ${reason}`],
      });
    });

    await sendOrder(req, res, { id: orderId });
  },
);

export const addPayment = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;
    const { type, amount, method, reference, paidOn } =
      req.body as AddPaymentInput;
    const isReturn = type === 'RETURNED';

    if (isReturn && req.user!.role !== UserRole.ADMIN)
      return next(new AppError('Only an admin can record a refund', 403));

    const paymentTime = getPaymentTime(paidOn);

    await prisma.$transaction(async (tx) => {
      const order = await lockStaffOrder(tx, orderId);
      const balanceDue = getBalanceDue(order);
      const limit = isReturn ? balanceDue.neg() : balanceDue;

      if (limit.lt(amount))
        throw new AppError(
          limit.lte(0)
            ? isReturn
              ? 'There is no money to return on this order'
              : 'There is nothing left to pay on this order'
            : `The amount can be at most ₹${formatMoney(limit)}`,
          400,
        );

      const isDuplicate =
        reference &&
        order.payments.some(
          (payment) =>
            payment.status === PaymentStatus.SUCCESS &&
            payment.reference === reference &&
            payment.amount.isNegative() === isReturn,
        );

      if (isDuplicate)
        throw new AppError(
          'A payment with this reference is already on this order',
          409,
        );

      const payment = await tx.payment.create({
        data: {
          orderId,
          method,
          reference,
          amount: isReturn ? -amount : amount,
          paymentTime,
          status: PaymentStatus.SUCCESS,
          recordedById: req.user!.id,
        },
      });

      await updateAmountPaid(tx, orderId);
      await addOrderEvent(tx, {
        orderId,
        userId: req.user!.id,
        type: OrderEventType.PAYMENT_ADDED,
        changes: [describePayment(payment)],
      });
    });

    await sendOrder(req, res, { id: orderId }, 201);
  },
);

export const cancelPayment = catchAsync(
  async (
    req: Request<{ orderId: string; paymentId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId, paymentId } = req.params;
    const { id: userId, role } = req.user!;

    await prisma.$transaction(async (tx) => {
      const order = await lockStaffOrder(tx, orderId);

      if (isClosedOrder(order))
        throw new AppError(
          'This order is completed or cancelled, so its payments cannot be removed',
          400,
        );

      const payment = order.payments.find(
        ({ id, status }) =>
          id === paymentId && status === PaymentStatus.SUCCESS,
      );

      if (!payment)
        throw new AppError('This payment is not on the order any more', 404);

      if (payment.amount.isNegative() && role !== UserRole.ADMIN)
        throw new AppError('Only an admin can remove a refund', 403);

      if (order.amountPaid.lt(payment.amount))
        throw new AppError(
          'Part of this payment was already returned. Remove the refund first',
          400,
        );

      await tx.payment.update({
        where: { id: paymentId },
        data: {
          status: PaymentStatus.CANCELLED,
          cancelledById: userId,
          cancelledAt: new Date(),
        },
      });
      await updateAmountPaid(tx, orderId);
      await addOrderEvent(tx, {
        orderId,
        userId,
        type: OrderEventType.PAYMENT_CANCELLED,
        changes: [describePayment(payment)],
      });
    });

    await sendOrder(req, res, { id: orderId });
  },
);
