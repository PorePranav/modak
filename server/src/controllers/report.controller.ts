import { Request, Response, NextFunction } from 'express';

import { DASHBOARD_DAYS_AHEAD } from '../config/store.config';
import catchAsync from '../utils/catchAsync';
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
