import { Habit } from '../models/Habit.js';
import { CheckIn } from '../models/CheckIn.js';
import { CreateHabitInput } from '../validators/habit.validator.js';
import { NotFoundError } from '../utils/errors.js';
import { getCurrentLocalDate } from '../utils/timezone.js';
import { calculateStreaks } from './streak.service.js';
import mongoose from 'mongoose';

export async function createHabit(userId: string, input: CreateHabitInput) {
  const habit = await Habit.create({
    userId,
    name: input.name,
  });

  return {
    id: habit._id.toString(),
    name: habit.name,
    createdAt: habit.createdAt,
    updatedAt: habit.updatedAt,
  };
}

export async function getUserHabitsWithStreaks(userId: string, userTimezone: string) {
  const habits = await Habit.find({ userId }).sort({ createdAt: -1 });
  const userCurrentLocalDate = getCurrentLocalDate(userTimezone);

  const habitResults = await Promise.all(
    habits.map(async (habit) => {
      const checkIns = await CheckIn.find({ habitId: habit._id })
        .select('localDate')
        .sort({ localDate: 1 })
        .lean();

      const checkInDateStrings = checkIns.map((c) => c.localDate);

      const { currentStreak, longestStreak } = calculateStreaks(
        checkInDateStrings,
        userCurrentLocalDate
      );

      const checkedInToday = checkInDateStrings.includes(userCurrentLocalDate);

      return {
        id: habit._id.toString(),
        name: habit.name,
        currentStreak,
        longestStreak,
        checkedInToday,
        createdAt: habit.createdAt,
        updatedAt: habit.updatedAt,
      };
    })
  );

  return habitResults;
}

export async function getHabitByIdAndUser(habitId: string, userId: string) {
  if (!mongoose.Types.ObjectId.isValid(habitId)) {
    throw new NotFoundError('HABIT_NOT_FOUND', 'Habit not found or access denied');
  }

  const habit = await Habit.findOne({ _id: habitId, userId });

  if (!habit) {
    throw new NotFoundError('HABIT_NOT_FOUND', 'Habit not found or access denied');
  }

  return habit;
}
