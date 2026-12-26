import { getRazorpayInstance } from './utilFunctions';
import type { Payment } from '../generated/prisma/client';

export type RazorpayRefund = {
  id: string;
  payment_id?: string;
  created_at?: number;
  amount?: number;
  status: 'pending' | 'processed' | 'failed';
  notes?: unknown;
};

export const UNREACHABLE_MESSAGE =
  'We could not reach Razorpay. Please try again in a few minutes';
export const FAILED_MESSAGE =
  'Razorpay could not complete the refund. Please send it again';

export const getErrorMessage = (err: unknown) => {
  const { description } =
    (err as { error?: { description?: unknown } } | null)?.error ?? {};

  return typeof description === 'string' && description
    ? description
    : UNREACHABLE_MESSAGE;
};

export const fetchRefunds = async (
  razorpayPaymentId: string,
): Promise<RazorpayRefund[]> => {
  const { items } = await getRazorpayInstance().payments.fetchMultipleRefund(
    razorpayPaymentId,
    { count: 100 },
  );

  return items;
};

export const getActiveRefunds = (refunds: RazorpayRefund[]) =>
  refunds.filter(({ status }) => status !== 'failed');

export const getAmountLeft = (payment: Payment, refunds: RazorpayRefund[]) =>
  getActiveRefunds(refunds).reduce(
    (total, { amount }) => total.sub(amount ?? 0),
    payment.amount.mul(100),
  );

export const isRefusedByRazorpay = (err: unknown) => {
  const { statusCode } = (err ?? {}) as { statusCode?: unknown };

  return (
    typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500
  );
};
