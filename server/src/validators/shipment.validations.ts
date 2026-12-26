import z from 'zod';

import { amount } from './staffOrder.validations';

const toNull = (value: unknown) => (value === '' ? null : value);

export const saveShipmentSchema = z.object({
  partnerName: z
    .string('Delivery partner is required')
    .trim()
    .min(2, 'Delivery partner should be at least 2 characters')
    .max(50, 'Delivery partner can be at most 50 characters'),
  reference: z
    .string('Booking or tracking number is required')
    .trim()
    .min(1, 'Booking or tracking number is required')
    .max(100, 'Booking or tracking number can be at most 100 characters'),
  trackingUrl: z.preprocess(
    toNull,
    z
      .url({
        protocol: /^https?$/,
        error: 'Tracking link should start with http:// or https://',
      })
      .max(500, 'Tracking link can be at most 500 characters')
      .nullable()
      .default(null),
  ),
  cost: amount('Cost').nullable().default(null),
});

export type SaveShipmentInput = z.infer<typeof saveShipmentSchema>;
