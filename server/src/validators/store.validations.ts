import z from 'zod';

const date = z.iso.date('Date must be in YYYY-MM-DD format');

export const updateStoreSettingsSchema = z.object({
  isPaused: z.boolean('Paused should be true or false').optional(),
  pauseMessage: z
    .string('Message should be text')
    .trim()
    .max(200, 'Message can be at most 200 characters')
    .optional(),
});

export const blockDateSchema = z.object({
  date,
  reason: z
    .string('Reason should be text')
    .trim()
    .max(100, 'Reason can be at most 100 characters')
    .optional(),
});

export const unblockDateSchema = z.object({ date });

export type UpdateStoreSettingsInput = z.infer<
  typeof updateStoreSettingsSchema
>;
export type BlockDateInput = z.infer<typeof blockDateSchema>;
