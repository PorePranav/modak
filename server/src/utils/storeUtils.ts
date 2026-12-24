import AppError from './AppError';
import { toDateOnly } from './utilFunctions';
import { prisma } from '../lib/prisma';

export const STORE_SETTINGS_ID = 'store';

const DEFAULT_PAUSE_MESSAGE =
  'We are not taking new orders right now. Please check back soon.';

export const getStoreStatus = async () => {
  const settings = await prisma.storeSettings.findUnique({
    where: { id: STORE_SETTINGS_ID },
  });
  const isPaused = settings?.isPaused ?? false;

  return {
    isPaused,
    pauseMessage: isPaused
      ? settings?.pauseMessage || DEFAULT_PAUSE_MESSAGE
      : null,
  };
};

export const checkStoreAcceptsOrder = async (requestedDate: Date) => {
  const [{ pauseMessage }, blockedDate] = await Promise.all([
    getStoreStatus(),
    prisma.blockedDate.findUnique({ where: { date: requestedDate } }),
  ]);

  if (pauseMessage) throw new AppError(pauseMessage, 400);

  if (blockedDate)
    throw new AppError(
      `We are not taking orders for ${toDateOnly(requestedDate)}${
        blockedDate.reason ? ` (${blockedDate.reason})` : ''
      }. Please choose another date`,
      400,
    );
};
