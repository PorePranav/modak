import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { getStoreStatus, STORE_SETTINGS_ID } from '../utils/storeUtils';
import { getEarliestOrderDate, toDateOnly } from '../utils/utilFunctions';
import { OrderStatus } from '../generated/prisma/enums';
import type { BlockedDate } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import type {
  BlockDateInput,
  UpdateStoreSettingsInput,
} from '../validators/store.validations';

const findUpcomingBlockedDates = () =>
  prisma.blockedDate.findMany({
    where: { date: { gte: getEarliestOrderDate() } },
    orderBy: { date: 'asc' },
  });

const formatBlockedDate = ({ date, reason }: BlockedDate) => ({
  date: toDateOnly(date),
  reason,
});

export const getStore = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const [storeStatus, blockedDates] = await Promise.all([
      getStoreStatus(),
      findUpcomingBlockedDates(),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        ...storeStatus,
        blockedDates: blockedDates.map(formatBlockedDate),
      },
    });
  },
);

export const getStoreAdmin = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const [settings, blockedDates] = await Promise.all([
      prisma.storeSettings.findUnique({ where: { id: STORE_SETTINGS_ID } }),
      findUpcomingBlockedDates(),
    ]);

    const orderCounts = await prisma.order.groupBy({
      by: ['requestedDate'],
      where: {
        requestedDate: { in: blockedDates.map(({ date }) => date) },
        paymentStatus: true,
        status: { not: OrderStatus.REFUNDED },
      },
      _count: true,
    });

    res.status(200).json({
      status: 'success',
      data: {
        isPaused: settings?.isPaused ?? false,
        pauseMessage: settings?.pauseMessage ?? '',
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
    const input = req.body as UpdateStoreSettingsInput;

    const { isPaused, pauseMessage } = await prisma.storeSettings.upsert({
      where: { id: STORE_SETTINGS_ID },
      create: { ...input, id: STORE_SETTINGS_ID },
      update: input,
    });

    res.status(200).json({
      status: 'success',
      data: { isPaused, pauseMessage },
    });
  },
);

export const blockDate = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const input = req.body as BlockDateInput;
    const date = new Date(input.date);
    const reason = input.reason || null;
    const earliestDate = getEarliestOrderDate();

    if (date < earliestDate)
      return next(
        new AppError(
          `Orders before ${toDateOnly(earliestDate)} are already closed`,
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
