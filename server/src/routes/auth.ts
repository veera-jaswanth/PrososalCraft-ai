import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';
import { registerValidation, loginValidation } from '../middleware/validate';

const router = Router();

/**
 * @route   POST /api/auth or /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/', registerValidation, register);
router.post('/register', registerValidation, register);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & get JWT token
 * @access  Public
 */
router.post('/login', loginValidation, login);

/**
 * @route   GET /api/auth/me
 * @desc    Get currently authenticated user info
 * @access  Private
 */
router.get('/me', authMiddleware, getMe);

export default router;
