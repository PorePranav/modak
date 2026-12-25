import { Request, Response, NextFunction } from 'express';

import { DUE_AGE_LIMITS_IN_DAYS } from '../config/store.config';
import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { activeOrderWhere, dueOrderWhere } from '../utils/orderUtils';
import { isUniqueConstraintError } from '../utils/prismaErrors';
import { getTodayInIndia, parseQuery } from '../utils/utilFunctions';
import { CustomerType } from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import type { Customer } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import {
  listCustomersQuerySchema,
  type CreateCustomerInput,
  type UpdateCustomerInput,
} from '../validators/customer.validations';

const DAY_MS = 24 * 60 * 60 * 1000;

const getSearchFilter = (search: string): Prisma.CustomerWhereInput => {
  const digits = search.replace(/\D/g, '').slice(-10);

  return {
    OR: [
      { name: { contains: search, mode: 'insensitive' } },
      { area: { contains: search, mode: 'insensitive' } },
      ...(/^\+?[\d\s-]+$/.test(search) && digits
        ? [{ phone: { contains: digits } }]
        : []),
    ],
  };
};

type Due = { amountDue: Prisma.Decimal; oldestDueDate: Date };

const getDueAges = (dues: Due[]) => {
  const zero = new Prisma.Decimal(0);
  const today = Date.parse(getTodayInIndia());
  const starts = [0, ...DUE_AGE_LIMITS_IN_DAYS.map((limit) => limit + 1)];

  return starts.map((fromDays, index) => {
    const toDays = DUE_AGE_LIMITS_IN_DAYS[index] ?? null;

    return {
      fromDays,
      toDays,
      amount: dues.reduce((total, { amountDue, oldestDueDate }) => {
        const age = Math.max(0, (today - oldestDueDate.getTime()) / DAY_MS);

        return age >= fromDays && (toDays === null || age <= toDays)
          ? total.add(amountDue)
          : total;
      }, zero),
    };
  });
};

const getDues = async (type?: CustomerType) => {
  const orders = await prisma.order.findMany({
    where: dueOrderWhere,
    select: {
      contactPhone: true,
      totalAmount: true,
      amountPaid: true,
      requestedDate: true,
    },
    orderBy: { requestedDate: 'asc' },
  });
  const customersOfType =
    type &&
    (await prisma.customer.findMany({
      where: {
        type,
        phone: { in: orders.map(({ contactPhone }) => contactPhone) },
      },
      select: { phone: true },
    }));
  const phones =
    customersOfType && new Set(customersOfType.map(({ phone }) => phone));
  const orderDues: Due[] = [];
  const customers = new Map<string, Due>();

  for (const order of orders) {
    const { contactPhone, requestedDate } = order;

    if (phones && !phones.has(contactPhone)) continue;

    const amountDue = order.totalAmount.sub(order.amountPaid);
    const due = customers.get(contactPhone);

    orderDues.push({ amountDue, oldestDueDate: requestedDate });
    customers.set(contactPhone, {
      amountDue: due ? due.amountDue.add(amountDue) : amountDue,
      oldestDueDate: due?.oldestDueDate ?? requestedDate,
    });
  }

  return { customers, ages: getDueAges(orderDues) };
};

const addOrderTotals = async (
  customers: Customer[],
  dues: Map<string, Due>,
) => {
  const totals = await prisma.order.groupBy({
    by: ['contactPhone'],
    where: {
      ...activeOrderWhere,
      contactPhone: { in: customers.map(({ phone }) => phone) },
    },
    _count: true,
    _sum: { totalAmount: true },
    _max: { createdAt: true },
  });

  return customers.map((customer) => {
    const total = totals.find(
      ({ contactPhone }) => contactPhone === customer.phone,
    );
    const due = dues.get(customer.phone);

    return {
      ...customer,
      orderCount: total?._count ?? 0,
      totalSpent: total?._sum.totalAmount ?? 0,
      lastOrderAt: total?._max.createdAt ?? null,
      amountDue: due?.amountDue ?? 0,
      oldestDueDate: due?.oldestDueDate ?? null,
    };
  });
};

export const getCustomers = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { page, limit, search, show, type } = parseQuery(
      listCustomersQuerySchema,
      req.query,
    );
    const { customers: dues, ages } = await getDues(type);
    const duePhones = [...dues.keys()];
    const isDueOnly = show === 'DUE';
    const skip = (page - 1) * limit;

    const where: Prisma.CustomerWhereInput = {
      ...(search && getSearchFilter(search)),
      ...(type && { type }),
      ...(isDueOnly && { phone: { in: duePhones } }),
    };

    const [customers, total] = await prisma.$transaction([
      prisma.customer.findMany({
        where,
        ...(!isDueOnly && {
          orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
          skip,
          take: limit,
        }),
      }),
      prisma.customer.count({ where }),
    ]);

    const customerPage = isDueOnly
      ? customers
          .sort(
            (a, b) => duePhones.indexOf(a.phone) - duePhones.indexOf(b.phone),
          )
          .slice(skip, skip + limit)
      : customers;

    res.status(200).json({
      status: 'success',
      length: customerPage.length,
      total,
      page,
      limit,
      dues: {
        customers: dues.size,
        amount: [...dues.values()].reduce(
          (sum, { amountDue }) => sum.add(amountDue),
          new Prisma.Decimal(0),
        ),
        ages,
      },
      data: await addOrderTotals(customerPage, dues),
    });
  },
);

const sendCustomer = async (
  res: Response,
  customer: Customer,
  statusCode = 200,
) => {
  const { customers: dues } = await getDues();
  const [data] = await addOrderTotals([customer], dues);

  res.status(statusCode).json({ status: 'success', data });
};

const checkWholesaleAddress = ({
  type,
  address,
  area,
}: Partial<Pick<Customer, 'type' | 'address' | 'area'>>) => {
  if (type === CustomerType.WHOLESALE && !(address && area))
    throw new AppError(
      'Wholesale customers need an address and an area or city, for the GST invoice',
      400,
    );
};

export const createCustomer = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const input = req.body as CreateCustomerInput;
    checkWholesaleAddress(input);

    try {
      const customer = await prisma.customer.create({
        data: input,
      });

      await sendCustomer(res, customer, 201);
    } catch (err) {
      if (!isUniqueConstraintError(err)) throw err;

      throw new AppError(
        'A customer with this mobile number is already in the list. Search for the number and edit that customer',
        409,
      );
    }
  },
);

export const getCustomerById = catchAsync(
  async (
    req: Request<{ customerId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { customerId } = req.params;
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer)
      return next(
        new AppError(`Customer with id ${customerId} not found`, 404),
      );

    await sendCustomer(res, customer);
  },
);

export const updateCustomer = catchAsync(
  async (
    req: Request<{ customerId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { customerId } = req.params;
    const input = req.body as UpdateCustomerInput;
    const where = { id: customerId };
    const oldCustomer = await prisma.customer.findUnique({ where });

    if (!oldCustomer)
      return next(
        new AppError(`Customer with id ${customerId} not found`, 404),
      );

    checkWholesaleAddress({ ...oldCustomer, ...input });

    await sendCustomer(
      res,
      await prisma.customer.update({
        where,
        data: input,
      }),
    );
  },
);
