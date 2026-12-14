import { Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../middleware/auth';
import { scrapeWebsite } from '../services/firecrawlService';
import { analyseResearch } from '../services/geminiService';

/**
 * Run AI-powered web research for a prospect.
 *
 * Pipeline:
 *  1. Verify prospect ownership and URL.
 *  2. Firecrawl scrapes the website → raw markdown + metadata.
 *  3. Gemini analyses the cleaned markdown → structured JSON sections.
 *  4. UPSERT into prospect_research (one record per prospect per user).
 *  5. Return the saved record.
 *
 * POST /api/research/:prospectId
 */
export const runResearch = async (req: AuthRequest, res: Response): Promise<Response> => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized: User ID missing' });
  }

  const { prospectId } = req.params;

  // ── 1. Verify prospect ownership ──────────────────────────────
  let prospect: any;
  try {
    const result = await pool.query(
      'SELECT * FROM prospects WHERE id = $1 AND user_id = $2',
      [prospectId, userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Prospect not found or unauthorized' });
    }
    prospect = result.rows[0];
  } catch (err: any) {
    console.error('[ResearchController] DB error looking up prospect:', err);
    return res.status(500).json({ message: 'Database error', error: err.message });
  }

  if (!prospect.website_url?.trim()) {
    return res.status(400).json({
      message: 'This prospect has no website URL. Edit the prospect to add one first.',
    });
  }

  console.log(`[ResearchController] Starting research: ${prospect.company_name} → ${prospect.website_url}`);

  // ── 2. Firecrawl scrape ───────────────────────────────────────
  const scrapeResult = await scrapeWebsite(prospect.website_url);

  if (!scrapeResult.success) {
    // Save a failed record so the UI can show the error
    try {
      await pool.query(
        `INSERT INTO prospect_research
           (user_id, prospect_id, source_url, status, error_message, research_date, updated_at)
         VALUES ($1, $2, $3, 'failed', $4, NOW(), NOW())
         ON CONFLICT DO NOTHING`,
        [userId, prospectId, prospect.website_url, scrapeResult.error]
      );
    } catch (_) { /* non-critical */ }

    return res.status(422).json({
      message: `Failed to scrape ${prospect.company_name}'s website: ${scrapeResult.error}`,
      error: scrapeResult.error,
    });
  }

  const rawMarkdown = scrapeResult.markdown || '';
  const metadata = scrapeResult.metadata || {};
  const sourceUrl = metadata.sourceUrl || prospect.website_url;

  console.log(`[ResearchController] Scraped ${rawMarkdown.length} chars. Sending to Gemini...`);

  // ── 3. Gemini analysis ────────────────────────────────────────
  let analysis: Awaited<ReturnType<typeof analyseResearch>>;
  try {
    analysis = await analyseResearch({
      companyName: prospect.company_name,
      rawMarkdown,
      metaTitle: metadata.title || '',
      metaDescription: metadata.description || '',
      prospectIndustry: prospect.industry || '',
      sourceUrl,
    });
  } catch (geminiErr: any) {
    console.error('[ResearchController] Gemini analysis failed:', geminiErr.message);
    // Gemini failed — save with a partial record so user gets the error message
    return res.status(502).json({
      message: `Website scraped successfully but AI analysis failed: ${geminiErr.message}`,
      error: geminiErr.message,
    });
  }

  // ── 4. Build key_details metadata JSON ───────────────────────
  const keyDetails = JSON.stringify({
    title: metadata.title || prospect.company_name,
    description: metadata.description || '',
    sourceUrl,
    pageLanguage: metadata.language || 'en',
    httpStatus: metadata.statusCode || 200,
    scrapedLength: rawMarkdown.length,
    aiAnalysed: true,
    researchDate: new Date().toISOString(),
  });

  // ── 5. UPSERT — keep one live record per (user, prospect) ────
  // Delete the previous record for this user+prospect, then insert fresh.
  // This prevents unbounded growth while preserving the latest.
  let savedRecord: any;
  try {
    await pool.query(
      `DELETE FROM prospect_research WHERE user_id = $1 AND prospect_id = $2`,
      [userId, prospectId]
    );

    const insertResult = await pool.query(
      `INSERT INTO prospect_research
         (user_id, prospect_id, source_url, raw_content,
          company_overview, products_services, industry_info,
          key_details, status, error_message, research_date, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'completed', null, NOW(), NOW())
       RETURNING *`,
      [
        userId,
        prospectId,
        sourceUrl,
        rawMarkdown,
        analysis.companyOverview,
        analysis.productsServices,
        analysis.industryInfo,
        keyDetails,
      ]
    );
    savedRecord = insertResult.rows[0];
  } catch (dbErr: any) {
    console.error('[ResearchController] DB save error:', dbErr.message);
    return res.status(500).json({
      message: 'Research completed but failed to save to database',
      error: dbErr.message,
    });
  }

  console.log(`[ResearchController] Research saved (id=${savedRecord.id}) for prospect ${prospectId}`);

  return res.status(200).json({
    message: 'Prospect research completed successfully',
    research: savedRecord,
  });
};

/**
 * Get the latest research record for a prospect.
 * GET /api/research/:prospectId
 */
export const getResearch = async (req: AuthRequest, res: Response): Promise<Response> => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized: User ID missing' });
  }

  const { prospectId } = req.params;

  try {
    // Verify prospect ownership first
    const prospectCheck = await pool.query(
      'SELECT id FROM prospects WHERE id = $1 AND user_id = $2',
      [prospectId, userId]
    );
    if (prospectCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Prospect not found or unauthorized' });
    }

    const result = await pool.query(
      `SELECT * FROM prospect_research
       WHERE prospect_id = $1 AND user_id = $2
       ORDER BY research_date DESC, created_at DESC
       LIMIT 1`,
      [prospectId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'No research data found for this prospect' });
    }

    return res.status(200).json({ research: result.rows[0] });
  } catch (error: any) {
    console.error('[ResearchController] Error in getResearch:', error);
    return res.status(500).json({
      message: 'Internal server error while fetching research data',
      error: error.message,
    });
  }
};

export default { runResearch, getResearch };
