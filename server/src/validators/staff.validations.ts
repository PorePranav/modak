import z from 'zod';

import { emailSchema, nameSchema } from './common.validations';

export const createOperatorSchema = z.object({
  name: nameSchema,
  email: emailSchema,
});

export const updateOperatorSchema = z
  .object({ name: nameSchema, email: emailSchema, isActive: z.boolean() })
  .partial();

export type CreateOperatorInput = z.infer<typeof createOperatorSchema>;
export type UpdateOperatorInput = z.infer<typeof updateOperatorSchema>;
