import z from 'zod';

export const createOrderSchema = z.object({
  addressId: z
    .string('Address id is required')
    .trim()
    .min(1, 'Address id is required'),
});
