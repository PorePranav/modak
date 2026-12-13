import z from 'zod';

export const createAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Name should be of atleast 2 characters')
    .max(200, 'Name can be atmost 200 characters'),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Invalid phone number'),
  flatNumber: z
    .string()
    .trim()
    .min(1, 'Flat number should be of atleast 2 characters')
    .max(50, 'Flat number can be of atmost 50 characters'),
  buildingName: z
    .string()
    .trim()
    .min(1, 'Building name should be of atleast 2 characters')
    .max(50, 'Building name can be of atmost 50 characters'),
  roadName: z
    .string()
    .trim()
    .min(1, 'Road name should be of atleast 2 characters')
    .max(100, 'Road name can be of atmost 100 characters'),
  area: z
    .string()
    .trim()
    .min(1, 'Area name should be of atleast 2 characters')
    .max(50, 'Area can be of atmost 50 characters'),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Invalid postal code'),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

export const updateAddressSchema = createAddressSchema.partial();
