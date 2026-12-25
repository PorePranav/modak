import { getGstLines } from './gstUtils';
import { getTodayInIndia } from './utilFunctions';
import { Prisma } from '../generated/prisma/client';

type ReportLine = Pick<
  ReturnType<typeof getGstLines>[number],
  'description' | 'quantity' | 'taxableValue' | 'halfGst' | 'total'
>;

export type ReportEntry = {
  order: Parameters<typeof getGstLines>[0] & { roundOff: Prisma.Decimal };
  type: 'Sale' | 'Refund';
  date: Date;
};

export type PartRefundEntry = {
  line: ReportLine;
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

export const getReportBreakdown = (
  entries: ReportEntry[],
  partRefunds: PartRefundEntry[],
) => {
  const days = new Map<
    string,
    { sales: number; refunds: number; amounts: ReturnType<typeof emptyAmounts> }
  >();
  const items = new Map<
    string,
    { sold: number; refunded: number; amounts: ReturnType<typeof emptyAmounts> }
  >();

  const allEntries = [
    ...entries.map(({ order, type, date }) => ({
      type,
      date,
      lines: getGstLines(order) as ReportLine[],
      roundOff: order.roundOff,
    })),
    ...partRefunds.map(({ line, date }) => ({
      type: 'Refund' as const,
      date,
      lines: [line],
      roundOff: new Prisma.Decimal(0),
    })),
  ];

  for (const { type, date, lines, roundOff } of allEntries) {
    const isRefund = type === 'Refund';
    const sign = isRefund ? -1 : 1;
    const day = getOrCreate(days, getTodayInIndia(date), () => ({
      sales: 0,
      refunds: 0,
      amounts: emptyAmounts(),
    }));

    if (isRefund) day.refunds += 1;
    else day.sales += 1;

    day.amounts.totalAmount = day.amounts.totalAmount.add(roundOff.mul(sign));

    for (const line of lines) {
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
