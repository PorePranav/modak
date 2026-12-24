import z from 'zod';

import { FulfilmentType, OrderStatus } from '../generated/prisma/enums';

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
  search: z
    .string('Invalid search')
    .trim()
    .max(100, 'Search can be at most 100 characters')
    .default(''),
});

export const prepListQuerySchema = z.object({
  date: z.iso.date('Date must be in YYYY-MM-DD format'),
});
