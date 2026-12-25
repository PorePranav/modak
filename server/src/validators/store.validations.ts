import z from 'zod';

import { STORE_STATE } from '../config/store.config';

const date = z.iso.date('Date must be in YYYY-MM-DD format');

const time = z
  .string('Time should be text')
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be in HH:MM format');

const wholeNumber = (label: string, min: number, max: number) =>
  z
    .number(`${label} should be a number`)
    .int(`${label} should be a whole number`)
    .min(min, `${label} should be at least ${min}`)
    .max(max, `${label} can be at most ${max}`);

const optionalText = (label: string, max: number) =>
  z
    .string(`${label} should be text`)
    .trim()
    .max(max, `${label} can be at most ${max} characters`);

const GSTIN_CHARACTERS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const hasValidGstinCheckDigit = (gstin: string) => {
  const sum = [...gstin.slice(0, 14)].reduce((total, character, index) => {
    const product =
      GSTIN_CHARACTERS.indexOf(character) * (index % 2 === 0 ? 1 : 2);

    return total + Math.floor(product / 36) + (product % 36);
  }, 0);

  return GSTIN_CHARACTERS[(36 - (sum % 36)) % 36] === gstin[14];
};

export const deliveryFeeTiersSchema = z
  .array(
    z.object({
      upToKm: wholeNumber('Distance', 1, 100),
      fee: wholeNumber('Fee', 0, 10000),
    }),
    'Please provide the delivery fees',
  )
  .min(1, 'Add at least one delivery fee')
  .max(15, 'You can add at most 15 delivery fees')
  .refine(
    (tiers) =>
      tiers.every(
        ({ upToKm }, index) => index === 0 || upToKm > tiers[index - 1].upToKm,
      ),
    'Each distance should be more than the one before it',
  );

export const updateStoreSettingsSchema = z
  .object({
    isPaused: z.boolean('Paused should be true or false'),
    pauseMessage: optionalText('Message', 200),
    deliveryFeeTiers: deliveryFeeTiersSchema,
    deliveryFeePerKm: wholeNumber('Fee per km', 0, 1000),
    maxDeliveryDistanceKm: wholeNumber('Delivery limit', 1, 100),
    freeDeliveryAbove: wholeNumber(
      'Free delivery amount',
      0,
      100000,
    ).nullable(),
    minLeadDays: wholeNumber('Days of notice', 0, 60),
    opensAt: time,
    closesAt: time,
    legalName: optionalText('Legal name', 100),
    registeredAddress: optionalText('Registered address', 250),
    gstin: z
      .string('GSTIN should be text')
      .trim()
      .toUpperCase()
      .refine(
        (gstin) =>
          !gstin ||
          (/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[\dA-Z]$/.test(gstin) &&
            hasValidGstinCheckDigit(gstin)),
        'This GSTIN is not valid. Please check it for typing mistakes',
      )
      .refine(
        (gstin) => !gstin || gstin.startsWith(STORE_STATE.code),
        `The GSTIN should start with ${STORE_STATE.code}, for ${STORE_STATE.name}`,
      ),
    fssaiNumber: z
      .string('FSSAI number should be text')
      .trim()
      .regex(/^(\d{14})?$/, 'FSSAI number must be 14 digits'),
    invoicePrefix: z
      .string('Invoice prefix should be text')
      .trim()
      .toUpperCase()
      .regex(
        /^[A-Z\d]{0,4}$/,
        'Invoice prefix can be at most 4 letters or numbers',
      ),
  })
  .partial()
  .refine(
    ({ opensAt, closesAt }) =>
      (opensAt === undefined && closesAt === undefined) ||
      (opensAt !== undefined && closesAt !== undefined && opensAt < closesAt),
    'Closing time should be after opening time',
  );

export const blockDateSchema = z.object({
  date,
  reason: z
    .string('Reason should be text')
    .trim()
    .max(100, 'Reason can be at most 100 characters')
    .optional(),
});

export const unblockDateSchema = z.object({ date });

export type DeliveryFeeTier = z.infer<typeof deliveryFeeTiersSchema>[number];
export type UpdateStoreSettingsInput = z.infer<
  typeof updateStoreSettingsSchema
>;
export type BlockDateInput = z.infer<typeof blockDateSchema>;
