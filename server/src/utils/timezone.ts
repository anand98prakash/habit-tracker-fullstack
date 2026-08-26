import { formatInTimeZone } from 'date-fns-tz';
import { parseISO, isValid } from 'date-fns';

/**
 * Centralized Timezone Utility Module
 * All user-local-date calculations are strictly managed here.
 * Never manually calculate offsets (+05:30, -04:00, etc.).
 */

/**
 * Validates if the given string is a valid IANA timezone identifier.
 */
export function isValidIanaTimezone(timezone: string): boolean {
  if (!timezone || typeof timezone !== 'string') {
    return false;
  }
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns the user's current local date in 'YYYY-MM-DD' format based on their IANA timezone.
 * Accepts an optional reference date for testing specific UTC timestamps.
 */
export function getCurrentLocalDate(timezone: string, referenceDate: Date = new Date()): string {
  if (!isValidIanaTimezone(timezone)) {
    throw new Error(`Invalid IANA timezone: ${timezone}`);
  }
  return formatInTimeZone(referenceDate, timezone, 'yyyy-MM-dd');
}

/**
 * Converts a given instant (Date) to a 'YYYY-MM-DD' local date string in the target IANA timezone.
 */
export function convertInstantToLocalDate(instant: Date, timezone: string): string {
  if (!isValidIanaTimezone(timezone)) {
    throw new Error(`Invalid IANA timezone: ${timezone}`);
  }
  return formatInTimeZone(instant, timezone, 'yyyy-MM-dd');
}

/**
 * Validates if a string matches 'YYYY-MM-DD' format and represents a real calendar date.
 */
export function isValidDateString(dateStr: string): boolean {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const parsed = parseISO(dateStr);
  return isValid(parsed);
}

/**
 * Compares two 'YYYY-MM-DD' date strings.
 * Returns < 0 if date1 < date2, 0 if date1 === date2, > 0 if date1 > date2.
 */
export function compareLocalDates(date1Str: string, date2Str: string): number {
  return date1Str.localeCompare(date2Str);
}

/**
 * Adds an integer number of days to a 'YYYY-MM-DD' local date string.
 * Example: addDaysToLocalDate('2026-08-25', -1) => '2026-08-24'
 */
export function addDaysToLocalDate(dateStr: string, days: number): string {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10) - 1; // 0-indexed
  const day = parseInt(dayStr, 10);

  const utcDate = new Date(Date.UTC(year, month, day + days));
  const resultYear = utcDate.getUTCFullYear();
  const resultMonth = String(utcDate.getUTCMonth() + 1).padStart(2, '0');
  const resultDay = String(utcDate.getUTCDate()).padStart(2, '0');

  return `${resultYear}-${resultMonth}-${resultDay}`;
}

/**
 * Checks if a requested local date string is in the future relative to the user's current local date.
 */
export function isFutureLocalDate(requestedDateStr: string, userCurrentLocalDateStr: string): boolean {
  return compareLocalDates(requestedDateStr, userCurrentLocalDateStr) > 0;
}
