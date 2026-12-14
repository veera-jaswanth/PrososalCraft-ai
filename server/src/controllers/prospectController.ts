import { Response } from 'express';
import { validationResult } from 'express-validator';
import pool from '../config/db';
import { AuthRequest } from '../middleware/auth';

/**
 * Get all prospects for current authenticated user with optional ILIKE search on company_name
 * GET /api/prospects?search=keyword
 */
export const getProspects = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { search } = req.query;
    let query = 'SELECT * FROM prospects WHERE user_id = $1';
    const queryParams: any[] = [userId];

    if (typeof search === 'string' && search.trim().length > 0) {
      queryParams.push(`%${search.trim()}%`);
      query += ` AND company_name ILIKE $${queryParams.length}`;
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, queryParams);

    return res.status(200).json({
      prospects: result.rows,
      count: result.rows.length,
    });
  } catch (error: any) {
    console.error('Error fetching prospects:', error);
    return res.status(500).json({
      message: 'Internal server error while fetching prospects',
      error: error.message,
    });
  }
};

/**
 * Get single prospect by ID for authenticated user
 * GET /api/prospects/:id
 */
export const getProspectById = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { id } = req.params;

    const query = 'SELECT * FROM prospects WHERE id = $1 AND user_id = $2';
    const result = await pool.query(query, [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Prospect not found' });
    }

    return res.status(200).json({
      prospect: result.rows[0],
    });
  } catch (error: any) {
    console.error('Error fetching prospect by ID:', error);
    return res.status(500).json({
      message: 'Internal server error while fetching prospect',
      error: error.message,
    });
  }
};

/**
 * Create a new prospect for the authenticated user
 * POST /api/prospects
 */
export const createProspect = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    // Check express-validator errors if present
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      company_name,
      website_url,
      industry,
      contact_person,
      contact_email,
      company_description,
    } = req.body;

    if (!company_name) {
      return res.status(400).json({ message: 'Company name is required' });
    }

    const insertQuery = `
      INSERT INTO prospects (
        user_id,
        company_name,
        website_url,
        industry,
        contact_person,
        contact_email,
        company_description
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

    const result = await pool.query(insertQuery, [
      userId,
      company_name.trim(),
      website_url ? website_url.trim() : null,
      industry ? industry.trim() : null,
      contact_person ? contact_person.trim() : null,
      contact_email ? contact_email.toLowerCase().trim() : null,
      company_description ? company_description.trim() : null,
    ]);

    return res.status(201).json({
      message: 'Prospect created successfully',
      prospect: result.rows[0],
    });
  } catch (error: any) {
    console.error('Error creating prospect:', error);
    return res.status(500).json({
      message: 'Internal server error while creating prospect',
      error: error.message,
    });
  }
};

/**
 * Update prospect by ID and verify ownership
 * PUT /api/prospects/:id
 */
export const updateProspect = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    // Check express-validator errors if present
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const {
      company_name,
      website_url,
      industry,
      contact_person,
      contact_email,
      company_description,
    } = req.body;

    // Check existing prospect and ownership
    const checkQuery = 'SELECT * FROM prospects WHERE id = $1 AND user_id = $2';
    const checkResult = await pool.query(checkQuery, [id, userId]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Prospect not found or unauthorized' });
    }

    const current = checkResult.rows[0];

    const updateQuery = `
      UPDATE prospects
      SET
        company_name = $1,
        website_url = $2,
        industry = $3,
        contact_person = $4,
        contact_email = $5,
        company_description = $6,
        updated_at = NOW()
      WHERE id = $7 AND user_id = $8
      RETURNING *;
    `;

    const updatedResult = await pool.query(updateQuery, [
      company_name !== undefined ? company_name.trim() : current.company_name,
      website_url !== undefined ? website_url?.trim() : current.website_url,
      industry !== undefined ? industry?.trim() : current.industry,
      contact_person !== undefined ? contact_person?.trim() : current.contact_person,
      contact_email !== undefined ? contact_email?.toLowerCase().trim() : current.contact_email,
      company_description !== undefined ? company_description?.trim() : current.company_description,
      id,
      userId,
    ]);

    return res.status(200).json({
      message: 'Prospect updated successfully',
      prospect: updatedResult.rows[0],
    });
  } catch (error: any) {
    console.error('Error updating prospect:', error);
    return res.status(500).json({
      message: 'Internal server error while updating prospect',
      error: error.message,
    });
  }
};

/**
 * Delete prospect by ID and verify ownership
 * DELETE /api/prospects/:id
 */
export const deleteProspect = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { id } = req.params;

    const deleteQuery = 'DELETE FROM prospects WHERE id = $1 AND user_id = $2 RETURNING id';
    const result = await pool.query(deleteQuery, [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Prospect not found or unauthorized' });
    }

    return res.status(200).json({
      message: 'Prospect deleted successfully',
      id: result.rows[0].id,
    });
  } catch (error: any) {
    console.error('Error deleting prospect:', error);
    return res.status(500).json({
      message: 'Internal server error while deleting prospect',
      error: error.message,
    });
  }
};
