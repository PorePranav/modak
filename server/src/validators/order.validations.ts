import z from 'zod';

import { MAX_ORDERS_PER_PRINT, MAX_PREP_DAYS } from '../config/store.config';
import {
  FulfilmentType,
  OrderSource,
  OrderStatus,
} from '../generated/prisma/enums';
import { customerTypeSchema } from './customer.validations';

const DAY_MS = 24 * 60 * 60 * 1000;

export const updateOrderStatusSchema = z.object({
  status: z.enum(OrderStatus, 'Invalid order status'),
});

export const listOrdersQuerySchema = z.object({
  page: z.coerce.number('Invalid page').int().positive().default(1),
  limit: z.coerce.number('Invalid limit').int().positive().max(100).default(20),
  status: z.enum(OrderStatus, 'Invalid order status').optional(),
  requestedDate: z.iso
    .date('Requested date must be in YYYY-MM-DD format')
    .optional(),
});

export const listOrdersAdminQuerySchema = listOrdersQuerySchema.extend({
  status: z
    .enum({ ...OrderStatus, OPEN: 'OPEN' }, 'Invalid order status')
    .optional(),
  fulfilmentType: z
    .enum(FulfilmentType, 'Fulfilment type must be PICKUP or DELIVERY')
    .optional(),
  source: z
    .enum({ ...OrderSource, STAFF: 'STAFF' }, 'Invalid order source')
    .optional(),
  customerType: customerTypeSchema.optional(),
  payment: z
    .enum(['DUE', 'RETURN'], 'Payment filter must be DUE or RETURN')
    .optional(),
  search: z
    .string('Invalid search')
    .trim()
    .max(100, 'Search can be at most 100 characters')
    .default(''),
});

export const prepListQuerySchema = z
  .object({
    from: z.iso.date('From date must be in YYYY-MM-DD format'),
    to: z.iso.date('To date must be in YYYY-MM-DD format'),
    show: z
      .enum(['TO_MAKE', 'ALL'], 'Show must be TO_MAKE or ALL')
      .default('TO_MAKE'),
  })
  .refine(
    ({ from, to }) => from <= to,
    'From date should be before the to date',
  )
  .refine(
    ({ from, to }) =>
      (Date.parse(to) - Date.parse(from)) / DAY_MS < MAX_PREP_DAYS,
    `Choose ${MAX_PREP_DAYS} days or less`,
  );

export const dispatchQuerySchema = z.object({
  date: z.iso.date('Date must be in YYYY-MM-DD format'),
});

export const dispatchPdfQuerySchema = z.object({
  orderIds: z
    .string('Choose at least one order')
    .transform((orderIds) => orderIds.split(',').filter(Boolean))
    .pipe(
      z
        .array(z.string().max(40))
        .min(1, 'Choose at least one order')
        .max(
          MAX_ORDERS_PER_PRINT,
          `Print ${MAX_ORDERS_PER_PRINT} orders or less at a time`,
        ),
    ),
});
