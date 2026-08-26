import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { RegisterInput, LoginInput } from '../validators/auth.validator.js';
import { ConflictError, UnauthorizedError } from '../utils/errors.js';
import { generateToken } from '../utils/jwt.js';

export async function registerUser(input: RegisterInput) {
  const existingUser = await User.findOne({ email: input.email });

  if (existingUser) {
    throw new ConflictError('EMAIL_EXISTS', 'An account with this email address already exists.');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    timezone: input.timezone,
  });

  const token = generateToken({ userId: user._id.toString() });

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      timezone: user.timezone,
      createdAt: user.createdAt,
    },
    token,
  };
}

export async function loginUser(input: LoginInput) {
  const user = await User.findOne({ email: input.email }).select('+passwordHash');

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const token = generateToken({ userId: user._id.toString() });

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      timezone: user.timezone,
      createdAt: user.createdAt,
    },
    token,
  };
}
