import { Router } from 'express';
import { handleGetHabits, handleCreateHabit } from '../controllers/habit.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticateToken);

router.get('/', handleGetHabits);
router.post('/', handleCreateHabit);

export default router;
