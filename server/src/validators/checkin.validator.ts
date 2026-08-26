import { z } from 'zod';
import { isValidDateString } from '../utils/timezone.js';

export const createCheckInSchema = z.object({
  date: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => val === undefined || isValidDateString(val),
      { message: 'Date must be a valid local date string in YYYY-MM-DD format' }
    ),
});

export type CreateCheckInInput = z.infer<typeof createCheckInSchema>;
