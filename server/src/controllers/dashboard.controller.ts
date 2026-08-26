import { Request, Response, NextFunction } from 'express';
import { getUserHabitsWithStreaks } from '../services/habit.service.js';

export async function handleGetDashboard(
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
