import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Flame, Globe, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-amber-100 p-2 rounded-lg text-amber-600">
            <Flame className="w-6 h-6 fill-amber-500" />
          </div>
          <span className="font-bold text-xl tracking-tight text-gray-900">HabitTracker</span>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex items-center space-x-3 text-xs bg-gray-100 px-3 py-1.5 rounded-full text-gray-700">
            <span className="flex items-center space-x-1 font-medium">
              <UserIcon className="w-3.5 h-3.5 text-gray-500" />
              <span>{user.name}</span>
            </span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center space-x-1 text-gray-600">
              <Globe className="w-3.5 h-3.5 text-blue-500" />
              <span>{user.timezone}</span>
            </span>
          </div>

          <button
            onClick={logout}
            className="flex items-center space-x-1 text-sm text-gray-600 hover:text-red-600 font-medium transition-colors px-2 py-1 rounded-md"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
