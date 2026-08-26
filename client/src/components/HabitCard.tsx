import React, { useState } from 'react';
import { Habit } from '../types';
import { checkInApi } from '../services/api';
import { Flame, Trophy, CheckCircle2, Calendar, AlertCircle } from 'lucide-react';

interface HabitCardProps {
  habit: Habit;
  onUpdated: () => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onUpdated }) => {
  const [backfillDate, setBackfillDate] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleCheckInToday = async () => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await checkInApi.createCheckIn(habit.id);
      setSuccessMsg('Checked in for today!');
      onUpdated();
    } catch (err: any) {
      if (err.error === 'DUPLICATE_CHECKIN') {
        setErrorMsg('This habit is already checked in for this day.');
      } else if (err.error === 'FUTURE_DATE') {
        setErrorMsg('You cannot check in for a future local date.');
      } else {
        setErrorMsg(err.message || 'Failed to check in');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBackfillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backfillDate) return;

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await checkInApi.createCheckIn(habit.id, backfillDate);
      setSuccessMsg(`Checked in for ${backfillDate}!`);
      setBackfillDate('');
      onUpdated();
    } catch (err: any) {
      if (err.error === 'DUPLICATE_CHECKIN') {
        setErrorMsg('This habit is already checked in for this day.');
      } else if (err.error === 'FUTURE_DATE') {
        setErrorMsg('You cannot check in for a future local date.');
      } else {
        setErrorMsg(err.message || 'Failed to backfill check-in');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900 tracking-tight">{habit.name}</h3>
          {habit.checkedInToday ? (
            <span className="inline-flex items-center space-x-1 bg-green-50 text-green-700 border border-green-200 text-xs font-semibold px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Completed Today</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold px-2.5 py-1 rounded-full">
              <span>Pending Today</span>
            </span>
          )}
        </div>

        {/* Streaks Display */}
        <div className="grid grid-cols-2 gap-3 my-4">
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 p-3.5 rounded-lg flex items-center space-x-3">
            <div className="bg-amber-500 text-white p-2 rounded-lg shadow-sm">
              <Flame className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="text-xs font-medium text-amber-800 uppercase tracking-wider">Current Streak</div>
              <div className="text-lg font-extrabold text-amber-950">{habit.currentStreak} {habit.currentStreak === 1 ? 'day' : 'days'}</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 p-3.5 rounded-lg flex items-center space-x-3">
            <div className="bg-blue-600 text-white p-2 rounded-lg shadow-sm">
              <Trophy className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="text-xs font-medium text-blue-800 uppercase tracking-wider">Longest Streak</div>
              <div className="text-lg font-extrabold text-blue-950">{habit.longestStreak} {habit.longestStreak === 1 ? 'day' : 'days'}</div>
            </div>
          </div>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start space-x-2 text-xs text-green-700">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      <div className="space-y-4 pt-2 border-t border-gray-100">
        {/* Complete Today Button */}
        {habit.checkedInToday ? (
          <button
            disabled
            className="w-full py-2.5 bg-gray-100 text-gray-400 font-semibold text-sm rounded-lg flex items-center justify-center space-x-2 cursor-not-allowed border border-gray-200"
          >
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>Completed Today</span>
          </button>
        ) : (
          <button
            onClick={handleCheckInToday}
            disabled={loading}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm rounded-lg transition-colors shadow-sm flex items-center justify-center space-x-2"
          >
            {loading ? 'Recording...' : 'Complete Today'}
          </button>
        )}

        {/* Backfill Section */}
        <form onSubmit={handleBackfillSubmit} className="bg-gray-50 p-3 rounded-lg border border-gray-200">
          <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center space-x-1">
            <Calendar className="w-3.5 h-3.5 text-gray-500" />
            <span>Backfill Missed Check-in</span>
          </label>
          <div className="flex space-x-2">
            <input
              type="date"
              value={backfillDate}
              onChange={(e) => setBackfillDate(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs bg-white border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
            <button
              type="submit"
              disabled={loading || !backfillDate}
              className="px-3 py-1.5 bg-gray-800 hover:bg-gray-900 disabled:opacity-40 text-white text-xs font-medium rounded-md transition-colors"
            >
              Backfill
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
