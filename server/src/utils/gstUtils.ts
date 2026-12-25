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

export const getPartRefundLine = (
  order: { cgstAmount: Prisma.Decimal | null; totalAmount: Prisma.Decimal },
  amount: Prisma.Decimal,
) => {
  const total = amount.abs();
  const halfGst = total
    .mul(order.cgstAmount ?? 0)
    .div(order.totalAmount)
    .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

  return {
    description: 'Refunds after delivery or pickup',
    quantity: 0,
    taxableValue: total.sub(halfGst.mul(2)),
    halfGst,
    total,
  };
};

type TaxedOrder = {
  deliveryCharge: Prisma.Decimal;
  deliveryGstRate: Prisma.Decimal | null;
  deliveryTaxableValue: Prisma.Decimal | null;
  deliveryGstAmount: Prisma.Decimal | null;
  orderItems: {
    productName: string;
    optionLabel: string;
    quantity: number;
    unitPrice: Prisma.Decimal;
    totalPrice: Prisma.Decimal;
    discountPercent: Prisma.Decimal | null;
    discountAmount: Prisma.Decimal;
    hsnCode: string | null;
    gstRate: Prisma.Decimal | null;
    taxableValue: Prisma.Decimal | null;
    gstAmount: Prisma.Decimal | null;
  }[];
};

export const getGstLines = (order: TaxedOrder) => {
  const zero = new Prisma.Decimal(0);

  const lines = order.orderItems.map((item) => ({
    description: `${item.productName} (${item.optionLabel})`,
    hsnCode: item.hsnCode ?? '',
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    gstRate: item.gstRate ?? zero,
    taxableValue: item.taxableValue ?? zero,
    halfGst: (item.gstAmount ?? zero).div(2),
    discountPercent: item.discountPercent,
    discount: item.discountAmount,
    total: item.totalPrice.sub(item.discountAmount),
  }));

  if (order.deliveryCharge.lte(0)) return lines;

  const deliveryGstRate = order.deliveryGstRate ?? zero;
  const principalLine = lines.find(({ gstRate }) =>
    gstRate.eq(deliveryGstRate),
  );

  return [
    ...lines,
    {
      description: 'Delivery',
      hsnCode: principalLine?.hsnCode ?? '',
      quantity: 1,
      unitPrice: order.deliveryCharge,
      gstRate: deliveryGstRate,
      taxableValue: order.deliveryTaxableValue ?? zero,
      halfGst: (order.deliveryGstAmount ?? zero).div(2),
      discountPercent: null,
      discount: zero,
      total: order.deliveryCharge,
    },
  ];
};
