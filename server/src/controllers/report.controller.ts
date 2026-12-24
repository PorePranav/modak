import { Request, Response, NextFunction } from 'express';

import { DASHBOARD_DAYS_AHEAD } from '../config/store.config';
import catchAsync from '../utils/catchAsync';
import { toCsv } from '../utils/csvUtils';
import { getGstLines, sumGst } from '../utils/gstUtils';
import { createSalesReportPdf } from '../utils/salesReportPdf';
import { getReportBreakdown } from '../utils/salesReportUtils';
import {
  getTodayInIndia,
  parseQuery,
  toDateOnly,
} from '../utils/utilFunctions';
import {
  FulfilmentType,
  OrderStatus,
  PaymentStatus,
  ProductUnit,
} from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import { openOrderWhere } from './order.controller';
import { prepListQuerySchema } from '../validators/order.validations';
import { salesReportQuerySchema } from '../validators/report.validations';

const soldOrderWhere = {
  paymentStatus: true,
  status: { not: OrderStatus.REFUNDED },
} satisfies Prisma.OrderWhereInput;

const getSales = async (fromDate: string) => {
  const { _sum, _count } = await prisma.order.aggregate({
    where: {
      ...soldOrderWhere,
      createdAt: { gte: new Date(`${fromDate}T00:00:00+05:30`) },
    },
    _sum: { totalAmount: true },
    _count: true,
  });

  return { amount: _sum.totalAmount ?? 0, orders: _count };
};

const getUpcomingDays = async (today: Date) => {
  const lastDay = new Date(today);
  lastDay.setUTCDate(lastDay.getUTCDate() + DASHBOARD_DAYS_AHEAD);

  const orders = await prisma.order.findMany({
    where: { ...soldOrderWhere, requestedDate: { gte: today, lte: lastDay } },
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
    ] = await Promise.all([
      getSales(todayInIndia),
      getSales(`${todayInIndia.slice(0, 7)}-01`),
      getUpcomingDays(today),
      prisma.orderItem.aggregate({
        where: {
          order: { paymentStatus: true, status: OrderStatus.CONFIRMED },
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
          paymentStatus: false,
          status: { not: OrderStatus.REFUNDED },
          payments: { some: { status: PaymentStatus.SUCCESS } },
        },
        select: { id: true, contactName: true, totalAmount: true },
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
      },
    });
  },
);

export const getPrepList = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { date } = parseQuery(prepListQuerySchema, req.query);

    const orders = await prisma.order.findMany({
      where: { ...soldOrderWhere, requestedDate: new Date(date) },
      select: {
        id: true,
        status: true,
        fulfilmentType: true,
        contactName: true,
        contactPhone: true,
        deliveryAddress: { select: { area: true } },
        orderItems: {
          select: {
            id: true,
            productOptionId: true,
            productName: true,
            optionLabel: true,
            quantity: true,
            productOption: { select: { unit: true, amount: true } },
          },
        },
      },
      orderBy: [{ fulfilmentType: 'asc' }, { createdAt: 'asc' }],
    });

    const items = new Map<
      string,
      {
        productOptionId: string;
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
        date,
        items: [...items.values()].sort(
          (a, b) =>
            a.productName.localeCompare(b.productName) || a.amount - b.amount,
        ),
        orders,
      },
    });
  },
);

const getReportWhere = (from: string, to: string) => {
  const lastMoment = new Date(`${to}T00:00:00+05:30`);
  lastMoment.setUTCDate(lastMoment.getUTCDate() + 1);

  const range = { gte: new Date(`${from}T00:00:00+05:30`), lt: lastMoment };

  return {
    sales: {
      paymentStatus: true,
      OR: [{ confirmedAt: range }, { confirmedAt: null, createdAt: range }],
    },
    refunds: {
      paymentStatus: true,
      status: OrderStatus.REFUNDED,
      OR: [{ refundedAt: range }, { refundedAt: null, updatedAt: range }],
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
    },
    _count: true,
  });

  return {
    orders: _count,
    totalAmount: _sum.totalAmount?.toNumber() ?? 0,
    taxableValue: _sum.taxableValue?.toNumber() ?? 0,
    cgstAmount: _sum.cgstAmount?.toNumber() ?? 0,
    sgstAmount: _sum.sgstAmount?.toNumber() ?? 0,
  };
};

const reportOrderInclude = {
  orderItems: true,
  invoice: true,
  payments: { where: { status: PaymentStatus.SUCCESS } },
} satisfies Prisma.OrderInclude;

type ReportOrder = Prisma.OrderGetPayload<{
  include: typeof reportOrderInclude;
}>;

const getReportOrders = async <Include extends Prisma.OrderInclude>(
  from: string,
  to: string,
  include: Include,
  extraWhere: Prisma.OrderWhereInput = { taxableValue: { not: null } },
) => {
  const where = getReportWhere(from, to);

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
    'confirmedAt' | 'createdAt' | 'refundedAt' | 'updatedAt'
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
      date: order.refundedAt ?? order.updatedAt,
    })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());

const getReport = async (from: string, to: string) => {
  const where = getReportWhere(from, to);
  const withGst = { taxableValue: { not: null } };
  const withoutGst = { taxableValue: null };

  const [sales, refunds, salesWithoutGst, refundsWithoutGst, orders] =
    await Promise.all([
      sumOrders({ ...where.sales, ...withGst }),
      sumOrders({ ...where.refunds, ...withGst }),
      sumOrders({ ...where.sales, ...withoutGst }),
      sumOrders({ ...where.refunds, ...withoutGst }),
      getReportOrders(from, to, { orderItems: true }),
    ]);

  return {
    from,
    to,
    sales,
    refunds,
    withoutGst: {
      sales: salesWithoutGst.orders,
      refunds: refundsWithoutGst.orders,
    },
    ...getReportBreakdown(toReportEntries(orders)),
  };
};

export const getSalesReport = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { from, to } = parseQuery(salesReportQuerySchema, req.query);

    res.status(200).json({
      status: 'success',
      data: await getReport(from, to),
    });
  },
);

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
  'Order type',
  'Items',
  'HSN',
  'GST rate (%)',
  'Taxable value',
  'CGST',
  'SGST',
  'Total',
  'Razorpay payment ID',
  'Note',
];

const directionLabels = { Sale: 'Incoming', Refund: 'Outgoing' } as const;

const statusLabels: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  READY_FOR_PICKUP: 'Ready for pickup',
  PICKED_UP: 'Picked up',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

const getCsvRows = (
  order: ReportOrder,
  type: 'Sale' | 'Refund',
  date: Date,
) => {
  const allLines = getGstLines(order);
  const linesByRate = new Map<number, typeof allLines>();

  const getRow = (lines: typeof allLines, taxCells: (string | number)[]) => [
    type,
    directionLabels[type],
    getTodayInIndia(date),
    statusLabels[order.status],
    order.status === OrderStatus.REFUNDED
      ? getTodayInIndia(order.refundedAt ?? order.updatedAt)
      : '',
    order.invoice?.number ?? '',
    order.invoice ? getTodayInIndia(order.invoice.issuedAt) : '',
    order.id.slice(-8).toUpperCase(),
    order.contactName,
    order.fulfilmentType === FulfilmentType.PICKUP ? 'Pickup' : 'Delivery',
    lines
      .map(({ quantity, description }) => `${quantity} x ${description}`)
      .join('; '),
    ...taxCells,
    order.payments.map(({ razorpayPaymentId }) => razorpayPaymentId).join(' '),
    order.taxableValue ? '' : 'No GST breakup saved',
  ];

  if (!order.taxableValue)
    return [
      getRow(allLines, ['', '', '', '', '', order.totalAmount.toNumber()]),
    ];

  for (const line of allLines) {
    const gstRate = line.gstRate.toNumber();
    linesByRate.set(gstRate, [...(linesByRate.get(gstRate) ?? []), line]);
  }

  return [...linesByRate].map(([gstRate, lines]) => {
    const { taxableValue, cgstAmount, sgstAmount } = sumGst(
      lines.map((line) => ({
        taxableValue: line.taxableValue,
        gstAmount: line.halfGst.mul(2),
      })),
    );
    const total = taxableValue.add(cgstAmount).add(sgstAmount);

    return getRow(lines, [
      [...new Set(lines.map(({ hsnCode }) => hsnCode))].join(' '),
      gstRate,
      taxableValue.toNumber(),
      cgstAmount.toNumber(),
      sgstAmount.toNumber(),
      total.toNumber(),
    ]);
  });
};

export const getSalesReportCsv = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { from, to } = parseQuery(salesReportQuerySchema, req.query);
    const entries = toReportEntries(
      await getReportOrders(from, to, reportOrderInclude, {}),
    );

    res
      .attachment(`sales-${from}-to-${to}.csv`)
      .set('Cache-Control', 'private, no-store')
      .send(
        toCsv([
          csvHeader,
          ...entries.flatMap(({ order, type, date }) =>
            getCsvRows(order, type, date),
          ),
        ]),
      );
  },
);

export const getSalesReportPdf = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { from, to } = parseQuery(salesReportQuerySchema, req.query);
    const [report, orders] = await Promise.all([
      getReport(from, to),
      getReportOrders(from, to, { invoice: { select: { number: true } } }, {}),
    ]);

    const pdf = await createSalesReportPdf({
      report,
      transactions: toReportEntries(orders).map(({ order, type, date }) => ({
        date,
        direction: directionLabels[type],
        orderNumber: order.id.slice(-8).toUpperCase(),
        status: statusLabels[order.status],
        invoiceNumber: order.invoice?.number ?? '',
        customer: order.contactName,
        taxableValue: order.taxableValue,
        cgstAmount: order.cgstAmount,
        sgstAmount: order.sgstAmount,
        totalAmount: order.totalAmount,
      })),
    });

    res
      .attachment(`sales-${from}-to-${to}.pdf`)
      .set('Cache-Control', 'private, no-store')
      .send(pdf);
  },
);
