import { Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../middleware/auth';
import { generateProposal as callGeminiGenerate, regenerateSection as callGeminiRegenerate } from '../services/geminiService';
import { searchRelevantKnowledge, getApprovedKnowledge } from '../services/knowledgeService';
import { generateProposalPDF, ProposalPDFData } from '../services/pdfService';

/**
 * Helper to compile structured proposal sections into a formatted markdown document
 */
const compileProposalMarkdown = (title: string, sections: Record<string, string>): string => {
  const sectionDefinitions = [
    { key: 'executiveSummary', label: '1. Executive Summary' },
    { key: 'clientUnderstanding', label: '2. Client Understanding & Problem Statement' },
    { key: 'proposedSolution', label: '3. Proposed Solution Architecture' },
    { key: 'servicesAndDeliverables', label: '4. Scope of Services & Deliverables' },
    { key: 'implementationApproach', label: '5. Implementation & Delivery Approach' },
    { key: 'expectedBenefits', label: '6. Expected Benefits & ROI' },
    { key: 'conclusion', label: '7. Conclusion & Next Steps' },
  ];

  let compiled = `# ${title}\n\n`;

  for (const def of sectionDefinitions) {
    if (sections[def.key]) {
      compiled += `## ${def.label}\n\n${sections[def.key]}\n\n`;
    }
  }

  // Append any additional custom sections
  for (const [key, val] of Object.entries(sections)) {
    if (key !== 'proposalTitle' && !sectionDefinitions.some((def) => def.key === key)) {
      compiled += `## ${key}\n\n${val}\n\n`;
    }
  }

  return compiled.trim();
};

/**
 * Generate a complete proposal using AI (Gemini 2.0 Flash)
 * POST /api/proposals/generate
 */
export const generateProposal = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const {
      prospect_id,
      title,
      company_info,
      services_offered,
      objectives,
      special_requirements,
    } = req.body;

    if (!prospect_id) {
      return res.status(400).json({ message: 'prospect_id is required' });
    }

    // 1. Verify prospect exists and belongs to authenticated user
    const prospectQuery = 'SELECT * FROM prospects WHERE id = $1 AND user_id = $2';
    const prospectResult = await pool.query(prospectQuery, [prospect_id, userId]);

    if (prospectResult.rows.length === 0) {
      return res.status(404).json({ message: 'Prospect not found or unauthorized' });
    }

    const prospect = prospectResult.rows[0];

    // 2. Fetch latest research for this prospect
    const researchQuery = `
      SELECT *
      FROM prospect_research
      WHERE prospect_id = $1 AND user_id = $2
      ORDER BY research_date DESC, created_at DESC
      LIMIT 1;
    `;
    const researchResult = await pool.query(researchQuery, [prospect_id, userId]);
    const latestResearch = researchResult.rows.length > 0 ? researchResult.rows[0] : null;

    // 3. Fetch relevant approved knowledge items
    const searchQuery = services_offered || prospect.industry || prospect.company_name || '';
    let relevantKnowledge = await searchRelevantKnowledge(userId, searchQuery, 5);

    // If search yielded no results, fallback to general approved knowledge
    if (!relevantKnowledge || relevantKnowledge.length === 0) {
      relevantKnowledge = await getApprovedKnowledge(userId);
    }

    // 4. Generate proposal with Gemini AI
    const proposalTitle = title || `Strategic Proposal for ${prospect.company_name}`;

    const generatedSections = await callGeminiGenerate({
      prospectName: prospect.company_name,
      prospectIndustry: prospect.industry || '',
      companyDescription: prospect.company_description || '',
      researchData: latestResearch,
      knowledgeContext: relevantKnowledge,
      proposalTitle,
      companyInfo: company_info || '',
      servicesOffered: services_offered || '',
      objectives: objectives || '',
      specialRequirements: special_requirements || '',
    });

    // 5. Compile full formatted markdown content
    const fullContent = compileProposalMarkdown(
      generatedSections.proposalTitle || proposalTitle,
      generatedSections
    );

    // 6. Insert new proposal into PostgreSQL
    const insertQuery = `
      INSERT INTO proposals (
        user_id,
        prospect_id,
        title,
        content,
        status,
        sections,
        company_info,
        services_offered,
        objectives,
        special_requirements
      )
      VALUES ($1, $2, $3, $4, 'draft', $5, $6, $7, $8, $9)
      RETURNING *;
    `;

    const savedProposal = await pool.query(insertQuery, [
      userId,
      prospect_id,
      generatedSections.proposalTitle || proposalTitle,
      fullContent,
      JSON.stringify(generatedSections),
      company_info || null,
      services_offered || null,
      objectives || null,
      special_requirements || null,
    ]);

    return res.status(201).json({
      message: 'Proposal generated successfully',
      proposal: savedProposal.rows[0],
    });
  } catch (error: any) {
    console.error('[ProposalController] Error in generateProposal:', error);
    return res.status(500).json({
      message: 'Internal server error while generating proposal',
      error: error.message,
    });
  }
};

/**
 * List all proposals for the authenticated user, enriched with prospect names
 * GET /api/proposals
 */
export const getProposals = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const query = `
      SELECT
        p.*,
        pr.company_name AS prospect_name,
        pr.industry AS prospect_industry,
        pr.website_url AS prospect_website
      FROM proposals p
      LEFT JOIN prospects pr ON p.prospect_id = pr.id
      WHERE p.user_id = $1
      ORDER BY p.updated_at DESC, p.created_at DESC;
    `;

    const result = await pool.query(query, [userId]);

    return res.status(200).json({
      proposals: result.rows,
      count: result.rows.length,
    });
  } catch (error: any) {
    console.error('[ProposalController] Error in getProposals:', error);
    return res.status(500).json({
      message: 'Internal server error while fetching proposals',
      error: error.message,
    });
  }
};

/**
 * Get a single proposal by ID for the authenticated user
 * GET /api/proposals/:id
 */
export const getProposalById = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { id } = req.params;

    const query = `
      SELECT
        p.*,
        pr.company_name AS prospect_name,
        pr.industry AS prospect_industry,
        pr.website_url AS prospect_website,
        pr.contact_person,
        pr.contact_email
      FROM proposals p
      LEFT JOIN prospects pr ON p.prospect_id = pr.id
      WHERE p.id = $1 AND p.user_id = $2;
    `;

    const result = await pool.query(query, [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Proposal not found or unauthorized' });
    }

    return res.status(200).json({
      proposal: result.rows[0],
    });
  } catch (error: any) {
    console.error('[ProposalController] Error in getProposalById:', error);
    return res.status(500).json({
      message: 'Internal server error while fetching proposal',
      error: error.message,
    });
  }
};

/**
 * Update an existing proposal's content, sections, or metadata
 * PUT /api/proposals/:id
 */
export const updateProposal = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { id } = req.params;
    const {
      title,
      content,
      status,
      sections,
      company_info,
      services_offered,
      objectives,
      special_requirements,
    } = req.body;

    // Check ownership
    const checkQuery = 'SELECT * FROM proposals WHERE id = $1 AND user_id = $2';
    const checkResult = await pool.query(checkQuery, [id, userId]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Proposal not found or unauthorized' });
    }

    const current = checkResult.rows[0];

    // If sections were updated without full content, regenerate content
    let updatedContent = content !== undefined ? content : current.content;
    let updatedSections = sections !== undefined ? sections : current.sections;

    if (sections !== undefined && content === undefined) {
      const parsedSections =
        typeof sections === 'string' ? JSON.parse(sections) : sections;
      updatedContent = compileProposalMarkdown(title || current.title, parsedSections);
    }

    const updateQuery = `
      UPDATE proposals
      SET
        title = $1,
        content = $2,
        status = $3,
        sections = $4,
        company_info = $5,
        services_offered = $6,
        objectives = $7,
        special_requirements = $8,
        updated_at = NOW()
      WHERE id = $9 AND user_id = $10
      RETURNING *;
    `;

    const result = await pool.query(updateQuery, [
      title !== undefined ? title : current.title,
      updatedContent,
      status !== undefined ? status : current.status,
      typeof updatedSections === 'object' && updatedSections !== null
        ? JSON.stringify(updatedSections)
        : updatedSections,
      company_info !== undefined ? company_info : current.company_info,
      services_offered !== undefined ? services_offered : current.services_offered,
      objectives !== undefined ? objectives : current.objectives,
      special_requirements !== undefined ? special_requirements : current.special_requirements,
      id,
      userId,
    ]);

    return res.status(200).json({
      message: 'Proposal updated successfully',
      proposal: result.rows[0],
    });
  } catch (error: any) {
    console.error('[ProposalController] Error in updateProposal:', error);
    return res.status(500).json({
      message: 'Internal server error while updating proposal',
      error: error.message,
    });
  }
};

/**
 * Delete a proposal by ID and verify ownership
 * DELETE /api/proposals/:id
 */
export const deleteProposal = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { id } = req.params;

    const deleteQuery = 'DELETE FROM proposals WHERE id = $1 AND user_id = $2 RETURNING id';
    const result = await pool.query(deleteQuery, [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Proposal not found or unauthorized' });
    }

    return res.status(200).json({
      message: 'Proposal deleted successfully',
      id: result.rows[0].id,
    });
  } catch (error: any) {
    console.error('[ProposalController] Error in deleteProposal:', error);
    return res.status(500).json({
      message: 'Internal server error while deleting proposal',
      error: error.message,
    });
  }
};

/**
 * Regenerate a single section of a proposal using Gemini AI
 * POST /api/proposals/:id/regenerate-section
 */
export const regenerateSection = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }

    const { id } = req.params;
    const { sectionName, instructions } = req.body;

    if (!sectionName || typeof sectionName !== 'string') {
      return res.status(400).json({ message: 'sectionName is required (string)' });
    }

    // 1. Fetch proposal along with prospect details
    const proposalQuery = `
      SELECT
        p.*,
        pr.company_name,
        pr.industry,
        pr.company_description
      FROM proposals p
      LEFT JOIN prospects pr ON p.prospect_id = pr.id
      WHERE p.id = $1 AND p.user_id = $2;
    `;

    const proposalResult = await pool.query(proposalQuery, [id, userId]);

    if (proposalResult.rows.length === 0) {
      return res.status(404).json({ message: 'Proposal not found or unauthorized' });
    }

    const proposal = proposalResult.rows[0];

    // Parse existing sections JSONB
    let sections: Record<string, string> = {};
    if (typeof proposal.sections === 'string') {
      try {
        sections = JSON.parse(proposal.sections);
      } catch {
        sections = {};
      }
    } else if (typeof proposal.sections === 'object' && proposal.sections !== null) {
      sections = { ...proposal.sections };
    }

    const currentSectionContent = sections[sectionName] || '';

    // 2. Call Gemini AI to regenerate the requested section
    const newSectionContent = await callGeminiRegenerate(
      sectionName,
      currentSectionContent,
      {
        prospectName: proposal.company_name,
        prospectIndustry: proposal.industry,
        proposalTitle: proposal.title,
        companyInfo: proposal.company_info,
        servicesOffered: proposal.services_offered,
        objectives: proposal.objectives,
        specialRequirements: proposal.special_requirements,
        instructions,
        fullProposalSections: sections,
      }
    );

    // 3. Update the specific section in sections JSONB
    sections[sectionName] = newSectionContent;

    // 4. Recompile the updated full content
    const updatedFullContent = compileProposalMarkdown(proposal.title, sections);

    // 5. Update database record
    const updateQuery = `
      UPDATE proposals
      SET
        sections = $1,
        content = $2,
        updated_at = NOW()
      WHERE id = $3 AND user_id = $4
      RETURNING *;
    `;

    const updateResult = await pool.query(updateQuery, [
      JSON.stringify(sections),
      updatedFullContent,
      id,
      userId,
    ]);

    return res.status(200).json({
      message: `Section "${sectionName}" regenerated successfully`,
      proposal: updateResult.rows[0],
      regeneratedSection: {
        sectionName,
        content: newSectionContent,
      },
    });
  } catch (error: any) {
    console.error('[ProposalController] Error in regenerateSection:', error);
    return res.status(500).json({
      message: 'Internal server error while regenerating section',
      error: error.message,
    });
  }
};

/**
 * Generate and stream a PDF for a proposal
 * GET /api/proposals/:id/pdf
 */
export const exportProposalPDF = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized: User ID missing' });
      return;
    }

    const { id } = req.params;

    // Fetch proposal with prospect details
    const query = `
      SELECT
        p.*,
        pr.company_name AS prospect_name,
        pr.industry AS prospect_industry,
        pr.website_url AS prospect_website,
        pr.contact_person,
        pr.contact_email
      FROM proposals p
      LEFT JOIN prospects pr ON p.prospect_id = pr.id
      WHERE p.id = $1 AND p.user_id = $2;
    `;
    const result = await pool.query(query, [id, userId]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Proposal not found or unauthorized' });
      return;
    }

    const proposal = result.rows[0];

    // Parse sections from JSONB
    let sections: Record<string, string> = {};
    if (typeof proposal.sections === 'object' && proposal.sections !== null) {
      sections = proposal.sections as Record<string, string>;
    } else if (typeof proposal.sections === 'string') {
      try {
        sections = JSON.parse(proposal.sections);
      } catch {
        sections = {};
      }
    }

    // Build PDF data
    const pdfData: ProposalPDFData = {
      title: proposal.title,
      reference: String(proposal.id).padStart(5, '0'),
      createdAt: proposal.created_at,
      status: proposal.status || 'draft',
      prospectName: proposal.prospect_name || `Prospect #${proposal.prospect_id}`,
      prospectIndustry: proposal.prospect_industry || undefined,
      prospectWebsite: proposal.prospect_website || undefined,
      contactPerson: proposal.contact_person || undefined,
      contactEmail: proposal.contact_email || undefined,
      sections,
    };

    // Generate PDF buffer
    const pdfBuffer = await generateProposalPDF(pdfData);

    // Safe filename
    const safeTitle = proposal.title
      .replace(/[^a-z0-9\s-]/gi, '')
      .replace(/\s+/g, '-')
      .substring(0, 60);
    const filename = `proposal-${safeTitle}-${id}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.end(pdfBuffer);
  } catch (error: any) {
    console.error('[ProposalController] Error in exportProposalPDF:', error);
    // Don't use res.status().json() if headers already sent
    if (!res.headersSent) {
      res.status(500).json({
        message: 'Internal server error while generating PDF',
        error: error.message,
      });
    }
  }
};

export default {
  generateProposal,
  getProposals,
  getProposalById,
  updateProposal,
  deleteProposal,
  regenerateSection,
  exportProposalPDF,
};
