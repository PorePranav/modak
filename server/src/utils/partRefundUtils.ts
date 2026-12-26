import AppError from './AppError';
import { addOrderEvent, lockOrder } from './orderUtils';
import { formatMoney } from './pdfUtils';
import {
  FAILED_MESSAGE,
  fetchRefunds,
  getActiveRefunds,
  getAmountLeft,
  getErrorMessage,
  isRefusedByRazorpay,
  type RazorpayRefund,
} from './razorpayRefunds';
import { getRazorpayInstance } from './utilFunctions';
import {
  OrderEventType,
  OrderStatus,
  PaymentStatus,
  RefundStatus,
} from '../generated/prisma/enums';
import type { Payment, Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';

export type RefundSource = { payment: Payment; refunds: RazorpayRefund[] };

type SettleOptions = {
  userId: string | null;
  reason?: string;
  canSend: boolean;
};

const RAZORPAY_TIMEOUT_MS = 30_000;

const getRefundId = ({ notes }: RazorpayRefund) =>
  (notes as { refundId?: unknown } | null | undefined)?.refundId;

const formatRefund = ({ amount }: Payment) => `₹${formatMoney(amount.abs())}`;

export const getSources = async (
  payments: Payment[],
): Promise<RefundSource[]> => {
  const sources: RefundSource[] = [];

  for (const payment of payments) {
    if (
      payment.razorpayPaymentId &&
      payment.status === PaymentStatus.SUCCESS &&
      payment.amount.isPositive()
    )
      sources.push({
        payment,
        refunds: await fetchRefunds(payment.razorpayPaymentId),
      });
  }

  return sources;
};

export const isRecordedRefund = (refund: RazorpayRefund, payments: Payment[]) =>
  payments.some(
    ({ id, reference, status }) =>
      status === PaymentStatus.SUCCESS &&
      (reference === refund.id || id === getRefundId(refund)),
  );

export const checkRazorpayRefund = async (
  orderId: string,
  reference: string,
  amount: number,
) => {
  const payments = await prisma.payment.findMany({ where: { orderId } });
  let sources: RefundSource[];

  try {
    sources = await getSources(payments);
  } catch (err) {
    throw new AppError(getErrorMessage(err), 502);
  }

  const refund = sources
    .flatMap(({ refunds }) => getActiveRefunds(refunds))
    .find(({ id }) => id === reference);

  if (!refund)
    throw new AppError(
      'Razorpay has no refund with this ID for this order. Please check the ID',
      400,
    );

  if (refund.amount !== Math.round(amount * 100))
    throw new AppError(
      `In Razorpay this refund is ₹${formatMoney((refund.amount ?? 0) / 100)}. Please enter that amount`,
      400,
    );
};

const findUnrecordedRefund = (sources: RefundSource[], payments: Payment[]) =>
  sources
    .flatMap(({ refunds }) => getActiveRefunds(refunds))
    .find((refund) => !isRecordedRefund(refund, payments));

const createRefund = async (
  refund: Payment,
  sources: RefundSource[],
  payments: Payment[],
): Promise<
  { sent: RazorpayRefund } | { refusal: string; canRetry?: boolean }
> => {
  const unrecordedRefund = findUnrecordedRefund(sources, payments);

  if (unrecordedRefund)
    return {
      refusal: `Razorpay already has a refund on this order that is not recorded here (${unrecordedRefund.id}). Record it first`,
    };

  const amount = refund.amount.abs().mul(100);
  const source = sources.find(({ payment, refunds }) =>
    getAmountLeft(payment, refunds).gte(amount),
  );

  if (!source) return { refusal: 'Razorpay has less than this left to refund' };

  try {
    return {
      sent: await getRazorpayInstance().payments.refund(
        source.payment.razorpayPaymentId!,
        {
          amount: amount.toNumber(),
          speed: 'normal',
          notes: { orderId: refund.orderId, refundId: refund.id },
        },
      ),
    };
  } catch (err) {
    if (isRefusedByRazorpay(err))
      return { refusal: getErrorMessage(err), canRetry: true };

    throw err;
  }
};

const saveSentRefund = async (
  tx: Prisma.TransactionClient,
  refund: Payment,
  { id, status }: RazorpayRefund,
  { userId, reason }: SettleOptions,
) => {
  const isDue = refund.refundStatus === RefundStatus.DUE;

  await tx.payment.update({
    where: { id: refund.id },
    data: {
      reference: id,
      refundError: null,
      refundStatus:
        status === 'processed' ? RefundStatus.PROCESSED : RefundStatus.PENDING,
      ...(isDue && { paymentTime: new Date() }),
    },
  });

  if (isDue)
    await addOrderEvent(tx, {
      orderId: refund.orderId,
      userId,
      type: OrderEventType.REFUND_SENT,
      changes: [
        `${formatRefund(refund)} through Razorpay`,
        id,
        ...(reason ? [`Reason: ${reason}`] : []),
      ],
    });
};

const settlePartRefund = (
  { id, orderId }: Payment,
  options: SettleOptions,
): Promise<string | null> =>
  prisma.$transaction(
    async (tx) => {
      const order = await lockOrder(tx, orderId);
      const refund = order?.payments.find((payment) => payment.id === id);

      if (!order || !refund?.refundStatus) return null;

      const sources = await getSources(order.payments);
      const attempts = sources
        .flatMap(({ refunds }) => refunds)
        .filter(
          (attempt) =>
            attempt.id === refund.reference || getRefundId(attempt) === id,
        );
      const [activeRefund] = getActiveRefunds(attempts);

      if (activeRefund) {
        await saveSentRefund(tx, refund, activeRefund, options);
        return null;
      }

      if (refund.refundStatus !== RefundStatus.DUE) {
        if (attempts.length === 0) return null;

        const isOurs = attempts.some((attempt) => getRefundId(attempt) === id);

        await tx.payment.update({
          where: { id },
          data: {
            ...(isOurs
              ? { reference: null, refundStatus: RefundStatus.DUE }
              : { status: PaymentStatus.FAILED, refundStatus: null }),
            refundError: FAILED_MESSAGE,
          },
        });
        await addOrderEvent(tx, {
          orderId,
          userId: options.userId,
          type: OrderEventType.REFUND_FAILED,
          changes: [`${formatRefund(refund)} was not returned to the customer`],
        });

        return null;
      }

      if (!options.canSend) return null;

      const result = await createRefund(refund, sources, order.payments);

      if ('sent' in result) {
        await saveSentRefund(tx, refund, result.sent, options);
        return null;
      }

      const isKeptDue =
        result.canRetry && order.status === OrderStatus.CANCELLED;

      await tx.payment.update({
        where: { id },
        data: {
          refundError: result.refusal,
          ...(!isKeptDue && {
            status: PaymentStatus.FAILED,
            refundStatus: null,
          }),
        },
      });

      if (isKeptDue && refund.refundError === result.refusal)
        return result.refusal;

      await addOrderEvent(tx, {
        orderId,
        userId: options.userId,
        type: OrderEventType.REFUND_FAILED,
        changes: [
          `${formatRefund(refund)} was not sent`,
          result.refusal,
          ...(options.reason ? [`Reason: ${options.reason}`] : []),
        ],
      });

      return result.refusal;
    },
    { maxWait: RAZORPAY_TIMEOUT_MS, timeout: RAZORPAY_TIMEOUT_MS },
  );

export const sendPartRefund = async (
  refund: Payment,
  userId: string,
  reason?: string,
) => {
  try {
    return await settlePartRefund(refund, { userId, reason, canSend: true });
  } catch (err) {
    console.error(`Could not send refund ${refund.id}`, err);

    const { count } = await prisma.payment.updateMany({
      where: { id: refund.id, refundStatus: RefundStatus.DUE },
      data: { refundError: getErrorMessage(err) },
    });

    if (count > 0 && reason)
      await addOrderEvent(prisma, {
        orderId: refund.orderId,
        userId,
        type: OrderEventType.REFUND_FAILED,
        changes: [
          `${formatRefund(refund)}: no answer from Razorpay yet`,
          `Reason: ${reason}`,
        ],
      });

    return null;
  }
};

export const syncPartRefunds = async (orderId: string) => {
  const refunds = await prisma.payment.findMany({
    where: {
      orderId,
      amount: { lt: 0 },
      refundStatus: { in: [RefundStatus.DUE, RefundStatus.PENDING] },
    },
  });

  for (const refund of refunds)
    await settlePartRefund(refund, { userId: null, canSend: false });
};
