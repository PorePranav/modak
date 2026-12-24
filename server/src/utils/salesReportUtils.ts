import { getGstLines } from './gstUtils';
import { getTodayInIndia } from './utilFunctions';
import { Prisma } from '../generated/prisma/client';

type ReportLine = ReturnType<typeof getGstLines>[number];

export type ReportEntry = {
  order: Parameters<typeof getGstLines>[0];
  type: 'Sale' | 'Refund';
  date: Date;
};

const emptyAmounts = () => ({
  taxableValue: new Prisma.Decimal(0),
  gstAmount: new Prisma.Decimal(0),
  totalAmount: new Prisma.Decimal(0),
});

const addLine = (
  amounts: ReturnType<typeof emptyAmounts>,
  { taxableValue, halfGst, total }: ReportLine,
  sign: number,
) => {
  amounts.taxableValue = amounts.taxableValue.add(taxableValue.mul(sign));
  amounts.gstAmount = amounts.gstAmount.add(halfGst.mul(2 * sign));
  amounts.totalAmount = amounts.totalAmount.add(total.mul(sign));
};

const formatAmounts = ({
  taxableValue,
  gstAmount,
  totalAmount,
}: ReturnType<typeof emptyAmounts>) => ({
  taxableValue: taxableValue.toNumber(),
  cgstAmount: gstAmount.div(2).toNumber(),
  sgstAmount: gstAmount.div(2).toNumber(),
  totalAmount: totalAmount.toNumber(),
});

const getOrCreate = <Value>(
  map: Map<string, Value>,
  key: string,
  create: () => Value,
) => {
  const value = map.get(key) ?? create();
  map.set(key, value);

  return value;
};

export const getReportBreakdown = (entries: ReportEntry[]) => {
  const days = new Map<
    string,
    { sales: number; refunds: number; amounts: ReturnType<typeof emptyAmounts> }
  >();
  const items = new Map<
    string,
    { sold: number; refunded: number; amounts: ReturnType<typeof emptyAmounts> }
  >();

  for (const { order, type, date } of entries) {
    const isRefund = type === 'Refund';
    const sign = isRefund ? -1 : 1;
    const day = getOrCreate(days, getTodayInIndia(date), () => ({
      sales: 0,
      refunds: 0,
      amounts: emptyAmounts(),
    }));

    if (isRefund) day.refunds += 1;
    else day.sales += 1;

    for (const line of getGstLines(order)) {
      const { description, quantity } = line;
      const item = getOrCreate(items, description, () => ({
        sold: 0,
        refunded: 0,
        amounts: emptyAmounts(),
      }));

      if (isRefund) item.refunded += quantity;
      else item.sold += quantity;

      for (const { amounts } of [day, item]) addLine(amounts, line, sign);
    }
  }

  return {
    days: [...days]
      .map(([date, { amounts, ...counts }]) => ({
        date,
        ...counts,
        ...formatAmounts(amounts),
      }))
      .sort((a, b) => b.date.localeCompare(a.date)),
    items: [...items]
      .map(([name, { amounts, ...counts }]) => ({
        name,
        ...counts,
        ...formatAmounts(amounts),
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount),
  };
};
