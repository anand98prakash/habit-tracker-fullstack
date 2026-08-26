import { CheckIn } from '../models/CheckIn.js';
import { CreateCheckInInput } from '../validators/checkin.validator.js';
import { AppError, ConflictError } from '../utils/errors.js';
import { getCurrentLocalDate, isFutureLocalDate } from '../utils/timezone.js';
import { calculateStreaks } from './streak.service.js';
import { getHabitByIdAndUser } from './habit.service.js';

export async function createCheckIn(
  habitId: string,
  userId: string,
  userTimezone: string,
  input: CreateCheckInInput
) {
  // 1. Verify habit exists and belongs to the authenticated user
  const habit = await getHabitByIdAndUser(habitId, userId);

  // 2. Calculate user's current local date
  const userCurrentLocalDate = getCurrentLocalDate(userTimezone);

  // 3. Determine target check-in local date string ('YYYY-MM-DD')
  const targetLocalDateStr = input.date ? input.date : userCurrentLocalDate;

  // 4. Reject future local dates
  if (isFutureLocalDate(targetLocalDateStr, userCurrentLocalDate)) {
    throw new AppError(400, 'FUTURE_DATE', 'You cannot check in for a future local date.');
  }

  // 5. Check for existing duplicate check-in (using String localDate)
  const existingCheckIn = await CheckIn.findOne({
    habitId: habit._id,
    localDate: targetLocalDateStr,
  });

  if (existingCheckIn) {
    throw new ConflictError(
      'DUPLICATE_CHECKIN',
      'This habit already has a check-in for this local day.'
    );
  }

  // 6. Create CheckIn record storing localDate as String
  const checkIn = await CheckIn.create({
    habitId: habit._id,
    localDate: targetLocalDateStr,
  });

  // 7. Fetch all check-ins for the habit to recalculate streaks
  const allCheckIns = await CheckIn.find({ habitId: habit._id })
    .select('localDate')
    .sort({ localDate: 1 })
    .lean();

  const checkInDateStrings = allCheckIns.map((c) => c.localDate);

  const { currentStreak, longestStreak } = calculateStreaks(
    checkInDateStrings,
    userCurrentLocalDate
  );

  const checkedInToday = checkInDateStrings.includes(userCurrentLocalDate);

  return {
    message: 'Check-in recorded successfully',
    checkIn: {
      id: checkIn._id.toString(),
      habitId: checkIn.habitId.toString(),
      localDate: checkIn.localDate,
      createdAt: checkIn.createdAt,
    },
    habit: {
      id: habit._id.toString(),
      name: habit.name,
      currentStreak,
      longestStreak,
      checkedInToday,
    },
  };
}

export async function getCheckInsForHabit(
  habitId: string,
  userId: string
) {
  // Verify habit ownership
  const habit = await getHabitByIdAndUser(habitId, userId);

  const checkIns = await CheckIn.find({ habitId: habit._id })
    .sort({ localDate: -1 })
    .lean();

  return checkIns.map((c) => ({
    id: c._id.toString(),
    habitId: c.habitId.toString(),
    localDate: c.localDate,
    createdAt: c.createdAt,
  }));
}
