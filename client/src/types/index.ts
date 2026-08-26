export interface User {
  id: string;
  name: string;
  email: string;
  timezone: string;
  createdAt?: string;
}

export interface Habit {
  id: string;
  name: string;
  currentStreak: number;
  longestStreak: number;
  checkedInToday: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CheckIn {
  id: string;
  habitId: string;
  localDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiError {
  error: string;
  message: string;
}
