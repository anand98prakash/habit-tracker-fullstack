import { addDaysToLocalDate, compareLocalDates } from '../utils/timezone.js';

export interface StreakResult {
  currentStreak: number;
  longestStreak: number;
}

/**
 * Pure streak calculation service.
 * Operates strictly on date-only 'YYYY-MM-DD' strings.
 *
 * Business Rules:
 * 1. currentStreak:
 *    - If today is checked in: count consecutive days backwards starting from today.
 *    - If today is NOT checked in, but yesterday IS checked in: count consecutive days backwards starting from yesterday.
 *    - If neither today nor yesterday is checked in: currentStreak = 0.
 * 2. longestStreak:
 *    - The maximum length of any continuous sequence of local calendar days in check-in history.
 */
export function calculateStreaks(
  checkInDates: string[],
  userCurrentLocalDate: string
): StreakResult {
  if (!checkInDates || checkInDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Deduplicate and sort dates chronologically (ascending)
  const uniqueDates = Array.from(new Set(checkInDates)).sort(compareLocalDates);
  const dateSet = new Set(uniqueDates);

  // 1. Calculate Longest Streak
  let longestStreak = 0;
  if (uniqueDates.length > 0) {
    let currentSequence = 1;
    let maxSequence = 1;

    for (let i = 1; i < uniqueDates.length; i++) {
      const prevDate = uniqueDates[i - 1];
      const currDate = uniqueDates[i];
      const expectedNext = addDaysToLocalDate(prevDate, 1);

      if (currDate === expectedNext) {
        currentSequence += 1;
      } else {
        maxSequence = Math.max(maxSequence, currentSequence);
        currentSequence = 1;
      }
    }
    longestStreak = Math.max(maxSequence, currentSequence);
  }

  // 2. Calculate Current Streak
  const todayStr = userCurrentLocalDate;
  const yesterdayStr = addDaysToLocalDate(todayStr, -1);

  let currentStreak = 0;
  let startCheckDate: string | null = null;

  if (dateSet.has(todayStr)) {
    startCheckDate = todayStr;
  } else if (dateSet.has(yesterdayStr)) {
    startCheckDate = yesterdayStr;
  }

  if (startCheckDate) {
    let checkDate = startCheckDate;
    while (dateSet.has(checkDate)) {
      currentStreak += 1;
      checkDate = addDaysToLocalDate(checkDate, -1);
    }
  }

  return {
    currentStreak,
    longestStreak,
  };
}
