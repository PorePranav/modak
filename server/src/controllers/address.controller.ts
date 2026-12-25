import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { prisma } from '../lib/prisma';
import {
  checkDeliveryDistance,
  getDeliveryCharge,
  getStoreSettings,
  getSubtotal,
} from '../utils/storeUtils';
import { calculateDeliveryDistance } from '../utils/utilFunctions';

export const createAddress = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;

    const distanceFromStore = await calculateDeliveryDistance({
      longitude: Number(req.body.longitude),
      latitude: Number(req.body.latitude),
    });

    checkDeliveryDistance(await getStoreSettings(), distanceFromStore);

    const newAddress = await prisma.address.create({
      data: {
        ...req.body,
        userId,
        distanceFromStore,
      },
    });

    res.status(201).json({
      status: 'success',
      data: newAddress,
    });
  },
);

export const getAddresses = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const fetchedAddresses = await prisma.address.findMany({
      where: { userId: req.user!.id },
    });

    res.status(200).json({
      status: 'success',
      length: fetchedAddresses.length,
      data: fetchedAddresses,
    });
  },
);

export const getAddressById = catchAsync(
  async (
    req: Request<{ addressId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { addressId } = req.params;

    const fetchedAddress = await prisma.address.findFirst({
      where: { id: addressId, userId: req.user!.id },
    });

    if (!fetchedAddress)
      return next(new AppError(`Address with id ${addressId} not found`, 404));

    res.status(200).json({
      status: 'success',
      data: fetchedAddress,
    });
  },
);

export const getDeliveryFee = catchAsync(
  async (
    req: Request<{ addressId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { addressId } = req.params;

    const fetchedAddress = await prisma.address.findFirst({
      where: { id: addressId, userId: req.user!.id },
    });

    if (!fetchedAddress)
      return next(new AppError(`Address with id ${addressId} not found`, 404));

    const cartItems = await prisma.cartItem.findMany({
      where: { cart: { userId: req.user!.id } },
      select: { quantity: true, productOption: { select: { price: true } } },
    });

    const distanceFromStore = fetchedAddress.distanceFromStore.toNumber();

    res.status(200).json({
      status: 'success',
      data: {
        addressId,
        distanceFromStore,
        deliveryCharge: getDeliveryCharge(
          await getStoreSettings(),
          distanceFromStore,
          getSubtotal(cartItems),
        ),
      },
    });
  },
);

export const updateAddress = catchAsync(
  async (
    req: Request<{ addressId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { addressId } = req.params;

    const fetchedAddress = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: req.user!.id,
      },
    });

    if (!fetchedAddress) {
      return next(new AppError(`Address with id ${addressId} not found`, 404));
    }

    let distanceFromStore = Number(fetchedAddress.distanceFromStore);

    const latitudeChanged =
      req.body.latitude !== undefined &&
      Number(req.body.latitude) !== Number(fetchedAddress.latitude);

    const longitudeChanged =
      req.body.longitude !== undefined &&
      Number(req.body.longitude) !== Number(fetchedAddress.longitude);

    if (latitudeChanged || longitudeChanged) {
      const latitude =
        req.body.latitude !== undefined
          ? Number(req.body.latitude)
          : Number(fetchedAddress.latitude);

      const longitude =
        req.body.longitude !== undefined
          ? Number(req.body.longitude)
          : Number(fetchedAddress.longitude);

      distanceFromStore = await calculateDeliveryDistance({
        latitude,
        longitude,
      });

      checkDeliveryDistance(await getStoreSettings(), distanceFromStore);
    }

    const updatedAddress = await prisma.address.update({
      where: {
        id: addressId,
      },
      data: {
        ...req.body,
        distanceFromStore,
      },
    });

    res.status(200).json({
      status: 'success',
      data: updatedAddress,
    });
  },
);

export const deleteAddress = catchAsync(
  async (
    req: Request<{ addressId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { addressId } = req.params;

    const deletedAddress = await prisma.address.deleteMany({
      where: {
        id: addressId,
        userId: req.user!.id,
      },
    });

    if (deletedAddress.count === 0)
      return next(new AppError(`Address with id ${addressId} not found`, 404));

    res.status(204).send();
  },
);
