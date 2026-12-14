import PDFDocument from 'pdfkit';
import { PassThrough } from 'stream';

export interface ProposalPDFData {
  title: string;
  reference: string;
  createdAt: string;
  status: string;
  // Prospect info
  prospectName: string;
  prospectIndustry?: string;
  prospectWebsite?: string;
  contactPerson?: string;
  contactEmail?: string;
  // Sections
  sections: {
    proposalTitle?: string;
    executiveSummary?: string;
    clientUnderstanding?: string;
    proposedSolution?: string;
    servicesAndDeliverables?: string;
    implementationApproach?: string;
    expectedBenefits?: string;
    conclusion?: string;
    [key: string]: string | undefined;
  };
}

/** Colour palette */
const COLORS = {
  primary: '#4F46E5',    // indigo-600
  dark: '#0F172A',       // slate-900
  medium: '#334155',     // slate-700
  light: '#64748B',      // slate-500
  muted: '#94A3B8',      // slate-400
  divider: '#E2E8F0',    // slate-200
  bg: '#F8FAFC',         // slate-50
  white: '#FFFFFF',
  amber: '#D97706',
};

/** Fonts built into PDFKit — Helvetica is the safest cross-platform choice */
const FONT = {
  regular: 'Helvetica',
  bold: 'Helvetica-Bold',
  oblique: 'Helvetica-Oblique',
};

const PAGE_MARGINS = { top: 72, bottom: 72, left: 60, right: 60 };
const PAGE_WIDTH = 595.28; // A4
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGINS.left - PAGE_MARGINS.right;

/**
 * Strip [ACTION REQUIRED: ...] and [CUSTOMIZE ...] bracketed markers from text
 * so they appear as plain "(action required)" annotations in the PDF.
 */
const stripMarkers = (text: string): string =>
  text.replace(/\[([A-Z0-9\s_:,\-\.\/\$]+)\]/g, '($1)');

/**
 * Wraps long words in a paragraph so PDFKit doesn't overflow.
 */
const sanitizeText = (text?: string): string => {
  if (!text) return '';
  return stripMarkers(text)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
};

/**
 * Draw a coloured horizontal rule.
 */
const drawRule = (doc: PDFKit.PDFDocument, y: number, color = COLORS.divider) => {
  doc.save()
    .strokeColor(color)
    .lineWidth(0.75)
    .moveTo(PAGE_MARGINS.left, y)
    .lineTo(PAGE_WIDTH - PAGE_MARGINS.right, y)
    .stroke()
    .restore();
};

/**
 * Add consistent header & footer to every page.
 */
const addHeaderFooter = (doc: PDFKit.PDFDocument, proposalTitle: string, prospectName: string) => {
  const totalPages = (doc.bufferedPageRange().count);
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);

    // ——— Header bar ———
    doc.save()
      .rect(0, 0, PAGE_WIDTH, 36)
      .fill(COLORS.primary);

    doc.font(FONT.bold)
      .fontSize(8)
      .fillColor(COLORS.white)
      .text('PROPOSALCRAFT AI', PAGE_MARGINS.left, 12, { width: CONTENT_WIDTH / 2 });

    doc.font(FONT.regular)
      .fontSize(8)
      .fillColor('rgba(255,255,255,0.7)')
      .text(proposalTitle.substring(0, 70), PAGE_MARGINS.left + CONTENT_WIDTH / 2, 12, {
        width: CONTENT_WIDTH / 2,
        align: 'right',
      });

    doc.restore();

    // ——— Footer ———
    const footerY = doc.page.height - 44;
    drawRule(doc, footerY);

    doc.font(FONT.regular)
      .fontSize(7.5)
      .fillColor(COLORS.muted)
      .text(`Prepared for: ${prospectName}`, PAGE_MARGINS.left, footerY + 8, {
        width: CONTENT_WIDTH / 2,
      });

    doc.font(FONT.regular)
      .fontSize(7.5)
      .fillColor(COLORS.muted)
      .text(`Page ${i + 1} of ${totalPages}`, PAGE_MARGINS.left, footerY + 8, {
        width: CONTENT_WIDTH,
        align: 'right',
      });
  }
};

/**
 * Write a proposal section heading + body paragraph(s).
 */
const writeSection = (
  doc: PDFKit.PDFDocument,
  number: string,
  heading: string,
  body: string,
) => {
  // Section number badge
  const sectionTop = doc.y;

  doc.save()
    .rect(PAGE_MARGINS.left, sectionTop, 24, 24)
    .fill(COLORS.primary);

  doc.font(FONT.bold)
    .fontSize(9)
    .fillColor(COLORS.white)
    .text(number, PAGE_MARGINS.left, sectionTop + 7, { width: 24, align: 'center' });

  doc.restore();

  // Section title
  doc.font(FONT.bold)
    .fontSize(13)
    .fillColor(COLORS.dark)
    .text(heading, PAGE_MARGINS.left + 32, sectionTop + 5, {
      width: CONTENT_WIDTH - 32,
    });

  doc.moveDown(0.3);
  drawRule(doc, doc.y);
  doc.moveDown(0.5);

  // Body text — split into paragraphs
  const paragraphs = sanitizeText(body).split('\n');
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      doc.moveDown(0.35);
      continue;
    }

    // Detect bullet lines
    const isBullet = /^[-•*]\s+/.test(trimmed);
    const displayText = isBullet ? trimmed.replace(/^[-•*]\s+/, '') : trimmed;
    const indent = isBullet ? PAGE_MARGINS.left + 16 : PAGE_MARGINS.left;
    const textWidth = isBullet ? CONTENT_WIDTH - 16 : CONTENT_WIDTH;

    if (isBullet) {
      doc.save()
        .circle(PAGE_MARGINS.left + 5, doc.y + 5, 2)
        .fill(COLORS.primary)
        .restore();
    }

    doc.font(FONT.regular)
      .fontSize(10)
      .fillColor(COLORS.medium)
      .text(displayText, indent, doc.y, {
        width: textWidth,
        lineGap: 2,
      });

    doc.moveDown(0.2);
  }

  doc.moveDown(1.2);
};

/**
 * Generate a professional PDF buffer from proposal data.
 *
 * @returns A Buffer containing the full PDF binary data
 */
export const generateProposalPDF = (data: ProposalPDFData): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: PAGE_MARGINS,
        bufferPages: true, // Needed so we can go back and add page numbers
        info: {
          Title: data.title,
          Author: 'ProposalCraft AI',
          Subject: `Business Proposal for ${data.prospectName}`,
          Creator: 'ProposalCraft AI Platform',
        },
      });

      const buffers: Buffer[] = [];
      const passThrough = new PassThrough();

      doc.pipe(passThrough);

      passThrough.on('data', (chunk: Buffer) => buffers.push(chunk));
      passThrough.on('end', () => {
        const result = Buffer.concat(buffers);
        resolve(result);
      });
      passThrough.on('error', reject);

      // ================================================================
      // COVER PAGE
      // ================================================================

      // Top accent bar
      doc.save()
        .rect(0, 0, PAGE_WIDTH, 8)
        .fill(COLORS.primary)
        .restore();

      // Large primary block
      doc.save()
        .rect(0, 8, PAGE_WIDTH, 240)
        .fill(COLORS.dark)
        .restore();

      // Document type label
      doc.font(FONT.bold)
        .fontSize(9)
        .fillColor(COLORS.primary)
        .text('BUSINESS PROPOSAL', PAGE_MARGINS.left, 56, {
          width: CONTENT_WIDTH,
          characterSpacing: 2,
        });

      // Proposal title
      const displayTitle = sanitizeText(data.sections.proposalTitle || data.title);
      doc.font(FONT.bold)
        .fontSize(24)
        .fillColor(COLORS.white)
        .text(displayTitle, PAGE_MARGINS.left, 76, { width: CONTENT_WIDTH });

      // Subtitle / prospectName
      doc.font(FONT.regular)
        .fontSize(12)
        .fillColor('rgba(255,255,255,0.65)')
        .text(`Prepared for: ${data.prospectName}`, PAGE_MARGINS.left, doc.y + 10, {
          width: CONTENT_WIDTH,
        });

      // Metadata block below dark bar
      const metaY = 268;
      doc.font(FONT.regular).fontSize(9.5).fillColor(COLORS.light);

      const metaItems = [
        { label: 'Reference:', value: `PC-${data.reference}` },
        { label: 'Date:', value: new Date(data.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) },
        { label: 'Status:', value: data.status.charAt(0).toUpperCase() + data.status.slice(1) },
        ...(data.prospectIndustry ? [{ label: 'Industry:', value: data.prospectIndustry }] : []),
        ...(data.contactPerson ? [{ label: 'Contact:', value: data.contactPerson }] : []),
        ...(data.contactEmail ? [{ label: 'Email:', value: data.contactEmail }] : []),
      ];

      let currentMetaY = metaY;
      for (const item of metaItems) {
        doc.font(FONT.bold).fillColor(COLORS.dark).text(item.label, PAGE_MARGINS.left, currentMetaY, { continued: true, width: 90 });
        doc.font(FONT.regular).fillColor(COLORS.medium).text(` ${item.value}`, { width: CONTENT_WIDTH - 90 });
        currentMetaY += 18;
      }

      // Divider below meta
      drawRule(doc, currentMetaY + 10);

      // Confidentiality notice at bottom of cover
      doc.font(FONT.oblique)
        .fontSize(8)
        .fillColor(COLORS.muted)
        .text(
          'CONFIDENTIAL — This document is prepared exclusively for the named recipient. ' +
          'Unauthorized reproduction or distribution is prohibited.',
          PAGE_MARGINS.left,
          currentMetaY + 24,
          { width: CONTENT_WIDTH, align: 'center' }
        );

      // ================================================================
      // SECTION PAGES
      // ================================================================
      doc.addPage();

      const sectionDefs: Array<{ key: string; number: string; heading: string }> = [
        { key: 'executiveSummary',       number: '01', heading: 'Executive Summary' },
        { key: 'clientUnderstanding',    number: '02', heading: 'Client Understanding & Context' },
        { key: 'proposedSolution',       number: '03', heading: 'Proposed Solution' },
        { key: 'servicesAndDeliverables',number: '04', heading: 'Services & Deliverables' },
        { key: 'implementationApproach', number: '05', heading: 'Implementation Approach & Timeline' },
        { key: 'expectedBenefits',       number: '06', heading: 'Expected Benefits & ROI' },
        { key: 'conclusion',             number: '07', heading: 'Conclusion & Next Steps' },
      ];

      for (const def of sectionDefs) {
        const content = data.sections[def.key];
        if (!content) continue;

        // Check if there's enough room (at least 100pt) for section header
        const remaining = doc.page.height - PAGE_MARGINS.bottom - doc.y;
        if (remaining < 100) {
          doc.addPage();
        }

        writeSection(doc, def.number, def.heading, content);
      }

      // ================================================================
      // FINALIZE — flush buffer pages, add header/footer, end document
      // ================================================================
      doc.flushPages();
      addHeaderFooter(doc, data.title, data.prospectName);
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

export default { generateProposalPDF };
