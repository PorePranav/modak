import z from 'zod';

import { OrderStatus } from '../generated/prisma/enums';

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
