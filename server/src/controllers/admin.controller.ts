import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { getStandardDeliveryFee, getStoreSettings } from '../utils/storeUtils';
import { parseQuery } from '../utils/utilFunctions';
import { FulfilmentType } from '../generated/prisma/enums';
import { prisma } from '../lib/prisma';
import { savedAddressesQuerySchema } from '../validators/address.validations';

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

export const getSavedAddressesAdmin = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { phone } = parseQuery(savedAddressesQuerySchema, req.query);

    const savedAddresses = await prisma.address.findMany({
      where: {
        OR: [
          { phoneNumber: phone },
          {
            user: {
              orders: {
                some: {
                  contactPhone: phone,
                  fulfilmentType: FulfilmentType.PICKUP,
                  confirmedAt: { not: null },
                },
              },
            },
          },
        ],
      },
      orderBy: { id: 'desc' },
    });
    const settings = await getStoreSettings();

    res.status(200).json({
      status: 'success',
      length: savedAddresses.length,
      data: savedAddresses.map((address) => ({
        ...address,
        deliveryFee: getStandardDeliveryFee(
          settings,
          address.distanceFromStore.toNumber(),
        ),
      })),
    });
  },
);
