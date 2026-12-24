import { STORE_NAME } from '../config/store.config';
import type { Prisma } from '../generated/prisma/client';
import { createPdf, formatDate, formatMoney, MUTED_COLOR } from './pdfUtils';

type ReportTotals = {
  orders: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  totalAmount: number;
};

type SalesReportDocument = {
  report: {
    from: string;
    to: string;
    sales: ReportTotals;
    refunds: ReportTotals;
    withoutGst: { sales: number; refunds: number };
    items: {
      name: string;
      sold: number;
      refunded: number;
      totalAmount: number;
    }[];
  };
  transactions: {
    date: Date;
    direction: string;
    orderNumber: string;
    status: string;
    invoiceNumber: string;
    customer: string;
    taxableValue: Prisma.Decimal | null;
    cgstAmount: Prisma.Decimal | null;
    sgstAmount: Prisma.Decimal | null;
    totalAmount: Prisma.Decimal;
  }[];
};

const totalColumns = [
  { label: '', width: 155.28, align: 'left' },
  { label: 'Sales', width: 120, align: 'right' },
  { label: 'Refunds', width: 120, align: 'right' },
  { label: 'Net', width: 120, align: 'right' },
] as const;

const itemColumns = [
  { label: 'Item', width: 245.28, align: 'left' },
  { label: 'Sold', width: 80, align: 'right' },
  { label: 'Refunded', width: 80, align: 'right' },
  { label: 'Net sales', width: 110, align: 'right' },
] as const;

const transactionColumns = [
  { label: 'Date', width: 60, align: 'left' },
  { label: 'Payment', width: 50, align: 'left' },
  { label: 'Order', width: 68, align: 'left' },
  { label: 'Invoice', width: 84, align: 'left' },
  { label: 'Customer', width: 72.28, align: 'left' },
  { label: 'Taxable value', width: 51, align: 'right' },
  { label: 'CGST', width: 38, align: 'right' },
  { label: 'SGST', width: 38, align: 'right' },
  { label: 'Total', width: 54, align: 'right' },
] as const;

const totalRows = [
  ['Taxable value', 'taxableValue'],
  ['CGST', 'cgstAmount'],
  ['SGST', 'sgstAmount'],
  ['Total with GST', 'totalAmount'],
] as const;

export const createSalesReportPdf = ({
  report,
  transactions,
}: SalesReportDocument): Promise<Buffer> => {
  const { from, to, sales, refunds, withoutGst, items } = report;
  const period =
    from === to
      ? formatDate(new Date(from))
      : `${formatDate(new Date(from))} to ${formatDate(new Date(to))}`;

  const { doc, write, startPageIfNeeded, drawTable, finish } = createPdf({
    Title: `Sales report, ${period}`,
  });

  const writeHeading = (text: string) => {
    doc.y += 18;
    startPageIfNeeded(90);
    write(text, { bold: true, size: 12 });
    doc.y += 4;
  };

  write(STORE_NAME, { bold: true, size: 16 });
  write('Sales report', { bold: true, size: 12 });
  write(period);
  write(
    `Made on ${formatDate(new Date())}. All amounts are in Indian rupees.`,
    {
      color: MUTED_COLOR,
    },
  );

  writeHeading('Totals');
  drawTable(totalColumns, [
    [
      'Orders',
      String(sales.orders),
      String(refunds.orders),
      String(sales.orders - refunds.orders),
    ],
    ...totalRows.map(([label, key]) => [
      label,
      formatMoney(sales[key]),
      formatMoney(refunds[key]),
      formatMoney(sales[key] - refunds[key]),
    ]),
  ]);

  const ordersWithoutGst = withoutGst.sales + withoutGst.refunds;

  if (ordersWithoutGst > 0) {
    doc.y += 6;
    write(
      `Not in the totals or items: orders from before GST was saved (sales: ${withoutGst.sales}, refunds: ${withoutGst.refunds}). They are listed below without GST amounts.`,
      { color: MUTED_COLOR },
    );
  }

  if (items.length > 0) {
    writeHeading('Items sold');
    drawTable(
      itemColumns,
      items.map(({ name, sold, refunded, totalAmount }) => [
        name,
        String(sold),
        String(refunded),
        formatMoney(totalAmount),
      ]),
    );
  }

  writeHeading('Payments and refunds');
  write(
    'Incoming is an order payment. Outgoing is a refund, and is not shown as a negative amount.',
    { color: MUTED_COLOR },
  );
  doc.y += 6;

  const formatTax = (amount: Prisma.Decimal | null) =>
    amount ? formatMoney(amount) : '-';

  drawTable(
    transactionColumns,
    transactions.map((transaction) => [
      formatDate(transaction.date),
      transaction.direction,
      `#${transaction.orderNumber}\n${transaction.status}`,
      transaction.invoiceNumber || '-',
      transaction.customer,
      formatTax(transaction.taxableValue),
      formatTax(transaction.cgstAmount),
      formatTax(transaction.sgstAmount),
      formatMoney(transaction.totalAmount),
    ]),
    7.5,
  );

  return finish();
};
