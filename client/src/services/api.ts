import axios from 'axios';
import { AuthResponse, User, Habit, CheckIn } from '../types';

// const api = axios.create({
//   baseURL: '/api',

// const api = axios.create({
//   baseURL: "https://habit-tracker-6kos.onrender.com/api",
//   headers: {
//     "Content-Type": "application/json",
//   },
// });


const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error normalization
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.data) {
      return Promise.reject(error.response.data);
    }
    return Promise.reject({
      error: 'NETWORK_ERROR',
      message: error.message || 'Network request failed',
    });
  }
);

export const authApi = {
  register: async (data: { name: string; email: string; password: string; timezone: string }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/register', data);
    return res.data;
  },
  login: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/login', data);
    return res.data;
  },
  getMe: async (): Promise<{ user: User }> => {
    const res = await api.get<{ user: User }>('/auth/me');
    return res.data;
  },
};

export const habitApi = {
  getHabits: async (): Promise<{ habits: Habit[] }> => {
    const res = await api.get<{ habits: Habit[] }>('/habits');
    return res.data;
  },
  createHabit: async (data: { name: string }): Promise<{ habit: Habit }> => {
    const res = await api.post<{ habit: Habit }>('/habits', data);
    return res.data;
  },
};

export const checkInApi = {
  createCheckIn: async (
    habitId: string,
    date?: string
  ): Promise<{ message: string; checkIn: CheckIn; habit: Habit }> => {
    const res = await api.post<{ message: string; checkIn: CheckIn; habit: Habit }>(
      `/habits/${habitId}/check-ins`,
      date ? { date } : {}
    );
    return res.data;
  },
  getCheckIns: async (habitId: string): Promise<{ checkIns: CheckIn[] }> => {
    const res = await api.get<{ checkIns: CheckIn[] }>(`/habits/${habitId}/check-ins`);
    return res.data;
  },
};

export default api;
