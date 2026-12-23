import z from 'zod';

import { FulfilmentType } from '../generated/prisma/enums';

const requestedDate = z.iso.date('Requested date must be in YYYY-MM-DD format');

export const createOrderSchema = z.discriminatedUnion(
  'fulfilmentType',
  [
    z.object({
      fulfilmentType: z.literal(FulfilmentType.PICKUP),
      requestedDate,
      contactName: z
        .string('Contact name is required')
        .trim()
        .min(2, 'Contact name should be at least 2 characters')
        .max(200, 'Contact name can be at most 200 characters'),
      contactPhone: z
        .string('Contact phone is required')
        .trim()
        .regex(/^[6-9]\d{9}$/, 'Invalid phone number'),
    }),
    z.object({
      fulfilmentType: z.literal(FulfilmentType.DELIVERY),
      requestedDate,
      addressId: z
        .string('Address id is required')
        .trim()
        .min(1, 'Address id is required'),
    }),
  ],
  'Fulfilment type must be PICKUP or DELIVERY',
);

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const verifyPaymentSchema = z.object({
  razorpayOrderId: z
    .string('Razorpay order id is required')
    .min(1, 'Razorpay order id is required'),
  razorpayPaymentId: z
    .string('Razorpay payment id is required')
    .regex(/^pay_\w+$/, 'Razorpay payment id is not valid'),
  razorpaySignature: z
    .string('Razorpay signature is required')
    .min(1, 'Razorpay signature is required'),
});

export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
