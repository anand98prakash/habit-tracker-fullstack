import { z } from 'zod';
import { isValidIanaTimezone } from '../utils/timezone.js';

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long'),
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  timezone: z.string().trim().refine(
    (tz) => isValidIanaTimezone(tz),
    { message: 'Invalid IANA timezone identifier' }
  ),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
