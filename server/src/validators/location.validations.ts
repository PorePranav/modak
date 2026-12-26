import z from 'zod';

export const locationSchema = z.object({
  latitude: z
    .number('Please mark the place on the map')
    .min(-90, 'Please mark the place on the map')
    .max(90, 'Please mark the place on the map'),
  longitude: z
    .number('Please mark the place on the map')
    .min(-180, 'Please mark the place on the map')
    .max(180, 'Please mark the place on the map'),
});

export const pastedLocationSchema = z.object({
  location: z
    .string('Paste the location')
    .trim()
    .min(1, 'Paste the location')
    .max(2000, 'This is too long to be a location'),
});
