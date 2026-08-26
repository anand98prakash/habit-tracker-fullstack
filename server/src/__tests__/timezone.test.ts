import { describe, it, expect } from 'vitest';
import {
  isValidIanaTimezone,
  getCurrentLocalDate,
  convertInstantToLocalDate,
  compareLocalDates,
  addDaysToLocalDate,
  isFutureLocalDate,
} from '../utils/timezone.js';

describe('Timezone Utility Module', () => {
  describe('isValidIanaTimezone', () => {
    it('validates correct IANA timezones', () => {
      expect(isValidIanaTimezone('Asia/Kolkata')).toBe(true);
      expect(isValidIanaTimezone('America/New_York')).toBe(true);
      expect(isValidIanaTimezone('UTC')).toBe(true);
      expect(isValidIanaTimezone('Europe/London')).toBe(true);
      expect(isValidIanaTimezone('Asia/Tokyo')).toBe(true);
    });

    it('rejects invalid or malformed timezones', () => {
      expect(isValidIanaTimezone('Invalid/Timezone')).toBe(false);
      expect(isValidIanaTimezone('')).toBe(false);
      expect(isValidIanaTimezone('UTC+5:30')).toBe(false);
      expect(isValidIanaTimezone('12345')).toBe(false);
    });
  });

  describe('CRITICAL TIMEZONE BOUNDARY TESTS', () => {
    it('correctly calculates user local date across UTC/local-date boundary (Asia/Kolkata)', () => {
      // 2026-08-24 18:45:00 UTC corresponds to 2026-08-25 00:15:00 IST (+05:30)
      const utcInstant = new Date('2026-08-24T18:45:00.000Z');

      const kolkataLocalDate = convertInstantToLocalDate(utcInstant, 'Asia/Kolkata');
      const utcDate = convertInstantToLocalDate(utcInstant, 'UTC');

      expect(kolkataLocalDate).toBe('2026-08-25');
      expect(utcDate).toBe('2026-08-24');
    });

    it('handles exact Asia/Kolkata midnight boundary transition', () => {
      // 18:29:59 UTC = 23:59:59 IST (Local Date: 2026-08-24)
      const justBeforeMidnight = new Date('2026-08-24T18:29:59.000Z');
      expect(convertInstantToLocalDate(justBeforeMidnight, 'Asia/Kolkata')).toBe('2026-08-24');

      // 18:30:00 UTC = 00:00:00 IST (Local Date: 2026-08-25)
      const exactMidnight = new Date('2026-08-24T18:30:00.000Z');
      expect(convertInstantToLocalDate(exactMidnight, 'Asia/Kolkata')).toBe('2026-08-25');
    });

    it('handles exact America/New_York EDT (-04:00) midnight boundary transition', () => {
      // 03:59:59 UTC on 2026-08-25 = 23:59:59 EDT on 2026-08-24
      const justBeforeMidnightNY = new Date('2026-08-25T03:59:59.000Z');
      expect(convertInstantToLocalDate(justBeforeMidnightNY, 'America/New_York')).toBe('2026-08-24');

      // 04:00:00 UTC on 2026-08-25 = 00:00:00 EDT on 2026-08-25
      const exactMidnightNY = new Date('2026-08-25T04:00:00.000Z');
      expect(convertInstantToLocalDate(exactMidnightNY, 'America/New_York')).toBe('2026-08-25');
    });
  });

  describe('Date Helpers', () => {
    it('compares local date strings chronologically', () => {
      expect(compareLocalDates('2026-08-24', '2026-08-25')).toBeLessThan(0);
      expect(compareLocalDates('2026-08-25', '2026-08-25')).toBe(0);
      expect(compareLocalDates('2026-08-26', '2026-08-25')).toBeGreaterThan(0);
    });

    it('adds and subtracts days correctly across month/year boundaries', () => {
      expect(addDaysToLocalDate('2026-08-25', -1)).toBe('2026-08-24');
      expect(addDaysToLocalDate('2026-08-01', -1)).toBe('2026-07-31');
      expect(addDaysToLocalDate('2025-12-31', 1)).toBe('2026-01-01');
      expect(addDaysToLocalDate('2026-02-28', 1)).toBe('2026-03-01'); // Non-leap year
    });

    it('identifies future local dates correctly', () => {
      const today = '2026-08-25';
      expect(isFutureLocalDate('2026-08-26', today)).toBe(true);
      expect(isFutureLocalDate('2026-08-25', today)).toBe(false);
      expect(isFutureLocalDate('2026-08-24', today)).toBe(false);
    });
  });
});
