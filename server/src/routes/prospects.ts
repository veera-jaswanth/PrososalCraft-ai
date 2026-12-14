import { Router } from 'express';
import {
  getProspects,
  getProspectById,
  createProspect,
  updateProspect,
  deleteProspect,
} from '../controllers/prospectController';
import { authMiddleware } from '../middleware/auth';
import { prospectValidation } from '../middleware/validate';

const router = Router();

// Protect all prospect routes with authMiddleware
router.use(authMiddleware);

/**
 * @route   GET /api/prospects
 * @desc    Get all prospects for logged-in user (supports ?search= query)
 * @access  Private
 */
router.get('/', getProspects);

/**
 * @route   GET /api/prospects/:id
 * @desc    Get single prospect details by ID
 * @access  Private
 */
router.get('/:id', getProspectById);

/**
 * @route   POST /api/prospects
 * @desc    Create a new prospect
 * @access  Private
 */
router.post('/', prospectValidation, createProspect);

/**
 * @route   PUT /api/prospects/:id
 * @desc    Update an existing prospect
 * @access  Private
 */
router.put('/:id', prospectValidation, updateProspect);

/**
 * @route   DELETE /api/prospects/:id
 * @desc    Delete a prospect
 * @access  Private
 */
router.delete('/:id', deleteProspect);

export default router;
