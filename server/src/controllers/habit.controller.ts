import { Request, Response, NextFunction } from 'express';
import { createHabitSchema } from '../validators/habit.validator.js';
import { createHabit, getUserHabitsWithStreaks } from '../services/habit.service.js';

export async function handleGetHabits(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = req.user!;
    const habits = await getUserHabitsWithStreaks(user.id, user.timezone);
    res.status(200).json({ habits });
  } catch (error) {
    next(error);
  }
}

export async function handleCreateHabit(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = req.user!;
    const input = createHabitSchema.parse(req.body);
    const habit = await createHabit(user.id, input);
    res.status(201).json({ habit });
  } catch (error) {
    next(error);
  }
}
