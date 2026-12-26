import {
  addOrderEvent,
  getRefundLeft,
  getReturnedPayments,
  getUnrefundedPayments,
  hasActiveRider,
  lockOrder,
  TO_PACK_STATUSES,
} from './orderUtils';
import {
  getSources,
  isRecordedRefund,
  type RefundSource,
} from './partRefundUtils';
import { formatMoney } from './pdfUtils';
import { getActiveRefunds, getAmountLeft } from './razorpayRefunds';
import { saveRefunds, syncRefund } from './refundUtils';
import { getRazorpayInstance } from './utilFunctions';
import {
  OrderEventType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  RefundStatus,
} from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';

const RECENT_REFUND_DAYS = 3;
const REFUND_BATCH_SIZE = 100;

const isFullyRefunded = ({ payment, refunds }: RefundSource) =>
  getAmountLeft(payment, refunds).lte(0);

const getExtraPayments = (
  sources: RefundSource[],
  order: NonNullable<Awaited<ReturnType<typeof lockOrder>>>,
) => {
  let amountKept = getUnrefundedPayments(order.payments).reduce(
    (total, { amount }) => total.add(amount),
    new Prisma.Decimal(0),
  );

  return sources.filter((source) => {
    const amountWithout = amountKept.sub(source.payment.amount);
    const isExtra =
      isFullyRefunded(source) &&
      (order.status === OrderStatus.REFUNDED ||
        (order.paymentStatus && amountWithout.gte(order.totalAmount)));

    if (isExtra) amountKept = amountWithout;

    return isExtra;
  });
};

const cancelRefundedOrder = async (
  tx: Prisma.TransactionClient,
  orderId: string,
) => {
  const cancelledAt = new Date();

  await tx.order.update({
    where: { id: orderId },
    data: { status: OrderStatus.CANCELLED, cancelledAt, checkoutKey: null },
  });
  await tx.invoice.updateMany({
    where: { orderId },
    data: { cancelledAt },
  });
  await addOrderEvent(tx, {
    orderId,
    userId: null,
    type: OrderEventType.CANCELLED,
    changes: ['Refunded in full from the Razorpay dashboard'],
  });
};

export const recordDashboardRefunds = async (orderId: string) => {
  const payments = await prisma.payment.findMany({
    where: {
      orderId,
      status: PaymentStatus.SUCCESS,
      razorpayPaymentId: { not: null },
      refundStatus: null,
    },
  });
  const sources = (await getSources(payments)).filter(
    ({ refunds }) => getActiveRefunds(refunds).length > 0,
  );

  if (sources.length === 0) return;

  const refundedSources = await prisma.$transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);

    if (!order) return [];

    const unrefundedPayments = getUnrefundedPayments(order.payments);
    const newSources = sources.filter(
      ({ payment, refunds }) =>
        unrefundedPayments.some(({ id }) => id === payment.id) &&
        getActiveRefunds(refunds).some(
          (refund) => !isRecordedRefund(refund, order.payments),
        ),
    );
    const extraSources = getExtraPayments(newSources, order);
    const orderSources = newSources.filter(
      (source) => !extraSources.includes(source),
    );
    const markDue = (dueSources: RefundSource[]) =>
      tx.payment.updateMany({
        where: { id: { in: dueSources.map(({ payment }) => payment.id) } },
        data: { refundStatus: RefundStatus.DUE },
      });

    await markDue(extraSources);

    if (orderSources.length === 0) return extraSources;

    const isStoppable =
      (order.status === OrderStatus.PENDING ||
        TO_PACK_STATUSES.includes(order.status)) &&
      !hasActiveRider(order);
    const isEverythingRefunded =
      getReturnedPayments(order.payments).length === 0 &&
      orderSources.length === unrefundedPayments.length - extraSources.length &&
      orderSources.every(isFullyRefunded);

    if (
      isEverythingRefunded &&
      (isStoppable ||
        (order.status === OrderStatus.CANCELLED && !order.paymentStatus))
    ) {
      await cancelRefundedOrder(tx, orderId);
      await markDue(orderSources);

      return newSources;
    }

    if (!order.paymentStatus) return extraSources;

    const newRefunds = orderSources
      .flatMap(({ refunds }) => getActiveRefunds(refunds))
      .filter((refund) => !isRecordedRefund(refund, order.payments));
    let refundLeft = getRefundLeft(order);

    for (const refund of newRefunds) {
      const amount = new Prisma.Decimal(refund.amount ?? 0).div(100);

      refundLeft = refundLeft.sub(amount);

      await tx.payment.create({
        data: {
          orderId,
          method: PaymentMethod.RAZORPAY,
          reference: refund.id,
          amount: amount.neg(),
          paymentTime: refund.created_at
            ? new Date(refund.created_at * 1000)
            : new Date(),
          status: PaymentStatus.SUCCESS,
          refundStatus:
            refund.status === 'processed'
              ? RefundStatus.PROCESSED
              : RefundStatus.PENDING,
        },
      });
      await addOrderEvent(tx, {
        orderId,
        userId: null,
        type: OrderEventType.REFUND_SENT,
        changes: [
          `₹${formatMoney(amount)} from the Razorpay dashboard`,
          refund.id,
        ],
      });
    }

    if (isStoppable && refundLeft.lte(0))
      await cancelRefundedOrder(tx, orderId);

    return extraSources;
  });

  for (const { payment, refunds } of refundedSources)
    await saveRefunds(payment, refunds, null);
};

export const syncRecentRefunds = async () => {
  const from = Math.floor(Date.now() / 1000) - RECENT_REFUND_DAYS * 86_400;
  const { items } = await getRazorpayInstance().refunds.all({
    from,
    count: REFUND_BATCH_SIZE,
  });
  const payments = await prisma.payment.findMany({
    where: {
      razorpayPaymentId: { in: items.map(({ payment_id }) => payment_id) },
    },
  });

  for (const payment of payments) {
    try {
      await syncRefund(payment);
      await recordDashboardRefunds(payment.orderId);
    } catch (err) {
      console.error(
        `Could not check the refunds of payment ${payment.id}`,
        err,
      );
    }
  }
};
