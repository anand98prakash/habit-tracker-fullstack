import { z } from 'zod';

export const createHabitSchema = z.object({
  name: z.string().trim().min(1, 'Habit name is required').max(100, 'Habit name is too long'),
});

export type CreateHabitInput = z.infer<typeof createHabitSchema>;
