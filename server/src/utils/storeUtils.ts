import AppError from './AppError';
import { toDateOnly } from './utilFunctions';
import { Prisma } from '../generated/prisma/client';
import type { StoreSettings } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import { deliveryFeeTiersSchema } from '../validators/store.validations';

export const STORE_SETTINGS_ID = 'store';

const DEFAULT_PAUSE_MESSAGE =
  'We are not taking new orders right now. Please check back soon.';

export const getStoreSettings = async (
  client: Prisma.TransactionClient = prisma,
): Promise<StoreSettings> => {
  const where = { id: STORE_SETTINGS_ID };
  const settings = await client.storeSettings.findUnique({ where });

  if (settings) return settings;

  await client.storeSettings.createMany({ data: where, skipDuplicates: true });

  return client.storeSettings.findUniqueOrThrow({ where });
};

export const getPauseMessage = ({ isPaused, pauseMessage }: StoreSettings) =>
  isPaused ? pauseMessage || DEFAULT_PAUSE_MESSAGE : null;

export const checkStoreAcceptsOrder = async (
  settings: StoreSettings,
  requestedDate: Date,
) => {
  const pauseMessage = getPauseMessage(settings);

  if (pauseMessage) throw new AppError(pauseMessage, 400);

  const blockedDate = await prisma.blockedDate.findUnique({
    where: { date: requestedDate },
  });

  if (blockedDate)
    throw new AppError(
      `We are not taking orders for ${toDateOnly(requestedDate)}${
        blockedDate.reason ? ` (${blockedDate.reason})` : ''
      }. Please choose another date`,
      400,
    );
};

export const getSubtotal = (
  items: { quantity: number; productOption: { price: Prisma.Decimal } }[],
) =>
  items.reduce(
    (total, { quantity, productOption }) =>
      total.add(productOption.price.mul(quantity)),
    new Prisma.Decimal(0),
  );

export const checkDeliveryDistance = (
  { maxDeliveryDistanceKm }: StoreSettings,
  deliveryDistance: number,
) => {
  if (deliveryDistance > maxDeliveryDistanceKm)
    throw new AppError(
      `We deliver up to ${maxDeliveryDistanceKm} km from our outlet. This address is ${deliveryDistance.toFixed(1)} km away`,
      400,
    );
};

export const getDeliveryCharge = (
  settings: StoreSettings,
  deliveryDistance: number,
  subtotal: Prisma.Decimal,
) => {
  checkDeliveryDistance(settings, deliveryDistance);

  if (
    settings.freeDeliveryAbove !== null &&
    subtotal.gt(settings.freeDeliveryAbove)
  )
    return 0;

  const tier = deliveryFeeTiersSchema
    .parse(settings.deliveryFeeTiers)
    .find(({ upToKm }) => deliveryDistance <= upToKm);

  return tier
    ? tier.fee
    : Math.ceil(deliveryDistance) * settings.deliveryFeePerKm;
};
