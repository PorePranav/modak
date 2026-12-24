import { Prisma } from '../generated/prisma/client';

export const calculateGst = (
  inclusivePrice: Prisma.Decimal,
  gstRate: Prisma.Decimal,
) => {
  const halfGst = inclusivePrice
    .mul(gstRate)
    .div(gstRate.add(100))
    .div(2)
    .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
  const gstAmount = halfGst.mul(2);

  return { taxableValue: inclusivePrice.sub(gstAmount), gstAmount };
};

export const sumGst = (lines: ReturnType<typeof calculateGst>[]) => {
  const zero = new Prisma.Decimal(0);
  const taxableValue = lines.reduce(
    (total, line) => total.add(line.taxableValue),
    zero,
  );
  const halfGst = lines
    .reduce((total, line) => total.add(line.gstAmount), zero)
    .div(2);

  return { taxableValue, cgstAmount: halfGst, sgstAmount: halfGst };
};
