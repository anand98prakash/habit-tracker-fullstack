import { Router } from 'express';
import { handleGetDashboard } from '../controllers/dashboard.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticateToken);

router.get('/', handleGetDashboard);

export default router;
