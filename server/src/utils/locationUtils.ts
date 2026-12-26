import { randomBytes } from 'node:crypto';

import { LOCATION_LINK_EXPIRY_DAYS } from '../config/store.config';
import AppError from './AppError';
import {
  addOrderEvent,
  canSetLocation,
  lockOrder,
  openOrderWhere,
} from './orderUtils';
import { calculateDeliveryDistance } from './utilFunctions';
import { OrderEventType } from '../generated/prisma/enums';
import type { CustomerAddress, Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import type { Coordinates } from '../types/customTypes';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_STORED_DISTANCE_KM = 9999;

export const lockLocationOrder = async (
  tx: Prisma.TransactionClient,
  orderId: string,
) => {
  const order = await lockOrder(tx, orderId);

  if (!order) throw new AppError(`Order with id ${orderId} not found`, 404);

  const { deliveryAddress } = order;

  if (deliveryAddress?.latitude)
    throw new AppError(
      'This order already has its pin, so the location cannot be changed',
      400,
    );

  if (!deliveryAddress || !canSetLocation(order))
    throw new AppError(
      'The location can be set only on a staff delivery order that is still in the shop and has no rider booked',
      400,
    );

  return { ...order, deliveryAddress };
};

const createCode = () => randomBytes(20).toString('hex');

const getLinkExpiry = () =>
  new Date(Date.now() + LOCATION_LINK_EXPIRY_DAYS * DAY_MS);

export const createLocationRequest = (orderId: string) =>
  prisma.$transaction(async (tx) => {
    await lockLocationOrder(tx, orderId);

    const oldRequest = await tx.locationRequest.findUnique({
      where: { orderId },
    });
    const expiresAt = getLinkExpiry();
    const isUsable = oldRequest && oldRequest.expiresAt > new Date();
    const code = isUsable ? oldRequest.code : createCode();

    return tx.locationRequest.upsert({
      where: { orderId },
      create: { orderId, code, expiresAt },
      update: { code, expiresAt },
    });
  });

export const createAddressLink = (addressId: string) =>
  prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "CustomerAddress" WHERE "id" = ${addressId} FOR UPDATE`;

    const address = await tx.customerAddress.findUnique({
      where: { id: addressId },
    });

    if (!address)
      throw new AppError(
        'This address was changed meanwhile. Please choose it again',
        404,
      );

    const { linkCode, linkExpiresAt } = address;
    const isUsable = linkCode && linkExpiresAt && linkExpiresAt > new Date();
    const code = isUsable ? linkCode : createCode();
    const expiresAt = getLinkExpiry();

    await tx.customerAddress.update({
      where: { id: addressId },
      data: { linkCode: code, linkExpiresAt: expiresAt },
    });

    return { code, expiresAt };
  });

const createUsedLinkError = () =>
  new AppError(
    'This link was already used or has expired. Please call the shop to change your location',
    404,
  );

const findOpenLocationRequest = async (code: string) => {
  const request = await prisma.locationRequest.findUnique({
    where: { code },
    include: {
      order: { include: { deliveryAddress: true, riderBookings: true } },
    },
  });

  if (
    !request ||
    request.expiresAt <= new Date() ||
    !request.order.deliveryAddress ||
    !canSetLocation(request.order)
  )
    throw createUsedLinkError();

  return {
    orderId: request.orderId,
    deliveryAddress: request.order.deliveryAddress,
  };
};

const findRoadDistance = async (location: Coordinates) => {
  try {
    return await calculateDeliveryDistance(location);
  } catch {
    return null;
  }
};

const toStoredDistance = (distance: number | null) =>
  distance === null ? null : Math.min(distance, MAX_STORED_DISTANCE_KM);

const getPin = async (location: Coordinates) => ({
  ...location,
  distanceFromStore: toStoredDistance(await findRoadDistance(location)),
  locationConfirmedAt: new Date(),
});

const describePin = ({ latitude, longitude }: Coordinates) =>
  `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

export const saveLocation = async (
  {
    orderId,
    deliveryAddress,
  }: {
    orderId: string;
    deliveryAddress: { id: string };
  },
  { latitude, longitude }: Coordinates,
  recordedBy: { userId: string } | { code: string },
) => {
  const pin = await getPin({ latitude, longitude });

  await prisma.$transaction(async (tx) => {
    await lockOrder(tx, orderId);

    const usedLinks = await tx.locationRequest.deleteMany({
      where: {
        orderId,
        ...('code' in recordedBy && { code: recordedBy.code }),
      },
    });

    if ('code' in recordedBy && usedLinks.count === 0)
      throw createUsedLinkError();

    const order = await lockLocationOrder(tx, orderId);

    if (order.deliveryAddress.id !== deliveryAddress.id)
      throw new AppError(
        'This order was changed a moment ago. Please try again',
        409,
      );

    await tx.orderAddress.update({
      where: { orderId },
      data: pin,
    });
    await tx.order.update({
      where: { id: orderId },
      data: { updatedAt: new Date() },
    });
    await addOrderEvent(tx, {
      orderId,
      userId: 'userId' in recordedBy ? recordedBy.userId : null,
      type: OrderEventType.LOCATION_CONFIRMED,
      changes: [describePin(pin)],
    });
  });
};

const findOpenAddress = (code: string) =>
  prisma.customerAddress.findFirst({
    where: { linkCode: code, linkExpiresAt: { gt: new Date() } },
  });

const updateOpenOrders = async (
  tx: Prisma.TransactionClient,
  { phone, fullAddress, area, postalCode }: CustomerAddress,
  pin: Awaited<ReturnType<typeof getPin>>,
) => {
  const address = { fullAddress, area, postalCode: postalCode || null };
  const orders = await tx.order.findMany({
    where: {
      ...openOrderWhere,
      contactPhone: phone,
      deliveryAddress: { is: address },
    },
    select: { id: true },
    orderBy: { id: 'asc' },
  });

  for (const { id: orderId } of orders) {
    const order = await lockOrder(tx, orderId);

    if (!order || !canSetLocation(order)) continue;

    const updated = await tx.orderAddress.updateMany({
      where: { orderId, ...address },
      data: pin,
    });

    if (updated.count === 0) continue;

    await tx.locationRequest.deleteMany({ where: { orderId } });
    await addOrderEvent(tx, {
      orderId,
      userId: null,
      type: OrderEventType.LOCATION_CONFIRMED,
      changes: [describePin(pin)],
    });
  }
};

const saveAddressLocation = async (
  address: CustomerAddress,
  location: Coordinates,
  code: string,
) => {
  const pin = await getPin(location);

  await prisma.$transaction(async (tx) => {
    const usedLinks = await tx.customerAddress.updateMany({
      where: { id: address.id, linkCode: code },
      data: { ...pin, linkCode: null, linkExpiresAt: null },
    });

    if (usedLinks.count === 0) throw createUsedLinkError();

    await updateOpenOrders(tx, address, pin);
  });
};

export const checkLink = async (code: string) => {
  if (!(await findOpenAddress(code))) await findOpenLocationRequest(code);
};

export const confirmLink = async (
  code: string,
  { latitude, longitude }: Coordinates,
) => {
  const location = { latitude, longitude };
  const address = await findOpenAddress(code);

  if (address) return saveAddressLocation(address, location, code);

  await saveLocation(await findOpenLocationRequest(code), location, { code });
};
