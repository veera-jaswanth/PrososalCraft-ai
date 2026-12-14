import { Router } from 'express';
import {
  getKnowledgeItems,
  createKnowledgeItem,
  updateKnowledgeItem,
  deleteKnowledgeItem,
} from '../controllers/knowledgeController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Protect all knowledge endpoints with authMiddleware
router.use(authMiddleware);

/**
 * @route   GET /api/knowledge
 * @desc    List all knowledge items for user (supports ?category= and ?search=)
 * @access  Private
 */
router.get('/', getKnowledgeItems);

/**
 * @route   POST /api/knowledge
 * @desc    Create a new knowledge item
 * @access  Private
 */
router.post('/', createKnowledgeItem);

/**
 * @route   PUT /api/knowledge/:id
 * @desc    Update an existing knowledge item
 * @access  Private
 */
router.put('/:id', updateKnowledgeItem);

/**
 * @route   DELETE /api/knowledge/:id
 * @desc    Delete a knowledge item
 * @access  Private
 */
router.delete('/:id', deleteKnowledgeItem);

export default router;
