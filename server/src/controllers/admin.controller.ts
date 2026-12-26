import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import {
  getSavedAddresses,
  saveCustomerAddress,
} from '../utils/savedAddressUtils';
import { getStandardDeliveryFee, getStoreSettings } from '../utils/storeUtils';
import { parseQuery } from '../utils/utilFunctions';
import { prisma } from '../lib/prisma';
import {
  savedAddressesQuerySchema,
  type CustomerAddressInput,
} from '../validators/address.validations';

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

    const savedAddresses = await getSavedAddresses(prisma, phone);
    const settings = await getStoreSettings();

    res.status(200).json({
      status: 'success',
      length: savedAddresses.length,
      data: savedAddresses.map(
        ({
          id,
          fullAddress,
          area,
          postalCode,
          latitude,
          distanceFromStore,
          linkExpiresAt,
        }) => ({
          id,
          address: fullAddress,
          area,
          postalCode: postalCode ?? '',
          hasPin: latitude !== null,
          isWaitingForPin: linkExpiresAt !== null && linkExpiresAt > new Date(),
          distanceFromStore: distanceFromStore?.toNumber() ?? null,
          deliveryFee:
            distanceFromStore &&
            getStandardDeliveryFee(settings, distanceFromStore.toNumber()),
        }),
      ),
    });
  },
);

export const saveCustomerAddressAdmin = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { phone, address, area, postalCode, replaced } =
      req.body as CustomerAddressInput;
    const { id } = await saveCustomerAddress(
      phone,
      { fullAddress: address, area, postalCode },
      replaced && {
        fullAddress: replaced.address,
        area: replaced.area,
        postalCode: replaced.postalCode || null,
      },
    );

    res.status(200).json({ status: 'success', data: { id } });
  },
);
