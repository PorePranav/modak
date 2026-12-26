import z from 'zod';

import { phoneSchema } from './common.validations';
import { addressFields } from './staffOrder.validations';

export const createAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Name should be at least 2 characters')
    .max(200, 'Name can be at most 200 characters'),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Invalid phone number'),
  flatNumber: z
    .string()
    .trim()
    .min(1, 'Flat number is required')
    .max(50, 'Flat number can be at most 50 characters'),
  buildingName: z
    .string()
    .trim()
    .min(1, 'Building name is required')
    .max(50, 'Building name can be at most 50 characters'),
  roadName: z
    .string()
    .trim()
    .min(1, 'Road name is required')
    .max(100, 'Road name can be at most 100 characters'),
  area: z
    .string()
    .trim()
    .min(1, 'Area is required')
    .max(50, 'Area can be at most 50 characters'),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Invalid postal code'),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

export const updateAddressSchema = createAddressSchema.partial();

export const savedAddressesQuerySchema = z.object({ phone: phoneSchema });

const replacedFields = {
  address: z.string('Invalid address'),
  area: z.string('Invalid area'),
  postalCode: z.string('Invalid PIN code'),
};

export const customerAddressSchema = z.object({
  phone: phoneSchema,
  ...addressFields,
  replaced: z.object(replacedFields).nullable().default(null),
});

export type CustomerAddressInput = z.infer<typeof customerAddressSchema>;
