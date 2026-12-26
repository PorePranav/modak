import z from 'zod';

import { RIDER_WEIGHT_LIMITS_KG } from '../config/store.config';

const weightSchema = z.coerce
  .number('Choose a weight')
  .refine(
    (weightKg) => RIDER_WEIGHT_LIMITS_KG.some((limit) => limit === weightKg),
    `Weight must be one of ${RIDER_WEIGHT_LIMITS_KG.join(', ')} kg`,
  );

export const riderQuoteQuerySchema = z.object({
  weightKg: weightSchema,
  isInsured: z
    .enum(['true', 'false'], 'Insurance must be true or false')
    .default('false')
    .transform((isInsured) => isInsured === 'true'),
});

export const bookRiderSchema = z.object({
  weightKg: weightSchema,
  isInsured: z.boolean('Insurance must be true or false'),
  price: z
    .number('Check the price first')
    .positive('Check the price first')
    .max(100000, 'Check the price first'),
});

const amountSchema = z.union([z.string(), z.number()]).nullish();

const borzoPointSchema = z.object({
  latitude: z.coerce.number().nullish(),
  longitude: z.coerce.number().nullish(),
  tracking_url: z.string().nullish(),
  courier_visit_datetime: z.unknown().optional(),
  delivery: z.object({ status: z.string().nullish() }).nullish(),
});

const borzoOrderSchema = z.object({
  order_id: z.union([z.string(), z.number()]).nullish(),
  status: z.string().nullish(),
  payment_amount: amountSchema,
  insurance_fee_amount: amountSchema,
  courier: z
    .object({
      name: z.string().nullish(),
      surname: z.string().nullish(),
      phone: z.string().nullish(),
    })
    .nullish(),
  points: z.array(borzoPointSchema).nullish(),
});

export const borzoResponseSchema = z.object({
  is_successful: z.boolean(),
  errors: z.array(z.string()).nullish(),
  warnings: z.array(z.string()).nullish(),
  parameter_errors: z.unknown().optional(),
  parameter_warnings: z.unknown().optional(),
  order: borzoOrderSchema.nullish(),
  orders: z.array(borzoOrderSchema).nullish(),
});

export const borzoCallbackSchema = z.object({
  order: z.object({ order_id: z.union([z.string(), z.number()]) }).nullish(),
  delivery: z
    .object({ order_id: z.union([z.string(), z.number()]).nullish() })
    .nullish(),
});

export type BookRiderInput = z.infer<typeof bookRiderSchema>;
export type BorzoOrder = z.infer<typeof borzoOrderSchema>;
