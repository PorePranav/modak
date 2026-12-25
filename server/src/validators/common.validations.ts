import z from 'zod';

export const phoneSchema = z
  .string('Mobile number is required')
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number');

export const discountPercentSchema = z
  .number('Discount should be a number')
  .min(0, 'Discount cannot be negative')
  .max(100, 'Discount can be at most 100%')
  .multipleOf(0.01, 'Discount can have at most 2 decimal places');
