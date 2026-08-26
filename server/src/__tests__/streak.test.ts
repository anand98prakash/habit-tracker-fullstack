import { describe, it, expect } from 'vitest';
import { calculateStreaks } from '../services/streak.service.js';

describe('Pure Streak Service', () => {
  const TODAY = '2026-08-25';
  const YESTERDAY = '2026-08-24';

  it('returns 0 for current and longest streak when there are no check-ins', () => {
    const result = calculateStreaks([], TODAY);
    expect(result).toEqual({ currentStreak: 0, longestStreak: 0 });
  });

  it('calculates streak of 1 when checked in only today', () => {
    const result = calculateStreaks([TODAY], TODAY);
    expect(result).toEqual({ currentStreak: 1, longestStreak: 1 });
  });

  it('calculates consecutive streak when checked in today and yesterday', () => {
    const checkIns = [YESTERDAY, TODAY];
    const result = calculateStreaks(checkIns, TODAY);
    expect(result).toEqual({ currentStreak: 2, longestStreak: 2 });
  });

  it('calculates multiple consecutive days ending today', () => {
    const checkIns = ['2026-08-21', '2026-08-22', '2026-08-23', '2026-08-24', '2026-08-25'];
    const result = calculateStreaks(checkIns, TODAY);
    expect(result).toEqual({ currentStreak: 5, longestStreak: 5 });
  });

  it('maintains current streak when today is unchecked but yesterday IS checked in', () => {
    // User checked in 22, 23, 24 (yesterday), but has NOT YET checked in today (25)
    const checkIns = ['2026-08-22', '2026-08-23', '2026-08-24'];
    const result = calculateStreaks(checkIns, TODAY);
    expect(result).toEqual({ currentStreak: 3, longestStreak: 3 });
  });

  it('resets current streak to 0 when neither today nor yesterday is checked in', () => {
    // User checked in 21, 22, 23, but missed yesterday (24) and today (25)
    const checkIns = ['2026-08-21', '2026-08-22', '2026-08-23'];
    const result = calculateStreaks(checkIns, TODAY);
    expect(result).toEqual({ currentStreak: 0, longestStreak: 3 });
  });

  it('handles streak gaps correctly', () => {
    // Check-ins on 18, 19 (length 2), gap on 20, check-ins on 21, 22, 23, 24, 25 (length 5)
    const checkIns = ['2026-08-18', '2026-08-19', '2026-08-21', '2026-08-22', '2026-08-23', '2026-08-24', '2026-08-25'];
    const result = calculateStreaks(checkIns, TODAY);
    expect(result).toEqual({ currentStreak: 5, longestStreak: 5 });
  });

  it('distinguishes between longest streak and current streak when historical streak was larger', () => {
    // Past historical streak of 10 days (Aug 1 to Aug 10)
    // Recent streak of 3 days (Aug 23, 24, 25)
    const historical = [
      '2026-08-01', '2026-08-02', '2026-08-03', '2026-08-04', '2026-08-05',
      '2026-08-06', '2026-08-07', '2026-08-08', '2026-08-09', '2026-08-10',
    ];
    const recent = ['2026-08-23', '2026-08-24', '2026-08-25'];
    const result = calculateStreaks([...historical, ...recent], TODAY);

    expect(result.currentStreak).toBe(3);
    expect(result.longestStreak).toBe(10);
  });

  it('recalculates current and longest streaks correctly when backfilling a missing day', () => {
    // Initial state: missing Aug 24
    const beforeBackfill = ['2026-08-22', '2026-08-23', '2026-08-25'];
    const resultBefore = calculateStreaks(beforeBackfill, TODAY);
    expect(resultBefore).toEqual({ currentStreak: 1, longestStreak: 2 });

    // After backfilling Aug 24:
    const afterBackfill = ['2026-08-22', '2026-08-23', '2026-08-24', '2026-08-25'];
    const resultAfter = calculateStreaks(afterBackfill, TODAY);
    expect(resultAfter).toEqual({ currentStreak: 4, longestStreak: 4 });
  });
});
