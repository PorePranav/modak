import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import {
  activeOrderWhere,
  adminOrderInclude,
  formatAdminOrder,
} from '../utils/orderUtils';
import { createPackingSlipsPdf, createStickersPdf } from '../utils/packingPdf';
import { getStoreSettings } from '../utils/storeUtils';
import { parseQuery } from '../utils/utilFunctions';
import { FulfilmentType, type Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import {
  dispatchPdfQuerySchema,
  dispatchQuerySchema,
} from '../validators/order.validations';

export const getDispatchList = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { date } = parseQuery(dispatchQuerySchema, req.query);

    const orders = await prisma.order.findMany({
      where: { ...activeOrderWhere, requestedDate: new Date(date) },
      include: adminOrderInclude,
      orderBy: [{ fulfilmentType: 'desc' }, { createdAt: 'asc' }],
    });

    res.status(200).json({
      status: 'success',
      length: orders.length,
      data: orders.map((order) => formatAdminOrder(order, req.user!.role)),
    });
  },
);

const createPdfHandler = (
  fileName: string,
  createPdf: typeof createStickersPdf,
  where: Prisma.OrderWhereInput = {},
) =>
  catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { orderIds } = parseQuery(dispatchPdfQuerySchema, req.query);

    const orders = await prisma.order.findMany({
      where: { ...activeOrderWhere, ...where, id: { in: orderIds } },
      include: { orderItems: true, deliveryAddress: true },
    });

    if (orders.length === 0)
      return next(new AppError('There are no orders to print', 404));

    const { registeredAddress } = await getStoreSettings();
    const storeAddress =
      registeredAddress?.trim().replace(/[\s,]*\n\s*/g, ', ') || null;

    orders.sort((a, b) => orderIds.indexOf(a.id) - orderIds.indexOf(b.id));

    res
      .attachment(fileName)
      .set('Cache-Control', 'private, no-store')
      .send(await createPdf(orders, storeAddress));
  });

export const getPackingSlips = createPdfHandler(
  'packing-slips.pdf',
  createPackingSlipsPdf,
);

export const getStickers = createPdfHandler('stickers.pdf', createStickersPdf, {
  fulfilmentType: FulfilmentType.DELIVERY,
});
