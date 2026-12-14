import { Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../middleware/auth';

/**
 * Get dashboard statistics for authenticated user
 * GET /api/dashboard/stats
 */
export const getStats = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    // 1. Total prospects count
    const prospectsCountResult = await pool.query(
      `SELECT COUNT(*)::int AS count FROM prospects WHERE user_id = $1`,
      [userId]
    );
    const totalProspects: number = prospectsCountResult.rows[0]?.count || 0;

    // 2. Proposal stats (total, draft, completed)
    let totalProposals = 0;
    let draftProposals = 0;
    let completedProposals = 0;

    try {
      const proposalStatsResult = await pool.query(
        `SELECT
           COUNT(*)::int AS total,
           COUNT(*) FILTER (WHERE LOWER(status) IN ('draft','editing'))::int AS drafts,
           COUNT(*) FILTER (WHERE LOWER(status) = 'completed')::int AS completed
         FROM proposals
         WHERE user_id = $1`,
        [userId]
      );
      const pRow = proposalStatsResult.rows[0] || {};
      totalProposals = pRow.total || 0;
      draftProposals = pRow.drafts || 0;
      completedProposals = pRow.completed || 0;
    } catch (err) {
      console.warn('[Dashboard] proposals table query failed — defaulting to 0');
    }

    // 3. Recent 5 proposals with prospect info
    let recentProposals: any[] = [];
    try {
      const recentProposalsResult = await pool.query(
        `SELECT
           p.id, p.title, p.status, p.created_at, p.updated_at,
           pr.company_name AS prospect_name
         FROM proposals p
         LEFT JOIN prospects pr ON p.prospect_id = pr.id
         WHERE p.user_id = $1
         ORDER BY p.updated_at DESC, p.created_at DESC
         LIMIT 5`,
        [userId]
      );
      recentProposals = recentProposalsResult.rows;
    } catch (err) {
      console.warn('[Dashboard] recent proposals query failed');
    }

    // 4. Recent 5 prospects
    const recentProspectsResult = await pool.query(
      `SELECT id, company_name, industry, contact_person, contact_email, created_at, updated_at
       FROM prospects
       WHERE user_id = $1
       ORDER BY updated_at DESC, created_at DESC
       LIMIT 5`,
      [userId]
    );
    const recentProspects = recentProspectsResult.rows;

    // 5. Recent activity — combine prospect and proposal events, ordered by time
    const activityRows: any[] = [];

    // prospect events
    const prospectActivityResult = await pool.query(
      `SELECT id, company_name, created_at, updated_at FROM prospects WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 8`,
      [userId]
    );
    for (const item of prospectActivityResult.rows) {
      const created = new Date(item.created_at).getTime();
      const updated = item.updated_at ? new Date(item.updated_at).getTime() : created;
      const isUpdated = Math.abs(updated - created) > 2000;
      activityRows.push({
        id: `p-${item.id}`,
        type: 'prospect',
        action: isUpdated ? 'PROSPECT_UPDATED' : 'PROSPECT_CREATED',
        action_text: isUpdated
          ? `Updated prospect: "${item.company_name}"`
          : `New prospect added: "${item.company_name}"`,
        timestamp: item.updated_at || item.created_at,
      });
    }

    // proposal events
    try {
      const proposalActivityResult = await pool.query(
        `SELECT p.id, p.title, p.status, p.created_at, p.updated_at
         FROM proposals p
         WHERE p.user_id = $1
         ORDER BY p.updated_at DESC, p.created_at DESC
         LIMIT 8`,
        [userId]
      );
      for (const item of proposalActivityResult.rows) {
        const created = new Date(item.created_at).getTime();
        const updated = item.updated_at ? new Date(item.updated_at).getTime() : created;
        const isUpdated = Math.abs(updated - created) > 3000;
        activityRows.push({
          id: `q-${item.id}`,
          type: 'proposal',
          action: isUpdated ? 'PROPOSAL_UPDATED' : 'PROPOSAL_CREATED',
          action_text: isUpdated
            ? `Proposal updated: "${item.title}"`
            : `New proposal generated: "${item.title}"`,
          timestamp: item.updated_at || item.created_at,
        });
      }
    } catch (_) {
      // proposals table might not exist yet
    }

    // Sort combined activity by timestamp desc, take latest 10
    const recentActivity = activityRows
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);

    return res.status(200).json({
      totalProspects,
      totalProposals,
      draftProposals,
      completedProposals,
      recentProspects,
      recentProposals,
      recentActivity,
    });
  } catch (error: any) {
    console.error('[Dashboard] Error fetching dashboard stats:', error);
    return res.status(500).json({
      message: 'Internal server error while fetching dashboard statistics',
      error: error.message,
    });
  }
};
