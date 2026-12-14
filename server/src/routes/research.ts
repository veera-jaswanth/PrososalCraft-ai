import { Router } from 'express';
import { runResearch, getResearch } from '../controllers/researchController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Protect all research endpoints with authMiddleware
router.use(authMiddleware);

/**
 * @route   POST /api/research/:prospectId
 * @desc    Scrape prospect website using Firecrawl and store structured research data
 * @access  Private
 */
router.post('/:prospectId', runResearch);

/**
 * @route   GET /api/research/:prospectId
 * @desc    Fetch the latest stored research data for a prospect
 * @access  Private
 */
router.get('/:prospectId', getResearch);

export default router;
