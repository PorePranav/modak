import z from 'zod';

const name = z
  .string('Name is required')
  .trim()
  .min(2, 'Name should be at least 2 characters')
  .max(50, 'Name can be at most 50 characters');

const password = z
  .string('Password is required')
  .min(8, 'Password should be at least 8 characters')
  .max(20, 'Password can be at most 20 characters');

export const createOperatorSchema = z.object({
  name,
  email: z.email('Invalid email address'),
  password,
});

export const updateOperatorSchema = z
  .object({ name, password, isActive: z.boolean() })
  .partial();

export type CreateOperatorInput = z.infer<typeof createOperatorSchema>;
export type UpdateOperatorInput = z.infer<typeof updateOperatorSchema>;
