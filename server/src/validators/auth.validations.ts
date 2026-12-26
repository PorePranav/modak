import z from 'zod';

import { emailSchema, nameSchema } from './common.validations';

export const loginCodeSchema = z.object({ email: emailSchema });

export const loginSchema = z.object({
  loginCodeId: z.cuid('Please ask for a new code'),
  code: z
    .string('Enter the 6-digit code')
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit code'),
});

export const updateMeSchema = z.object({ name: nameSchema });

export type LoginCodeInput = z.infer<typeof loginCodeSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateMeInput = z.infer<typeof updateMeSchema>;
