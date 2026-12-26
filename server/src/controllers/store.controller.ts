import { Request, Response, NextFunction } from 'express';

import { DEFAULT_INVOICE_PREFIX } from '../config/store.config';
import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import {
  awaitingInvoiceWhere,
  getInvoiceDetails,
  getNextInvoiceNumbers,
  setNextInvoiceNumber,
} from '../utils/invoiceUtils';
import { activeOrderWhere } from '../utils/orderUtils';
import { formatDate } from '../utils/pdfUtils';
import {
  getPauseMessage,
  getStoreSettings,
  STORE_SETTINGS_ID,
} from '../utils/storeUtils';
import { getEarliestOrderDate, toDateOnly } from '../utils/utilFunctions';
import { CustomerType } from '../generated/prisma/enums';
import type { BlockedDate } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import type {
  BlockDateInput,
  UpdateStoreSettingsInput,
} from '../validators/store.validations';

const findUpcomingBlockedDates = (minLeadDays: number) =>
  prisma.blockedDate.findMany({
    where: { date: { gte: getEarliestOrderDate(minLeadDays) } },
    orderBy: { date: 'asc' },
  });

const formatBlockedDate = ({ date, reason }: BlockedDate) => ({
  date: toDateOnly(date),
  reason,
});

export const getStore = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const settings = await getStoreSettings();
    const blockedDates = await findUpcomingBlockedDates(settings.minLeadDays);

    res.status(200).json({
      status: 'success',
      data: {
        isPaused: settings.isPaused,
        pauseMessage: getPauseMessage(settings),
        minLeadDays: settings.minLeadDays,
        maxDeliveryDistanceKm: settings.maxDeliveryDistanceKm,
        freeDeliveryAbove: settings.freeDeliveryAbove,
        deliveryFeeTiers: settings.deliveryFeeTiers,
        deliveryFeePerKm: settings.deliveryFeePerKm,
        opensAt: settings.opensAt,
        closesAt: settings.closesAt,
        sameDayCutoff: settings.sameDayCutoff,
        sameDayPrepMinutes: settings.sameDayPrepMinutes,
        isClosedOnSundays: settings.isClosedOnSundays,
        legalName: settings.legalName,
        registeredAddress: settings.registeredAddress,
        fssaiNumber: settings.fssaiNumber,
        blockedDates: blockedDates.map(formatBlockedDate),
      },
    });
  },
);

export const getStoreAdmin = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const {
      id: _id,
      updatedAt: _updatedAt,
      ...settings
    } = await getStoreSettings();
    const blockedDates = await findUpcomingBlockedDates(settings.minLeadDays);

    const [orderCounts, ordersAwaitingInvoice, nextInvoiceNumbers] =
      await Promise.all([
        prisma.order.groupBy({
          by: ['requestedDate'],
          where: {
            requestedDate: { in: blockedDates.map(({ date }) => date) },
            ...activeOrderWhere,
          },
          _count: true,
        }),
        prisma.order.count({ where: awaitingInvoiceWhere }),
        getNextInvoiceNumbers(prisma),
      ]);

    res.status(200).json({
      status: 'success',
      data: {
        ...settings,
        canIssueInvoices: getInvoiceDetails(settings) !== null,
        ordersAwaitingInvoice,
        nextInvoiceNumbers,
        blockedDates: blockedDates.map((blockedDate) => ({
          ...formatBlockedDate(blockedDate),
          orderCount:
            orderCounts.find(
              ({ requestedDate }) =>
                requestedDate.getTime() === blockedDate.date.getTime(),
            )?._count ?? 0,
        })),
      },
    });
  },
);

export const updateStoreSettings = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { nextInvoiceNumbers = {}, ...input } =
      req.body as UpdateStoreSettingsInput;

    const {
      id: _id,
      updatedAt: _updatedAt,
      ...settings
    } = await prisma.$transaction(async (tx) => {
      const newSettings = await tx.storeSettings.upsert({
        where: { id: STORE_SETTINGS_ID },
        create: { ...input, id: STORE_SETTINGS_ID },
        update: input,
      });

      if (
        (newSettings.invoicePrefix || DEFAULT_INVOICE_PREFIX) ===
        newSettings.wholesalePrefix
      )
        throw new AppError(
          'Retail and wholesale invoices need different prefixes',
          400,
        );

      if (
        newSettings.sameDayCutoff &&
        newSettings.sameDayCutoff > newSettings.closesAt
      )
        throw new AppError(
          'The same-day cutoff cannot be after closing time',
          400,
        );

      for (const series of Object.values(CustomerType)) {
        const nextNumber = nextInvoiceNumbers[series];

        if (nextNumber) await setNextInvoiceNumber(tx, series, nextNumber);
      }

      return newSettings;
    });

    res.status(200).json({
      status: 'success',
      data: settings,
    });
  },
);

export const blockDate = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const input = req.body as BlockDateInput;
    const date = new Date(input.date);
    const reason = input.reason || null;
    const { minLeadDays } = await getStoreSettings();
    const earliestDate = getEarliestOrderDate(minLeadDays);

    if (date < earliestDate)
      return next(
        new AppError(
          `Orders before ${formatDate(earliestDate)} are already closed`,
          400,
        ),
      );

    const blockedDate = await prisma.blockedDate.upsert({
      where: { date },
      create: { date, reason },
      update: { reason },
    });

    res.status(201).json({
      status: 'success',
      data: formatBlockedDate(blockedDate),
    });
  },
);

export const unblockDate = catchAsync(
  async (req: Request<{ date: string }>, res: Response, next: NextFunction) => {
    await prisma.blockedDate.deleteMany({
      where: { date: new Date(req.params.date) },
    });

    res.status(200).json({
      status: 'success',
    });
  },
);
