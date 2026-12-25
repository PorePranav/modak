import z from 'zod';

import { MAX_REPORT_DAYS } from '../config/store.config';
import { customerTypeSchema } from './customer.validations';

const DAY_MS = 24 * 60 * 60 * 1000;

export const salesReportQuerySchema = z
  .object({
    from: z.iso.date('From date must be in YYYY-MM-DD format'),
    to: z.iso.date('To date must be in YYYY-MM-DD format'),
    customerType: customerTypeSchema.optional(),
  })
  .refine(
    ({ from, to }) => from <= to,
    'From date should be before the to date',
  )
  .refine(
    ({ from, to }) =>
      (Date.parse(to) - Date.parse(from)) / DAY_MS < MAX_REPORT_DAYS,
    'Choose a period of one year or less',
  );
