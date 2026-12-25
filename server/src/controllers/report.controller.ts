import { Request, Response, NextFunction } from 'express';
import type z from 'zod';

import { DASHBOARD_DAYS_AHEAD } from '../config/store.config';
import catchAsync from '../utils/catchAsync';
import { toCsv } from '../utils/csvUtils';
import { getGstLines, getPartRefundLine, sumGst } from '../utils/gstUtils';
import {
  activeOrderWhere,
  customerTypeLabels,
  dueOrderWhere,
  getBalanceDue,
  getOrderNumber,
  isStaffOrder,
  openOrderWhere,
  partRefundWhere,
  paymentMethodLabels,
  sourceLabels,
  staffOrderWhere,
  statusLabels,
} from '../utils/orderUtils';
import { createSalesReportPdf } from '../utils/salesReportPdf';
import { getReportBreakdown } from '../utils/salesReportUtils';
import {
  getTodayInIndia,
  parseQuery,
  toDateOnly,
} from '../utils/utilFunctions';
import {
  FulfilmentType,
  OrderSource,
  OrderStatus,
  PaymentStatus,
  ProductUnit,
} from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import { prepListQuerySchema } from '../validators/order.validations';
import { salesReportQuerySchema } from '../validators/report.validations';

const getSales = async (fromDate: string) => {
  const from = new Date(`${fromDate}T00:00:00+05:30`);

  const where = { ...activeOrderWhere, createdAt: { gte: from } };

  const [{ _sum, _count }, partRefunds] = await Promise.all([
    prisma.order.aggregate({
      where,
      _sum: { totalAmount: true },
      _count: true,
    }),
    prisma.payment.aggregate({
      where: {
        ...partRefundWhere,
        order: { ...partRefundWhere.order, ...where },
      },
      _sum: { amount: true },
    }),
  ]);

  return {
    amount: (_sum.totalAmount ?? new Prisma.Decimal(0)).add(
      partRefunds._sum.amount ?? 0,
    ),
    orders: _count,
  };
};

const getUpcomingDays = async (today: Date) => {
  const lastDay = new Date(today);
  lastDay.setUTCDate(lastDay.getUTCDate() + DASHBOARD_DAYS_AHEAD);

  const orders = await prisma.order.findMany({
    where: { ...activeOrderWhere, requestedDate: { gte: today, lte: lastDay } },
    select: {
      requestedDate: true,
      fulfilmentType: true,
      orderItems: { select: { quantity: true } },
    },
    orderBy: { requestedDate: 'asc' },
  });

  const days = new Map<
    string,
    { date: string; pickup: number; delivery: number; boxes: number }
  >();

  for (const { requestedDate, fulfilmentType, orderItems } of orders) {
    const date = toDateOnly(requestedDate);
    const day = days.get(date) ?? { date, pickup: 0, delivery: 0, boxes: 0 };

    if (fulfilmentType === FulfilmentType.PICKUP) day.pickup += 1;
    else day.delivery += 1;

    day.boxes += orderItems.reduce((total, item) => total + item.quantity, 0);
    days.set(date, day);
  }

  return [...days.values()];
};

export const getDashboard = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const todayInIndia = getTodayInIndia();
    const today = new Date(todayInIndia);

    const [
      salesToday,
      salesThisMonth,
      upcomingDays,
      toMake,
      openOrders,
      dueToday,
      overdue,
      paymentIssues,
      moneyDue,
      moneyToReturn,
    ] = await Promise.all([
      getSales(todayInIndia),
      getSales(`${todayInIndia.slice(0, 7)}-01`),
      getUpcomingDays(today),
      prisma.orderItem.aggregate({
        where: {
          order: { status: OrderStatus.CONFIRMED },
        },
        _sum: { quantity: true },
      }),
      prisma.order.count({ where: openOrderWhere }),
      prisma.order.count({
        where: { ...openOrderWhere, requestedDate: today },
      }),
      prisma.order.count({
        where: { ...openOrderWhere, requestedDate: { lt: today } },
      }),
      prisma.order.findMany({
        where: {
          source: OrderSource.WEBSITE,
          paymentStatus: false,
          status: { not: OrderStatus.REFUNDED },
          payments: { some: { status: PaymentStatus.SUCCESS } },
        },
        select: { id: true, contactName: true, totalAmount: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.aggregate({
        where: dueOrderWhere,
        _sum: { totalAmount: true, amountPaid: true },
        _count: true,
      }),
      prisma.order.findMany({
        where: {
          ...staffOrderWhere,
          OR: [
            { status: OrderStatus.CANCELLED, amountPaid: { gt: 0 } },
            { amountPaid: { gt: prisma.order.fields.totalAmount } },
          ],
        },
        select: {
          id: true,
          contactName: true,
          source: true,
          status: true,
          totalAmount: true,
          amountPaid: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        today: todayInIndia,
        sales: { today: salesToday, thisMonth: salesThisMonth },
        upcomingDays,
        boxesToMake: toMake._sum.quantity ?? 0,
        openOrders: { total: openOrders, dueToday, overdue },
        paymentIssues,
        moneyDue: {
          amount: (moneyDue._sum.totalAmount ?? new Prisma.Decimal(0)).sub(
            moneyDue._sum.amountPaid ?? 0,
          ),
          orders: moneyDue._count,
        },
        moneyToReturn: moneyToReturn.map((order) => ({
          id: order.id,
          contactName: order.contactName,
          amount: getBalanceDue(order).neg(),
        })),
      },
    });
  },
);

export const getPrepList = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { from, to, show } = parseQuery(prepListQuerySchema, req.query);

    const orders = await prisma.order.findMany({
      where: {
        ...(show === 'TO_MAKE'
          ? { status: OrderStatus.CONFIRMED }
          : activeOrderWhere),
        requestedDate: { gte: new Date(from), lte: new Date(to) },
      },
      select: {
        id: true,
        status: true,
        fulfilmentType: true,
        requestedDate: true,
        contactName: true,
        contactPhone: true,
        notes: true,
        deliveryAddress: { select: { area: true } },
        orderItems: {
          select: {
            id: true,
            productOptionId: true,
            productName: true,
            optionLabel: true,
            quantity: true,
            productOption: {
              select: { unit: true, amount: true, productId: true },
            },
          },
        },
      },
      orderBy: [
        { requestedDate: 'asc' },
        { fulfilmentType: 'asc' },
        { createdAt: 'asc' },
      ],
    });

    const items = new Map<
      string,
      {
        productOptionId: string;
        productId: string;
        productName: string;
        optionLabel: string;
        unit: ProductUnit;
        amount: number;
        pickup: number;
        delivery: number;
        total: number;
      }
    >();

    for (const { fulfilmentType, orderItems } of orders) {
      for (const orderItem of orderItems) {
        const { productOptionId, quantity, productOption } = orderItem;
        const item = items.get(productOptionId) ?? {
          productOptionId,
          productName: orderItem.productName,
          optionLabel: orderItem.optionLabel,
          ...productOption,
          pickup: 0,
          delivery: 0,
          total: 0,
        };

        if (fulfilmentType === FulfilmentType.PICKUP) item.pickup += quantity;
        else item.delivery += quantity;

        item.total += quantity;
        items.set(productOptionId, item);
      }
    }

    res.status(200).json({
      status: 'success',
      data: {
        from,
        to,
        items: [...items.values()].sort(
          (a, b) =>
            a.productName.localeCompare(b.productName) || a.amount - b.amount,
        ),
        orders,
      },
    });
  },
);

type ReportQuery = z.infer<typeof salesReportQuerySchema>;

const getReportRange = ({ from, to }: ReportQuery) => {
  const lastMoment = new Date(`${to}T00:00:00+05:30`);
  lastMoment.setUTCDate(lastMoment.getUTCDate() + 1);

  return { gte: new Date(`${from}T00:00:00+05:30`), lt: lastMoment };
};

const getReportWhere = (query: ReportQuery) => {
  const { customerType } = query;
  const range = getReportRange(query);

  return {
    sales: {
      customerType,
      OR: [
        {
          source: OrderSource.WEBSITE,
          paymentStatus: true,
          OR: [{ confirmedAt: range }, { confirmedAt: null, createdAt: range }],
        },
        { ...staffOrderWhere, confirmedAt: range },
      ],
    },
    refunds: {
      customerType,
      OR: [
        {
          source: OrderSource.WEBSITE,
          paymentStatus: true,
          status: OrderStatus.REFUNDED,
          OR: [{ refundedAt: range }, { refundedAt: null, updatedAt: range }],
        },
        { ...staffOrderWhere, cancelledAt: range },
      ],
    },
  } satisfies Record<string, Prisma.OrderWhereInput>;
};

const sumOrders = async (where: Prisma.OrderWhereInput) => {
  const { _sum, _count } = await prisma.order.aggregate({
    where,
    _sum: {
      totalAmount: true,
      taxableValue: true,
      cgstAmount: true,
      sgstAmount: true,
      roundOff: true,
    },
    _count: true,
  });

  return {
    orders: _count,
    totalAmount: _sum.totalAmount?.toNumber() ?? 0,
    taxableValue: _sum.taxableValue?.toNumber() ?? 0,
    cgstAmount: _sum.cgstAmount?.toNumber() ?? 0,
    sgstAmount: _sum.sgstAmount?.toNumber() ?? 0,
    roundOff: _sum.roundOff?.toNumber() ?? 0,
  };
};

const reportOrderInclude = {
  orderItems: true,
  invoice: true,
  customer: { select: { gstin: true } },
  payments: { where: { status: PaymentStatus.SUCCESS } },
} satisfies Prisma.OrderInclude;

type ReportOrder = Prisma.OrderGetPayload<{
  include: typeof reportOrderInclude;
}>;

const getReportOrders = async <Include extends Prisma.OrderInclude>(
  query: ReportQuery,
  include: Include,
  extraWhere: Prisma.OrderWhereInput = { taxableValue: { not: null } },
) => {
  const where = getReportWhere(query);

  return prisma.$transaction([
    prisma.order.findMany({
      where: { ...where.sales, ...extraWhere },
      include,
    }),
    prisma.order.findMany({
      where: { ...where.refunds, ...extraWhere },
      include,
    }),
  ]);
};

const toReportEntries = <
  Order extends Pick<
    ReportOrder,
    | 'source'
    | 'cancelledAt'
    | 'confirmedAt'
    | 'createdAt'
    | 'refundedAt'
    | 'updatedAt'
  >,
>([sales, refunds]: Order[][]) =>
  [
    ...sales.map((order) => ({
      order,
      type: 'Sale' as const,
      date: order.confirmedAt ?? order.createdAt,
    })),
    ...refunds.map((order) => ({
      order,
      type: 'Refund' as const,
      date:
        (isStaffOrder(order) ? order.cancelledAt : order.refundedAt) ??
        order.updatedAt,
    })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());

const getPartRefunds = async (query: ReportQuery) => {
  const refunds = await prisma.payment.findMany({
    where: {
      ...partRefundWhere,
      paymentTime: getReportRange(query),
      order: { ...partRefundWhere.order, customerType: query.customerType },
    },
    include: { order: { include: reportOrderInclude } },
    orderBy: { paymentTime: 'asc' },
  });

  return refunds.map(({ order, amount, paymentTime, reference }) => ({
    order,
    reference,
    date: paymentTime,
    line: getPartRefundLine(order, amount),
  }));
};

type PartRefund = Awaited<ReturnType<typeof getPartRefunds>>[number];

const addPartRefunds = (
  refunds: Awaited<ReturnType<typeof sumOrders>>,
  partRefunds: PartRefund[],
) => {
  const sum = (getAmount: (line: PartRefund['line']) => Prisma.Decimal) =>
    partRefunds.reduce(
      (total, { line }) => total.add(getAmount(line)),
      new Prisma.Decimal(0),
    );
  const add = (amount: number, extra: Prisma.Decimal) =>
    extra.add(amount).toNumber();
  const halfGst = sum((line) => line.halfGst);

  return {
    ...refunds,
    orders: refunds.orders + partRefunds.length,
    totalAmount: add(
      refunds.totalAmount,
      sum((line) => line.total),
    ),
    taxableValue: add(
      refunds.taxableValue,
      sum((line) => line.taxableValue),
    ),
    cgstAmount: add(refunds.cgstAmount, halfGst),
    sgstAmount: add(refunds.sgstAmount, halfGst),
  };
};

const getReport = async (query: ReportQuery, partRefunds: PartRefund[]) => {
  const where = getReportWhere(query);
  const withGst = { taxableValue: { not: null } };
  const withoutGst = { taxableValue: null };

  const [sales, refunds, salesWithoutGst, refundsWithoutGst, orders] =
    await Promise.all([
      sumOrders({ ...where.sales, ...withGst }),
      sumOrders({ ...where.refunds, ...withGst }),
      sumOrders({ ...where.sales, ...withoutGst }),
      sumOrders({ ...where.refunds, ...withoutGst }),
      getReportOrders(query, { orderItems: true }),
    ]);

  const taxedPartRefunds = partRefunds.filter(
    ({ order }) => order.taxableValue,
  );

  return {
    ...query,
    sales,
    refunds: addPartRefunds(refunds, taxedPartRefunds),
    partRefunds: taxedPartRefunds.length,
    withoutGst: {
      sales: salesWithoutGst.orders,
      refunds:
        refundsWithoutGst.orders + partRefunds.length - taxedPartRefunds.length,
    },
    ...getReportBreakdown(toReportEntries(orders), taxedPartRefunds),
  };
};

export const getSalesReport = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const query = parseQuery(salesReportQuerySchema, req.query);

    res.status(200).json({
      status: 'success',
      data: await getReport(query, await getPartRefunds(query)),
    });
  },
);

const getReportFileName = (
  { from, to, customerType }: ReportQuery,
  extension: 'csv' | 'pdf',
) =>
  `${customerType ? `${customerType.toLowerCase()}-` : ''}sales-${from}-to-${to}.${extension}`;

const csvHeader = [
  'Type',
  'Payment direction',
  'Date',
  'Order status',
  'Refund date',
  'Invoice number',
  'Invoice date',
  'Order number',
  'Customer',
  'Customer type',
  'Customer GSTIN',
  'Order type',
  'Order from',
  'Items',
  'HSN',
  'GST rate (%)',
  'Taxable value',
  'CGST',
  'SGST',
  'Round off',
  'Total',
  'Payment status',
  'Balance due',
  'Payment method',
  'Payment reference',
  'Note',
];

const directionLabels = { Sale: 'Incoming', Refund: 'Outgoing' } as const;

const getPaymentLabel = (order: ReportOrder) => {
  if (!isStaffOrder(order)) return 'Paid';
  if (order.amountPaid.lte(0)) return 'Unpaid';

  return order.paymentStatus ? 'Paid' : 'Part paid';
};

const getDirection = (order: ReportOrder, type: 'Sale' | 'Refund') =>
  isStaffOrder(order) && (type === 'Refund' || order.amountPaid.lte(0))
    ? ''
    : directionLabels[type];

const getTypeLabel = (order: ReportOrder, type: 'Sale' | 'Refund') =>
  isStaffOrder(order) && type === 'Refund' ? 'Cancelled sale' : type;

const formatCsvDate = (date: Date) =>
  getTodayInIndia(date).split('-').reverse().join('/');

const getPayments = (order: ReportOrder) =>
  isStaffOrder(order)
    ? order.payments
    : order.payments.filter(({ amount }) => amount.isPositive());

const getPartRefundCsvRow = ({ order, line, date, reference }: PartRefund) => {
  const gstLines = order.taxableValue ? getGstLines(order) : [];
  const { taxableValue, halfGst, total } = line;

  return [
    'Refund',
    directionLabels.Refund,
    formatCsvDate(date),
    statusLabels[order.status],
    formatCsvDate(date),
    order.invoice?.number ?? '',
    order.invoice ? formatCsvDate(order.invoice.issuedAt) : '',
    getOrderNumber(order.id),
    order.contactName,
    customerTypeLabels[order.customerType],
    order.invoice?.buyerGstin ?? order.customer?.gstin ?? '',
    order.fulfilmentType === FulfilmentType.PICKUP ? 'Pickup' : 'Delivery',
    sourceLabels[order.source],
    line.description,
    [...new Set(gstLines.map(({ hsnCode }) => hsnCode))].join(' '),
    [...new Set(gstLines.map(({ gstRate }) => gstRate.toNumber()))].join(' '),
    ...(order.taxableValue
      ? [taxableValue.toNumber(), halfGst.toNumber(), halfGst.toNumber(), 0]
      : ['', '', '', '']),
    total.toNumber(),
    getPaymentLabel(order),
    0,
    paymentMethodLabels.RAZORPAY,
    reference ?? '',
    order.taxableValue ? '' : 'No GST breakup saved',
  ];
};

const getCsvRows = (
  order: ReportOrder,
  type: 'Sale' | 'Refund',
  date: Date,
) => {
  const allLines = getGstLines(order);
  const linesByRate = new Map<number, typeof allLines>();

  const getRow = (
    lines: typeof allLines,
    taxCells: (string | number)[],
    isFirstRow = true,
  ) => [
    getTypeLabel(order, type),
    getDirection(order, type),
    formatCsvDate(date),
    statusLabels[order.status],
    order.status === OrderStatus.REFUNDED
      ? formatCsvDate(order.refundedAt ?? order.updatedAt)
      : '',
    order.invoice?.number ?? '',
    order.invoice ? formatCsvDate(order.invoice.issuedAt) : '',
    getOrderNumber(order.id),
    order.contactName,
    customerTypeLabels[order.customerType],
    order.invoice?.buyerGstin ?? order.customer?.gstin ?? '',
    order.fulfilmentType === FulfilmentType.PICKUP ? 'Pickup' : 'Delivery',
    sourceLabels[order.source],
    lines
      .map(({ quantity, description }) => `${quantity} x ${description}`)
      .join('; '),
    ...taxCells,
    getPaymentLabel(order),
    isFirstRow ? getBalanceDue(order).toNumber() : 0,
    [
      ...new Set(
        getPayments(order).map(({ method }) => paymentMethodLabels[method]),
      ),
    ].join(', '),
    getPayments(order)
      .map(({ razorpayPaymentId, reference }) => razorpayPaymentId ?? reference)
      .filter(Boolean)
      .join(' '),
    order.taxableValue ? '' : 'No GST breakup saved',
  ];

  if (!order.taxableValue)
    return [
      getRow(allLines, ['', '', '', '', '', '', order.totalAmount.toNumber()]),
    ];

  for (const line of allLines) {
    const gstRate = line.gstRate.toNumber();
    linesByRate.set(gstRate, [...(linesByRate.get(gstRate) ?? []), line]);
  }

  return [...linesByRate].map(([gstRate, lines], index) => {
    const { taxableValue, cgstAmount, sgstAmount } = sumGst(
      lines.map((line) => ({
        taxableValue: line.taxableValue,
        gstAmount: line.halfGst.mul(2),
      })),
    );
    const roundOff = index === 0 ? order.roundOff : new Prisma.Decimal(0);
    const total = taxableValue.add(cgstAmount).add(sgstAmount).add(roundOff);

    return getRow(
      lines,
      [
        [...new Set(lines.map(({ hsnCode }) => hsnCode))].join(' '),
        gstRate,
        taxableValue.toNumber(),
        cgstAmount.toNumber(),
        sgstAmount.toNumber(),
        roundOff.toNumber(),
        total.toNumber(),
      ],
      index === 0,
    );
  });
};

export const getSalesReportCsv = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const query = parseQuery(salesReportQuerySchema, req.query);
    const [orders, partRefunds] = await Promise.all([
      getReportOrders(query, reportOrderInclude, {}),
      getPartRefunds(query),
    ]);
    const rows = [
      ...toReportEntries(orders).map(({ order, type, date }) => ({
        date,
        cells: getCsvRows(order, type, date),
      })),
      ...partRefunds.map((refund) => ({
        date: refund.date,
        cells: [getPartRefundCsvRow(refund)],
      })),
    ].sort((a, b) => a.date.getTime() - b.date.getTime());

    res
      .attachment(getReportFileName(query, 'csv'))
      .set('Cache-Control', 'private, no-store')
      .send(toCsv([csvHeader, ...rows.flatMap(({ cells }) => cells)]));
  },
);

export const getSalesReportPdf = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const query = parseQuery(salesReportQuerySchema, req.query);
    const partRefunds = await getPartRefunds(query);
    const [report, orders] = await Promise.all([
      getReport(query, partRefunds),
      getReportOrders(query, reportOrderInclude, {}),
    ]);

    const pdf = await createSalesReportPdf({
      report,
      transactions: [
        ...toReportEntries(orders).map(({ order, type, date }) => ({
          order,
          date,
          direction:
            getDirection(order, type) ||
            (type === 'Refund' ? 'Cancelled' : 'Unpaid'),
          taxableValue: order.taxableValue,
          cgstAmount: order.cgstAmount,
          sgstAmount: order.sgstAmount,
          totalAmount: order.totalAmount,
        })),
        ...partRefunds.map(({ order, date, line }) => ({
          order,
          date,
          direction: directionLabels.Refund,
          taxableValue: order.taxableValue && line.taxableValue,
          cgstAmount: order.taxableValue && line.halfGst,
          sgstAmount: order.taxableValue && line.halfGst,
          totalAmount: line.total,
        })),
      ]
        .sort((a, b) => a.date.getTime() - b.date.getTime())
        .map(({ order, ...transaction }) => ({
          ...transaction,
          orderNumber: getOrderNumber(order.id),
          status: statusLabels[order.status],
          invoiceNumber: order.invoice?.number ?? '',
          customer: order.contactName,
        })),
    });

    res
      .attachment(getReportFileName(query, 'pdf'))
      .set('Cache-Control', 'private, no-store')
      .send(pdf);
  },
);
