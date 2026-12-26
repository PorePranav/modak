import { Request, Response, NextFunction } from 'express';

import { DUE_AGE_LIMITS_IN_DAYS } from '../config/store.config';
import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { activeOrderWhere, dueOrderWhere } from '../utils/orderUtils';
import { isUniqueConstraintError } from '../utils/prismaErrors';
import { getTodayInIndia, parseQuery } from '../utils/utilFunctions';
import { CustomerType, OrderSource, UserRole } from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import type { Customer } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import {
  customerMatchesQuerySchema,
  listCustomersQuerySchema,
  type CreateCustomerInput,
  type UpdateCustomerInput,
} from '../validators/customer.validations';

const MAX_MATCHES = 5;
const MAX_ACCOUNT_ORDERS = 20;
const DAY_MS = 24 * 60 * 60 * 1000;

const getPhoneDigits = (search: string) =>
  /^\+?[\d\s-]+$/.test(search) ? search.replace(/\D/g, '').slice(-10) : '';

const getSearchFilter = (search: string): Prisma.CustomerWhereInput => {
  const digits = getPhoneDigits(search);

  return {
    OR: [
      { name: { contains: search, mode: 'insensitive' } },
      { area: { contains: search, mode: 'insensitive' } },
      ...(digits ? [{ phone: { contains: digits } }] : []),
    ],
  };
};

const isSameName = (accountName: string | null | undefined, name: string) =>
  accountName?.trim().toLowerCase() === name.trim().toLowerCase();

const accountWithContacts = {
  id: true,
  name: true,
  email: true,
  orders: {
    where: activeOrderWhere,
    select: { source: true, contactName: true, contactPhone: true },
    orderBy: { createdAt: 'desc' },
    take: MAX_ACCOUNT_ORDERS,
  },
  addresses: {
    select: { fullName: true, phoneNumber: true },
    orderBy: { id: 'desc' },
  },
} satisfies Prisma.UserSelect;

type AccountWithContacts = Prisma.UserGetPayload<{
  select: typeof accountWithContacts;
}>;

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

const getAccountPhone = ({ name, orders, addresses }: AccountWithContacts) => {
  const order = orders.find(
    ({ source, contactName }) =>
      source !== OrderSource.WEBSITE || isSameName(name, contactName),
  );
  const address = addresses.find(({ fullName }) => isSameName(name, fullName));

  return order?.contactPhone ?? address?.phoneNumber ?? null;
};

const getAccounts = async (customers: Customer[]) => {
  const orders = await prisma.order.findMany({
    where: {
      ...activeOrderWhere,
      contactPhone: { in: customers.map(({ phone }) => phone) },
      user: { role: UserRole.CUSTOMER },
    },
    distinct: ['contactPhone', 'contactName', 'userId', 'source'],
    select: {
      contactPhone: true,
      contactName: true,
      source: true,
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return new Map(
    customers.map(({ phone }) => {
      const customerOrders = orders.filter(
        ({ contactPhone }) => contactPhone === phone,
      );
      const order =
        customerOrders.find(({ source }) => source !== OrderSource.WEBSITE) ??
        customerOrders.find(({ user, contactName }) =>
          isSameName(user?.name, contactName),
        );

      return [phone, order?.user ?? null];
    }),
  );
};

const addOrderDetails = async (
  customers: Customer[],
  dues: Map<string, Due>,
) => {
  const [totals, accounts] = await Promise.all([
    prisma.order.groupBy({
      by: ['contactPhone'],
      where: {
        ...activeOrderWhere,
        contactPhone: { in: customers.map(({ phone }) => phone) },
      },
      _count: true,
      _sum: { totalAmount: true },
      _max: { createdAt: true },
    }),
    getAccounts(customers),
  ]);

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
      account: accounts.get(customer.phone) ?? null,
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
      data: await addOrderDetails(customerPage, dues),
    });
  },
);

const sendCustomer = async (
  res: Response,
  customer: Customer,
  statusCode = 200,
) => {
  const { customers: dues } = await getDues();
  const [data] = await addOrderDetails([customer], dues);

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

const findAccounts = async (search: string) => {
  const digits = getPhoneDigits(search);
  const matchesSearch = { contains: search, mode: 'insensitive' } as const;

  const accounts = await prisma.user.findMany({
    where: {
      role: UserRole.CUSTOMER,
      OR: [
        { name: matchesSearch },
        { email: matchesSearch },
        ...(digits
          ? [
              {
                orders: {
                  some: {
                    ...activeOrderWhere,
                    contactPhone: { contains: digits },
                  },
                },
              },
              { addresses: { some: { phoneNumber: { contains: digits } } } },
            ]
          : []),
      ],
    },
    select: accountWithContacts,
    orderBy: [{ name: 'asc' }, { email: 'asc' }],
    take: MAX_MATCHES,
  });

  return accounts
    .map((account) => ({
      account: { id: account.id, name: account.name, email: account.email },
      phone: getAccountPhone(account),
    }))
    .filter(
      ({ account, phone }) =>
        !digits || phone?.includes(digits) || account.email.includes(digits),
    );
};

export const getCustomerMatches = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { search, type } = parseQuery(customerMatchesQuerySchema, req.query);
    const [foundCustomers, accounts, { customers: dues }] = await Promise.all([
      prisma.customer.findMany({
        where: { ...getSearchFilter(search), type },
        orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
        take: MAX_MATCHES,
      }),
      findAccounts(search),
      getDues(),
    ]);
    const accountCustomers = await prisma.customer.findMany({
      where: {
        type,
        id: { notIn: foundCustomers.map(({ id }) => id) },
        phone: { in: accounts.flatMap(({ phone }) => phone ?? []) },
      },
    });
    const customers = await addOrderDetails(
      [...foundCustomers, ...accountCustomers],
      dues,
    );

    const customerMatches = customers.map((customer) => {
      const { name, phone } = customer;
      const account =
        customer.type === CustomerType.WHOLESALE
          ? null
          : (customer.account ??
            accounts.find((match) => match.phone === phone)?.account ??
            null);

      return { name, phone, customer, account };
    });
    const accountMatches = accounts
      .filter(
        ({ account: { id } }) =>
          !customerMatches.some(({ account }) => account?.id === id),
      )
      .map(({ account, phone }) => ({
        name: account.name,
        phone,
        customer: null,
        account,
      }));
    const matches = [...customerMatches, ...accountMatches];

    res.status(200).json({
      status: 'success',
      length: matches.length,
      data: matches,
    });
  },
);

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
