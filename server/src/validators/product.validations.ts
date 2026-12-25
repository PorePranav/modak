import z from 'zod';

import { ProductCategory, ProductUnit } from '../generated/prisma/enums';

const optionalName = (field: string) =>
  z
    .string(`${field} should be text`)
    .trim()
    .max(100, `${field} can be at most 100 characters`)
    .transform((name) => name || null)
    .nullable()
    .optional();

export const createProductOptionSchema = z.object({
  label: z
    .string('Please provide a valid option label')
    .trim()
    .min(1, 'Option label is required')
    .max(50, 'Option label can be at most 50 characters'),
  unit: z.enum(ProductUnit, 'Unit must be PIECE or GRAM'),
  amount: z
    .number('Amount should be a number')
    .int('Amount should be a whole number')
    .positive('Amount should be greater than 0'),
  price: z
    .number('Price should be a number')
    .positive('Price should be greater than Rs. 0')
    .multipleOf(0.01, 'Price can have at most 2 decimal places'),
  tallyName: optionalName('Tally name'),
});

// Unit and amount stay fixed: past orders point at the option
export const updateProductOptionSchema = createProductOptionSchema
  .pick({ label: true, price: true, tallyName: true })
  .partial()
  .extend({ isActive: z.boolean().optional() });

export const createProductSchema = z.object({
  name: z
    .string('Please provide a valid name')
    .trim()
    .min(2, 'Product name should be at least 2 characters')
    .max(50, 'Product name can be at most 50 characters'),
  marathiName: optionalName('Marathi name'),
  category: z
    .enum(ProductCategory, 'Please choose a valid category')
    .optional(),
  minLeadDays: z
    .number('Days of notice should be a number')
    .int('Days of notice should be a whole number')
    .min(0, 'Days of notice cannot be negative')
    .max(60, 'Days of notice can be at most 60')
    .optional(),
  description: z
    .string('Please provide a valid description')
    .trim()
    .min(2, 'Product description should be at least 2 characters')
    .max(250, 'Product description can be at most 250 characters'),
  imageUrl: z
    .url('Please provide a valid image URL')
    .optional()
    .or(z.literal('')),
  gstRate: z
    .number('GST rate should be a number')
    .min(0, 'GST rate cannot be negative')
    .max(40, 'GST rate can be at most 40')
    .multipleOf(0.01, 'GST rate can have at most 2 decimal places')
    .optional(),
  hsnCode: z
    .string('HSN code should be text')
    .transform((code) => code.replace(/\s/g, ''))
    .pipe(
      z
        .string()
        .regex(/^(\d{4}|\d{6}|\d{8})$/, 'HSN code must be 4, 6 or 8 digits'),
    )
    .optional(),
  isActive: z.boolean('Visibility should be true or false').optional(),
  options: z
    .array(createProductOptionSchema, 'Please provide the product options')
    .min(1, 'Add at least one option'),
});

export const updateProductSchema = createProductSchema
  .omit({ options: true })
  .partial();

export const listProductsQuerySchema = z.object({
  page: z.coerce.number('Invalid page').int().positive().default(1),
  limit: z.coerce.number('Invalid limit').int().positive().max(100).default(12),
  search: z
    .string('Invalid search')
    .trim()
    .max(100, 'Search can be at most 100 characters')
    .default(''),
  category: z.enum(ProductCategory, 'Invalid category').optional(),
});

export const listProductsAdminQuerySchema = listProductsQuerySchema.extend({
  show: z.enum(['ON_WEBSITE', 'NOT_ON_WEBSITE'], 'Invalid filter').optional(),
});

export type ListProductsInput = z.infer<typeof listProductsQuerySchema>;
export type ListProductsAdminInput = z.infer<
  typeof listProductsAdminQuerySchema
>;
