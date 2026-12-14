import { Router } from 'express';
import { getStats } from '../controllers/dashboardController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Protect all dashboard routes
router.use(authMiddleware);

/**
 * @route   GET /api/dashboard/stats
 * @desc    Get dashboard metrics: prospect counts, proposal counts, recent items, activity
 * @access  Private
 */
router.get('/stats', getStats);

/**
 * @route   GET /api/dashboard/activity
 * @desc    Alias that returns combined activity from /stats (kept for backward compatibility)
 * @access  Private
 */
router.get('/activity', async (req, res) => {
  // Forward to getStats handler then pluck the activity array
  const { getStats: gs } = await import('../controllers/dashboardController');
  // We can just call the controller directly
  return gs(req as any, res);
});

export default router;
