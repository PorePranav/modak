import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import {
  ACTIVE_RIDER_MESSAGE,
  addOrderEvent,
  adminOrderDetailsInclude,
  canCancelOrder,
  canChooseRefund,
  formatAdminOrder,
  getRefundableAmount,
  getRefundDue,
  getRefundLeft,
  getReturnedPayments,
  getUnrefundedPayments,
  hasActiveRider,
  isClosedOrder,
  isCompletedOrder,
  isStaffOrder,
  lockOrder,
} from '../utils/orderUtils';
import { recordDashboardRefunds } from '../utils/dashboardRefundUtils';
import { sendPartRefund } from '../utils/partRefundUtils';
import { formatMoney } from '../utils/pdfUtils';
import { isValidRazorpaySignature } from '../utils/razorpaySignature';
import { sendOrderRefunds, syncRefund } from '../utils/refundUtils';
import {
  OrderEventType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  RefundStatus,
  UserRole,
} from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import type { RazorpayPayment } from '../types/customTypes';
import type {
  CancelOrderInput,
  SendRefundInput,
} from '../validators/staffOrder.validations';

const findOrder = (orderId: string) =>
  prisma.order.findUnique({
    where: { id: orderId },
    include: adminOrderDetailsInclude,
  });

const sendOrder = async (orderId: string, role: UserRole, res: Response) => {
  const order = await findOrder(orderId);

  if (!order) throw new AppError(`Order with id ${orderId} not found`, 404);

  res.status(200).json({
    status: 'success',
    data: formatAdminOrder(order, role),
  });
};

export const cancelOrder = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;
    const { reason, refundAmount } = req.body as CancelOrderInput;
    const { id: userId, role } = req.user!;

    await prisma.$transaction(async (tx) => {
      const order = await lockOrder(tx, orderId);

      if (!order) throw new AppError(`Order with id ${orderId} not found`, 404);

      if (
        order.status === OrderStatus.CANCELLED ||
        order.status === OrderStatus.REFUNDED
      )
        throw new AppError('This order is already cancelled', 400);

      if (isClosedOrder(order))
        throw new AppError(
          'This order is already completed, so it cannot be cancelled',
          400,
        );

      const paymentsToRefund = isStaffOrder(order)
        ? []
        : getUnrefundedPayments(order.payments);

      if (!isStaffOrder(order) && paymentsToRefund.length === 0)
        throw new AppError(
          'There is no Razorpay payment on this order to refund',
          400,
        );

      if (!canCancelOrder(order, role))
        throw new AppError(
          order.status === OrderStatus.PENDING
            ? 'Only an admin can cancel this order'
            : 'This order was already packed. Only an admin can cancel it now',
          403,
        );

      if (hasActiveRider(order)) throw new AppError(ACTIVE_RIDER_MESSAGE, 400);

      const refundLeft = getRefundLeft(order);
      const amountToRefund = new Prisma.Decimal(refundAmount ?? refundLeft);
      const isFullRefund = amountToRefund.eq(refundLeft);

      if (refundAmount !== null && !isStaffOrder(order) && !isFullRefund) {
        if (!canChooseRefund(order, role))
          throw new AppError(
            'Only an admin can choose the refund amount, and only after the order is packed',
            403,
          );

        if (amountToRefund.gt(refundLeft))
          throw new AppError(
            `The refund can be at most ₹${formatMoney(refundLeft)}`,
            400,
          );
      }

      const isPartRefund =
        !isStaffOrder(order) &&
        order.paymentStatus &&
        (!isFullRefund || getReturnedPayments(order.payments).length > 0);
      const amountKept = refundLeft.sub(amountToRefund);
      const cancelledAt = new Date();

      await tx.order.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.CANCELLED,
          cancelledAt,
          checkoutKey: null,
        },
      });

      if (!isPartRefund || isFullRefund)
        await tx.invoice.updateMany({
          where: { orderId },
          data: { cancelledAt },
        });

      if (!isPartRefund)
        await tx.payment.updateMany({
          where: { id: { in: paymentsToRefund.map(({ id }) => id) } },
          data: { refundStatus: RefundStatus.DUE },
        });
      else if (amountToRefund.gt(0))
        await tx.payment.create({
          data: {
            orderId,
            method: PaymentMethod.RAZORPAY,
            amount: amountToRefund.neg(),
            paymentTime: cancelledAt,
            status: PaymentStatus.SUCCESS,
            refundStatus: RefundStatus.DUE,
            recordedById: userId,
          },
        });

      await addOrderEvent(tx, {
        orderId,
        userId,
        type: OrderEventType.CANCELLED,
        changes: [
          `Reason: ${reason}`,
          ...(isPartRefund && amountKept.gt(0)
            ? [
                `Refund ₹${formatMoney(amountToRefund)}, the shop keeps ₹${formatMoney(amountKept)}`,
              ]
            : []),
        ],
      });
    });

    await sendOrderRefunds(orderId, userId);
    await sendOrder(orderId, role, res);
  },
);

export const retryRefund = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;
    const { id: userId, role } = req.user!;
    const order = await findOrder(orderId);

    if (!order)
      return next(new AppError(`Order with id ${orderId} not found`, 404));

    if (getRefundDue(order).lte(0))
      return next(
        new AppError('There is no refund left to send on this order', 400),
      );

    if (isCompletedOrder(order) && role !== UserRole.ADMIN)
      return next(new AppError('Only an admin can send this refund', 403));

    const refusal = await sendOrderRefunds(orderId, userId);

    if (refusal)
      return next(new AppError(`The refund was not sent. ${refusal}`, 400));

    await sendOrder(orderId, role, res);
  },
);

export const sendRefund = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;
    const { amount, reason, requestId } = req.body as SendRefundInput;
    const { id: userId, role } = req.user!;

    try {
      await recordDashboardRefunds(orderId);
    } catch (err) {
      console.error(`Could not check the refunds of order ${orderId}`, err);
    }

    const refund = await prisma.$transaction(async (tx) => {
      const order = await lockOrder(tx, orderId);

      if (!order) throw new AppError(`Order with id ${orderId} not found`, 404);

      if (order.payments.some(({ id }) => id === requestId)) return null;

      if (getRefundDue(order).gt(0))
        throw new AppError(
          'An earlier refund on this order is not sent yet. Send that one first',
          400,
        );

      const refundableAmount = getRefundableAmount(order);

      if (refundableAmount.lt(amount))
        throw new AppError(
          refundableAmount.lte(0)
            ? 'There is nothing to refund here. Only website orders that are delivered, picked up or cancelled with a part refund can be refunded this way'
            : `The refund can be at most ₹${formatMoney(refundableAmount)}`,
          400,
        );

      return tx.payment.create({
        data: {
          id: requestId,
          orderId,
          method: PaymentMethod.RAZORPAY,
          amount: -amount,
          paymentTime: new Date(),
          status: PaymentStatus.SUCCESS,
          refundStatus: RefundStatus.DUE,
          recordedById: userId,
        },
      });
    });

    const refusal = refund && (await sendPartRefund(refund, userId, reason));

    if (refusal)
      return next(new AppError(`The refund was not sent. ${refusal}`, 400));

    await sendOrder(orderId, role, res);
  },
);

export const refundWebhook = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!isValidRazorpaySignature(req))
      return next(
        new AppError('You are unauthorized to perform this action', 401),
      );

    const refundedPayment = req.body.payload?.payment?.entity as
      RazorpayPayment | undefined;

    if (!req.body.event?.startsWith('refund.') || !refundedPayment) {
      console.warn(`Ignored Razorpay event ${req.body.event} on /refunded`);
      return res.status(200).json({ status: 'success' });
    }

    const payment = await prisma.payment.findUnique({
      where: { razorpayPaymentId: refundedPayment.id },
    });

    if (payment) {
      await syncRefund(payment);
      await recordDashboardRefunds(payment.orderId);
    }

    res.status(200).json({ status: 'success' });
  },
);
