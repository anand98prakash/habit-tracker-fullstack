import { Request, Response, NextFunction } from 'express';
import { createCheckInSchema } from '../validators/checkin.validator.js';
import { createCheckIn, getCheckInsForHabit } from '../services/checkin.service.js';

export async function handleCreateCheckIn(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = req.user!;
    const { habitId } = req.params;
    const input = createCheckInSchema.parse(req.body);

    const result = await createCheckIn(habitId, user.id, user.timezone, input);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function handleGetCheckIns(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = req.user!;
    const { habitId } = req.params;

    const checkIns = await getCheckInsForHabit(habitId, user.id);
    res.status(200).json({ checkIns });
  } catch (error) {
    next(error);
  }
}
