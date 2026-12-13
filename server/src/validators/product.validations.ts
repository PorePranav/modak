import z from 'zod';

export const createProductSchema = z.object({
  name: z
    .string('Please provide a valid name')
    .trim()
    .min(2, 'Product name should be of atleast 2 characters')
    .max(50, 'Product name can be of atmost 50 characters'),
  description: z
    .string('Please provide a valid description')
    .trim()
    .min(2, 'Product description should be of atleast 2 characters')
    .max(250, 'Product description can be of atmost 250 characters'),
  price: z
    .number('Price should be anumber')
    .positive('Price should be greater than Rs. 0')
    .multipleOf(0.01, 'Price can have at most 2 decimal places'),
  imageUrl: z
    .url('Please provide a valid image URL')
    .optional()
    .or(z.literal('')),
});

export const updateProductSchema = createProductSchema
  .partial()
  .extend({ isActive: z.boolean().optional() });
