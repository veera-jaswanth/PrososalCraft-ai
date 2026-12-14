import { Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../middleware/auth';

/**
 * List all knowledge items for the authenticated user
 * Supports ?category= and ?search= query parameters
 * GET /api/knowledge
 */
export const getKnowledgeItems = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { category, search } = req.query;
    let query = 'SELECT * FROM knowledge_items WHERE user_id = $1';
    const queryParams: any[] = [userId];

    if (typeof category === 'string' && category.trim().length > 0) {
      queryParams.push(category.trim());
      query += ` AND category = $${queryParams.length}`;
    }

    if (typeof search === 'string' && search.trim().length > 0) {
      queryParams.push(`%${search.trim()}%`);
      query += ` AND (title ILIKE $${queryParams.length} OR content ILIKE $${queryParams.length} OR tags ILIKE $${queryParams.length})`;
    }

    query += ' ORDER BY updated_at DESC, created_at DESC';

    const result = await pool.query(query, queryParams);

    return res.status(200).json({
      items: result.rows,
      count: result.rows.length,
    });
  } catch (error: any) {
    console.error('[KnowledgeController] Error in getKnowledgeItems:', error);
    return res.status(500).json({
      message: 'Internal server error while fetching knowledge items',
      error: error.message,
    });
  }
};

/**
 * Create a new knowledge item for the authenticated user
 * POST /api/knowledge
 */
export const createKnowledgeItem = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { title, content, category, tags, is_approved, source } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }

    if (!content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const insertQuery = `
      INSERT INTO knowledge_items (
        user_id,
        title,
        content,
        category,
        tags,
        is_approved,
        source
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

    const result = await pool.query(insertQuery, [
      userId,
      title.trim(),
      content.trim(),
      category ? category.trim() : 'general',
      tags ? tags.trim() : null,
      typeof is_approved === 'boolean' ? is_approved : false,
      source ? source.trim() : 'manual',
    ]);

    return res.status(201).json({
      message: 'Knowledge item created successfully',
      item: result.rows[0],
    });
  } catch (error: any) {
    console.error('[KnowledgeController] Error in createKnowledgeItem:', error);
    return res.status(500).json({
      message: 'Internal server error while creating knowledge item',
      error: error.message,
    });
  }
};

/**
 * Update an existing knowledge item and verify ownership
 * PUT /api/knowledge/:id
 */
export const updateKnowledgeItem = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { id } = req.params;
    const { title, content, category, tags, is_approved, source } = req.body;

    // Check item existence and ownership
    const checkQuery = 'SELECT * FROM knowledge_items WHERE id = $1 AND user_id = $2';
    const checkResult = await pool.query(checkQuery, [id, userId]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Knowledge item not found or unauthorized' });
    }

    const existing = checkResult.rows[0];

    const updateQuery = `
      UPDATE knowledge_items
      SET
        title = $1,
        content = $2,
        category = $3,
        tags = $4,
        is_approved = $5,
        source = $6,
        updated_at = NOW()
      WHERE id = $7 AND user_id = $8
      RETURNING *;
    `;

    const result = await pool.query(updateQuery, [
      title !== undefined ? title.trim() : existing.title,
      content !== undefined ? content.trim() : existing.content,
      category !== undefined ? category.trim() : existing.category,
      tags !== undefined ? (tags ? tags.trim() : null) : existing.tags,
      is_approved !== undefined ? Boolean(is_approved) : existing.is_approved,
      source !== undefined ? source.trim() : existing.source,
      id,
      userId,
    ]);

    return res.status(200).json({
      message: 'Knowledge item updated successfully',
      item: result.rows[0],
    });
  } catch (error: any) {
    console.error('[KnowledgeController] Error in updateKnowledgeItem:', error);
    return res.status(500).json({
      message: 'Internal server error while updating knowledge item',
      error: error.message,
    });
  }
};

/**
 * Delete a knowledge item by ID and verify ownership
 * DELETE /api/knowledge/:id
 */
export const deleteKnowledgeItem = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { id } = req.params;

    const deleteQuery = 'DELETE FROM knowledge_items WHERE id = $1 AND user_id = $2 RETURNING id';
    const result = await pool.query(deleteQuery, [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Knowledge item not found or unauthorized' });
    }

    return res.status(200).json({
      message: 'Knowledge item deleted successfully',
      id: result.rows[0].id,
    });
  } catch (error: any) {
    console.error('[KnowledgeController] Error in deleteKnowledgeItem:', error);
    return res.status(500).json({
      message: 'Internal server error while deleting knowledge item',
      error: error.message,
    });
  }
};

export default {
  getKnowledgeItems,
  createKnowledgeItem,
  updateKnowledgeItem,
  deleteKnowledgeItem,
};
