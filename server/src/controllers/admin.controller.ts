import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { prisma } from '../lib/prisma';

export const getAddressByIdAdmin = catchAsync(
  async (
    req: Request<{ addressId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { addressId } = req.params;

    const fetchedAddress = await prisma.address.findUnique({
      where: { id: addressId },
    });

    if (!fetchedAddress)
      return next(new AppError(`No address found with id ${addressId}`, 404));

    res.status(200).json({
      status: 'success',
      data: fetchedAddress,
    });
  },
);

export const getUserAddressesAdmin = catchAsync(
  async (
    req: Request<{ userId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { userId } = req.params;

    const fetchedAddresses = await prisma.address.findMany({
      where: { userId },
    });

    res.status(200).json({
      status: 'success',
      length: fetchedAddresses.length,
      data: fetchedAddresses,
    });
  },
);
