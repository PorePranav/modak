import { getBalanceDue, getReturnedPayments } from './orderUtils';
import { Prisma } from '../generated/prisma/client';
import type { PaymentStatus, RefundStatus } from '../generated/prisma/enums';

type CustomerPayment = {
  status: PaymentStatus;
  amount: Prisma.Decimal;
  refundStatus: RefundStatus | null;
};

const getRefundAmount = (payments: CustomerPayment[]) =>
  [
    ...getReturnedPayments(payments),
    ...payments.filter(
      ({ amount, refundStatus }) => refundStatus && amount.isPositive(),
    ),
  ].reduce(
    (total, { amount }) => total.add(amount.abs()),
    new Prisma.Decimal(0),
  );

export const formatCustomerOrder = <
  Order extends Parameters<typeof getBalanceDue>[0] & {
    notes: string | null;
    takenById: string | null;
    customerId: string | null;
    checkoutKey: string | null;
    payments: CustomerPayment[];
  },
>({
  notes,
  takenById,
  customerId,
  checkoutKey,
  payments,
  ...order
}: Order) => ({
  ...order,
  balanceDue: getBalanceDue(order),
  refundAmount: getRefundAmount(payments),
});
