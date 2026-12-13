import z from 'zod';

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name should be at least 2 characters')
    .max(50, 'Name can be at most 50 characters'),
  email: z.email('Invalid email address'),
  password: z
    .string()
    .min(4, 'Password should be at least 4 characters')
    .max(20, 'Password can be at most 20 characters'),
  confirmPassword: z.string(),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string(),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string(),
    newPassword: z
      .string()
      .min(4, 'Password should be at least 4 characters')
      .max(20, 'Password can be at most 20 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
  });
