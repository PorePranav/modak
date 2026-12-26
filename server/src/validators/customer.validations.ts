import z from 'zod';

import { STORE_STATE } from '../config/store.config';
import { CustomerType } from '../generated/prisma/enums';
import { discountPercentSchema, phoneSchema } from './common.validations';
import { createGstinSchema } from './gstin.validations';

const optionalText = (field: string, max: number) =>
  z
    .string(`${field} should be text`)
    .trim()
    .max(max, `${field} can be at most ${max} characters`)
    .transform((text) => text || null)
    .nullable();

export const customerTypeSchema = z.enum(
  CustomerType,
  'Customer type must be RETAIL or WHOLESALE',
);

export const listCustomersQuerySchema = z.object({
  page: z.coerce.number('Invalid page').int().positive().default(1),
  limit: z.coerce.number('Invalid limit').int().positive().max(100).default(20),
  show: z.enum(['DUE'], 'Show must be DUE').optional(),
  type: customerTypeSchema.optional(),
  search: z
    .string('Invalid search')
    .trim()
    .max(100, 'Search can be at most 100 characters')
    .default(''),
});

export const customerMatchesQuerySchema = z.object({
  type: customerTypeSchema.optional(),
  search: z
    .string('Invalid search')
    .trim()
    .min(3, 'Type at least 3 characters')
    .max(100, 'Search can be at most 100 characters'),
});

const customerSchema = z.object({
  name: z
    .string('Name is required')
    .trim()
    .min(2, 'Name should be at least 2 characters')
    .max(200, 'Name can be at most 200 characters'),
  address: optionalText('Address', 300),
  area: optionalText('Area', 50),
  postalCode: z
    .string('PIN code should be text')
    .trim()
    .regex(/^(\d{6})?$/, 'PIN code should be 6 digits')
    .transform((postalCode) => postalCode || null)
    .nullable(),
  notes: optionalText('Notes', 500),
  type: customerTypeSchema,
  gstin: createGstinSchema(
    `Only GSTINs from ${STORE_STATE.name}, starting with ${STORE_STATE.code}, can be added for now. Other states need IGST`,
  )
    .transform((gstin) => gstin || null)
    .nullable(),
  discountPercent: discountPercentSchema,
});

export const updateCustomerSchema = customerSchema.partial();

export const createCustomerSchema = updateCustomerSchema.extend({
  name: customerSchema.shape.name,
  phone: phoneSchema,
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
