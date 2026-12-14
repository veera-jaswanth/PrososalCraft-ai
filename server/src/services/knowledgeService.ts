// Knowledge Service — PostgreSQL-based implementation. Pending Memento MCP integration.

import pool from '../config/db';

export interface KnowledgeItem {
  id: number;
  user_id: number;
  title: string;
  content: string;
  category: string;
  tags?: string | null;
  is_approved: boolean;
  source?: string;
  created_at: Date | string;
  updated_at: Date | string;
}

/**
 * Searches approved knowledge base items for a given user using case-insensitive substring matching.
 * Searches across title, content, and category.
 *
 * @param userId - ID of the user owning the knowledge items
 * @param query - Search term / keywords
 * @param limit - Maximum number of items to return (default 10)
 * @returns Array of matching approved knowledge items
 */
export const searchRelevantKnowledge = async (
  userId: number,
  query: string,
  limit: number = 10
): Promise<KnowledgeItem[]> => {
  try {
    const trimmedQuery = query?.trim() || '';

    // If query is empty, return latest approved knowledge items up to limit
    if (!trimmedQuery) {
      const defaultQuery = `
        SELECT *
        FROM knowledge_items
        WHERE user_id = $1 AND is_approved = true
        ORDER BY updated_at DESC
        LIMIT $2;
      `;
      const result = await pool.query(defaultQuery, [userId, limit]);
      return result.rows;
    }

    const searchQuery = `
      SELECT *
      FROM knowledge_items
      WHERE user_id = $1
        AND is_approved = true
        AND (
          title ILIKE $2
          OR content ILIKE $2
          OR category ILIKE $2
          OR tags ILIKE $2
        )
      ORDER BY updated_at DESC
      LIMIT $3;
    `;

    const searchPattern = `%${trimmedQuery}%`;
    const result = await pool.query(searchQuery, [userId, searchPattern, limit]);
    return result.rows;
  } catch (error: any) {
    console.error('[KnowledgeService] Error searching relevant knowledge:', error);
    throw new Error(`Failed to search knowledge items: ${error.message}`);
  }
};

/**
 * Retrieves all approved knowledge items for a specific user.
 *
 * @param userId - ID of the user owning the knowledge items
 * @returns Array of all approved knowledge items for the user
 */
export const getApprovedKnowledge = async (userId: number): Promise<KnowledgeItem[]> => {
  try {
    const query = `
      SELECT *
      FROM knowledge_items
      WHERE user_id = $1 AND is_approved = true
      ORDER BY category ASC, updated_at DESC;
    `;

    const result = await pool.query(query, [userId]);
    return result.rows;
  } catch (error: any) {
    console.error('[KnowledgeService] Error fetching approved knowledge:', error);
    throw new Error(`Failed to fetch approved knowledge items: ${error.message}`);
  }
};

export default {
  searchRelevantKnowledge,
  getApprovedKnowledge,
};
