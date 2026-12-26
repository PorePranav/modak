import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import {
  checkLink,
  confirmLink,
  createAddressLink,
  createLocationRequest,
  lockLocationOrder,
  saveLocation,
} from '../utils/locationUtils';
import { readPastedLocation } from '../utils/mapUtils';
import {
  adminOrderDetailsInclude,
  formatAdminOrder,
} from '../utils/orderUtils';
import { prisma } from '../lib/prisma';
import type { Coordinates } from '../types/customTypes';

type OrderRequest = Request<{ orderId: string }>;
type LinkRequest = Request<{ code: string }>;

const sendOrder = async (req: OrderRequest, res: Response) => {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: req.params.orderId },
    include: adminOrderDetailsInclude,
  });

  res.status(200).json({
    status: 'success',
    data: formatAdminOrder(order, req.user!.role),
  });
};

export const createLocationLink = catchAsync(
  async (req: OrderRequest, res: Response, next: NextFunction) => {
    const { code, expiresAt } = await createLocationRequest(req.params.orderId);

    res.status(200).json({ status: 'success', data: { code, expiresAt } });
  },
);

export const createAddressLocationLink = catchAsync(
  async (
    req: Request<{ addressId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const link = await createAddressLink(req.params.addressId);

    res.status(200).json({ status: 'success', data: link });
  },
);

export const saveLocationAdmin = catchAsync(
  async (req: OrderRequest, res: Response, next: NextFunction) => {
    const { orderId } = req.params;
    const { deliveryAddress } = await prisma.$transaction((tx) =>
      lockLocationOrder(tx, orderId),
    );
    const location = await readPastedLocation(req.body.location);

    if (!location)
      return next(
        new AppError(
          'We could not find a map location in this. Paste a Google Maps link, or numbers like 18.507400, 73.807700',
          400,
        ),
      );

    await saveLocation({ orderId, deliveryAddress }, location, {
      userId: req.user!.id,
    });
    await sendOrder(req, res);
  },
);

export const checkLocationLink = catchAsync(
  async (req: LinkRequest, res: Response, next: NextFunction) => {
    await checkLink(req.params.code);

    res.status(200).json({ status: 'success' });
  },
);

export const confirmLocation = catchAsync(
  async (req: LinkRequest, res: Response, next: NextFunction) => {
    await confirmLink(req.params.code, req.body as Coordinates);

    res.status(200).json({ status: 'success' });
  },
);
