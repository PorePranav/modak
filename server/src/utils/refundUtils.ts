import { addOrderEvent, lockOrder } from './orderUtils';
import { formatMoney } from './pdfUtils';
import { sendPartRefund, syncPartRefunds } from './partRefundUtils';
import {
  FAILED_MESSAGE,
  fetchRefunds,
  getActiveRefunds,
  getAmountLeft,
  getErrorMessage,
  type RazorpayRefund,
} from './razorpayRefunds';
import { getRazorpayInstance } from './utilFunctions';
import {
  OrderEventType,
  OrderStatus,
  RefundStatus,
} from '../generated/prisma/enums';
import type { Payment } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';

export const saveRefunds = (
  { id, orderId }: Payment,
  refunds: RazorpayRefund[],
  userId: string | null,
) =>
  prisma.$transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    const payment = order?.payments.find((payment) => payment.id === id);

    if (!order || !payment?.refundStatus) return;

    const isSent = getAmountLeft(payment, refunds).lte(0);

    if (!isSent && payment.refundStatus === RefundStatus.DUE) {
      if (refunds.some(({ status }) => status === 'failed'))
        await tx.payment.update({
          where: { id },
          data: { refundError: FAILED_MESSAGE },
        });

      return;
    }

    const activeRefunds = getActiveRefunds(refunds);
    const refundStatus = !isSent
      ? RefundStatus.DUE
      : activeRefunds.every(({ status }) => status === 'processed')
        ? RefundStatus.PROCESSED
        : RefundStatus.PENDING;

    await tx.payment.update({
      where: { id },
      data: {
        refundStatus,
        refundReference: isSent
          ? activeRefunds.map((refund) => refund.id).join(', ')
          : null,
        refundError: isSent ? null : FAILED_MESSAGE,
      },
    });

    const amount = `₹${formatMoney(payment.amount)}`;

    if (!isSent) {
      await tx.order.updateMany({
        where: { id: orderId, status: OrderStatus.REFUNDED },
        data: { status: OrderStatus.CANCELLED, refundedAt: null },
      });
      await addOrderEvent(tx, {
        orderId,
        userId,
        type: OrderEventType.REFUND_FAILED,
        changes: [`${amount} was not returned to the customer`],
      });

      return;
    }

    if (payment.refundStatus !== RefundStatus.DUE) return;

    await addOrderEvent(tx, {
      orderId,
      userId,
      type: OrderEventType.REFUND_SENT,
      changes: [
        `${amount} through Razorpay`,
        ...activeRefunds.map((refund) => refund.id),
      ],
    });

    const isStillDue = order.payments.some(
      (otherPayment) =>
        otherPayment.id !== id &&
        otherPayment.refundStatus === RefundStatus.DUE,
    );

    if (!isStillDue)
      await tx.order.updateMany({
        where: { id: orderId, status: OrderStatus.CANCELLED },
        data: { status: OrderStatus.REFUNDED, refundedAt: new Date() },
      });
  });

const sendRefund = async (payment: Payment, userId: string) => {
  const { id, orderId, razorpayPaymentId } = payment;

  if (!razorpayPaymentId) return;

  try {
    const refunds = await fetchRefunds(razorpayPaymentId);
    const amountLeft = getAmountLeft(payment, refunds);

    if (amountLeft.gt(0))
      refunds.push(
        await getRazorpayInstance().payments.refund(razorpayPaymentId, {
          amount: amountLeft.toNumber(),
          speed: 'normal',
          notes: { orderId },
        }),
      );

    await saveRefunds(payment, refunds, userId);
  } catch (err) {
    console.error(`Could not refund payment ${razorpayPaymentId}`, err);

    await prisma.payment.updateMany({
      where: { id, refundStatus: RefundStatus.DUE },
      data: { refundError: getErrorMessage(err) },
    });
  }
};

export const sendOrderRefunds = async (orderId: string, userId: string) => {
  const payments = await prisma.payment.findMany({
    where: { orderId, refundStatus: RefundStatus.DUE },
  });

  let refusal: string | null = null;

  for (const payment of payments) {
    if (payment.amount.isNegative())
      refusal = (await sendPartRefund(payment, userId)) ?? refusal;
    else await sendRefund(payment, userId);
  }

  return refusal;
};

export const syncRefund = async (payment: Payment) => {
  await syncPartRefunds(payment.orderId);

  if (!payment.razorpayPaymentId || !payment.refundStatus) return;

  await saveRefunds(
    payment,
    await fetchRefunds(payment.razorpayPaymentId),
    null,
  );
};

export const syncPendingRefunds = async (limit: number) => {
  const payments = await prisma.payment.findMany({
    where: {
      OR: [
        { refundStatus: RefundStatus.PENDING },
        { refundStatus: RefundStatus.DUE, amount: { lt: 0 } },
      ],
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  for (const payment of payments) {
    try {
      await syncRefund(payment);
    } catch (err) {
      console.error(`Could not check the refund of payment ${payment.id}`, err);
    }
  }
};
