import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): Response {
  // 1. Handle Known AppErrors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
    });
  }

  // 2. Handle Zod Validation Errors
  if (err instanceof ZodError) {
    const firstIssue = err.errors[0];
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: firstIssue ? firstIssue.message : 'Invalid request data',
    });
  }

  // 3. Handle MongoDB Duplicate Key Errors (E11000)
  if (err.name === 'MongoServerError' && (err as any).code === 11000) {
    const keyPattern = (err as any).keyPattern || {};
    const keyPatternKeys = Object.keys(keyPattern);

    if (keyPatternKeys.includes('habitId') && keyPatternKeys.includes('localDate')) {
      return res.status(409).json({
        error: 'DUPLICATE_CHECKIN',
        message: 'This habit already has a check-in for this local day.',
      });
    }

    if (keyPatternKeys.includes('email')) {
      return res.status(409).json({
        error: 'EMAIL_EXISTS',
        message: 'An account with this email address already exists.',
      });
    }

    return res.status(409).json({
      error: 'CONFLICT',
      message: 'A duplicate record already exists.',
    });
  }

  // 4. Default 500 Server Error (never leak internal details or stack traces)
  console.error('Unhandled Error:', err);
  return res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected server error occurred.',
  });
}
