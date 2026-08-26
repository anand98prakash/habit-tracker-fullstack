import { Router } from 'express';
import { handleRegister, handleLogin, handleGetMe } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/register', handleRegister);
router.post('/login', handleLogin);
router.get('/me', authenticateToken, handleGetMe);

export default router;
