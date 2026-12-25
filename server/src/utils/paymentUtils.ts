import AppError from './AppError';
import { paymentMethodLabels } from './orderUtils';
import { formatMoney } from './pdfUtils';
import { getTodayInIndia } from './utilFunctions';
import { Prisma } from '../generated/prisma/client';

export const describePayment = (payment: {
  amount: Prisma.Decimal | number;
  method: keyof typeof paymentMethodLabels;
  reference: string | null;
}) => {
  const amount = new Prisma.Decimal(payment.amount);

  return `₹${formatMoney(amount.abs())} ${
    amount.isNegative() ? 'returned' : 'received'
  }, ${paymentMethodLabels[payment.method]}${
    payment.reference ? `, ${payment.reference}` : ''
  }`;
};

export const getPaymentTime = (paidOn: string) => {
  const today = getTodayInIndia();

  if (paidOn > today)
    throw new AppError('The payment date cannot be in the future', 400);

  return paidOn === today ? new Date() : new Date(`${paidOn}T12:00:00+05:30`);
};
