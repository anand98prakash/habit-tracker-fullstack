import { Router } from 'express';
import { handleCreateCheckIn, handleGetCheckIns } from '../controllers/checkin.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router({ mergeParams: true });

router.use(authenticateToken);

router.post('/', handleCreateCheckIn);
router.get('/', handleGetCheckIns);

export default router;
