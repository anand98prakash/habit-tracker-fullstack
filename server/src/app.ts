import express, { Express } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import habitRoutes from './routes/habit.routes.js';
import checkinRoutes from './routes/checkin.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

export function createApp(): Express {
  const app = express();

  // app.use(cors({
  //   origin: process.env.CLIENT_URL || '*',
  //   credentials: true,
  // }));


  app.use(
    cors({
      origin: [
        "http://localhost:5173",
        "https://habit-tracker-frontend-z0wf.onrender.com",
      ],
    }),
  );

  app.use(express.json());

  // Mount API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/habits', habitRoutes);
  app.use('/api/habits/:habitId/check-ins', checkinRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Centralized Error Handling Middleware
  app.use(errorHandler);

  return app;
}
