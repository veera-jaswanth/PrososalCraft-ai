import { Router } from 'express';
import {
  getProposals,
  getProposalById,
  generateProposal,
  updateProposal,
  deleteProposal,
  regenerateSection,
  exportProposalPDF,
} from '../controllers/proposalController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Protect all proposal endpoints with authMiddleware
router.use(authMiddleware);

/**
 * @route   GET /api/proposals
 * @desc    Get all proposals for logged-in user
 * @access  Private
 */
router.get('/', getProposals);

/**
 * @route   POST /api/proposals/generate
 * @desc    Generate a new proposal with Gemini AI, research, and knowledge context
 * @access  Private
 */
router.post('/generate', generateProposal);

/**
 * @route   GET /api/proposals/:id
 * @desc    Get single proposal details by ID
 * @access  Private
 */
router.get('/:id', getProposalById);

/**
 * @route   PUT /api/proposals/:id
 * @desc    Update an existing proposal
 * @access  Private
 */
router.put('/:id', updateProposal);

/**
 * @route   DELETE /api/proposals/:id
 * @desc    Delete a proposal by ID
 * @access  Private
 */
router.delete('/:id', deleteProposal);

/**
 * @route   GET /api/proposals/:id/pdf
 * @desc    Generate and download a PDF for a proposal
 * @access  Private
 */
router.get('/:id/pdf', exportProposalPDF);

/**
 * @route   POST /api/proposals/:id/regenerate-section
 * @desc    Regenerate a single proposal section using Gemini AI
 * @access  Private
 */
router.post('/:id/regenerate-section', regenerateSection);

export default router;
