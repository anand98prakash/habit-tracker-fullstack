import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Habit } from '../types';
import { habitApi } from '../services/api';
import { Navbar } from '../components/Navbar';
import { HabitCard } from '../components/HabitCard';
import { HabitFormModal } from '../components/HabitFormModal';
import { Plus, Flame, RefreshCw, Layers } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const fetchHabits = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await habitApi.getHabits();
      setHabits(data.habits);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch habits');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        {/* Welcome & Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center space-x-2">
              <span>My Habits</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Timezone: <span className="font-semibold text-gray-700">{user?.timezone}</span> • Streaks update strictly on your local calendar day
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={fetchHabits}
              disabled={loading}
              className="p-2 text-gray-600 hover:text-gray-900 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
              title="Refresh habits"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Habit</span>
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && habits.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 h-64 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="h-16 bg-gray-100 rounded-lg"></div>
                  <div className="h-16 bg-gray-100 rounded-lg"></div>
                </div>
                <div className="h-10 bg-gray-200 rounded-lg mt-auto"></div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm mb-6 flex items-center justify-between">
            <span>{errorMsg}</span>
            <button onClick={fetchHabits} className="underline font-semibold ml-4">
              Try again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && habits.length === 0 && !errorMsg && (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center max-w-md mx-auto my-8">
            <div className="inline-flex p-4 bg-blue-50 text-blue-600 rounded-2xl mb-4">
              <Layers className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">No habits yet</h3>
            <p className="text-sm text-gray-500 mt-1 mb-6">
              Create your first habit to start building a daily local calendar streak.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Habit</span>
            </button>
          </div>
        )}

        {/* Habit Cards Grid */}
        {!loading && habits.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {habits.map((habit) => (
              <HabitCard key={habit.id} habit={habit} onUpdated={fetchHabits} />
            ))}
          </div>
        )}

        {/* Habit Form Modal */}
        <HabitFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchHabits}
        />
      </main>
    </div>
  );
};
