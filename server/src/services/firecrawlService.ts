import Firecrawl from 'firecrawl';

/**
 * Interface representing the structured response returned by scrapeWebsite
 */
export interface ScrapedMetadata {
  title?: string;
  description?: string;
  sourceUrl?: string;
  language?: string;
  statusCode?: number;
  [key: string]: any;
}

export interface ScrapeSuccessResponse {
  success: true;
  markdown: string;
  metadata: ScrapedMetadata;
}

export interface ScrapeErrorResponse {
  success: false;
  error: string;
  markdown?: string;
  metadata?: ScrapedMetadata;
}

export type ScrapeResult = ScrapeSuccessResponse | ScrapeErrorResponse;

/**
 * Initialize Firecrawl client using v2 SDK.
 * Uses process.env.FIRECRAWL_API_KEY — loaded by dotenv in index.ts.
 */
const getClient = () => {
  const apiKey = process.env.FIRECRAWL_API_KEY || '';
  if (!apiKey || apiKey === 'your_firecrawl_api_key_here') {
    return null;
  }
  return new Firecrawl({ apiKey }) as any;
};

/**
 * Scrapes a website using Firecrawl v2 scrape() and extracts markdown content + metadata.
 *
 * @param url - The target website URL to scrape
 * @returns ScrapeResult discriminated union
 */
export const scrapeWebsite = async (url: string): Promise<ScrapeResult> => {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return { success: false, error: 'Invalid URL: a non-empty URL string is required' };
  }

  let targetUrl = url.trim();
  if (!/^https?:\/\//i.test(targetUrl)) {
    targetUrl = `https://${targetUrl}`;
  }

  try {
    new URL(targetUrl);
  } catch {
    return { success: false, error: `Invalid URL format: "${url}" is not a valid web address` };
  }

  const client = getClient();
  if (!client) {
    return {
      success: false,
      error: 'Firecrawl API key is not configured. Add FIRECRAWL_API_KEY to server/.env',
    };
  }

  console.log(`[FirecrawlService] Scraping: ${targetUrl}`);

  try {
    // Use v2 scrape() — avoids deprecation warning and maps correctly
    const response = await client.scrape(targetUrl, { formats: ['markdown'] });

    // v2 response: { markdown, metadata } — no 'success' field, throws on error
    const markdown: string = response.markdown || '';
    const rawMeta = response.metadata || {};

    const metadata: ScrapedMetadata = {
      title: rawMeta.title || rawMeta.ogTitle || '',
      description: rawMeta.description || rawMeta.ogDescription || '',
      sourceUrl: rawMeta.sourceURL || rawMeta.url || targetUrl,
      language: rawMeta.language,
      statusCode: rawMeta.statusCode,
    };

    console.log(`[FirecrawlService] Done: ${targetUrl} (${markdown.length} chars)`);
    return { success: true, markdown, metadata };
  } catch (error: any) {
    // Extract meaningful error message from Firecrawl SDK errors
    let message = error.message || 'Unknown error during scraping';

    // Firecrawl v2 throws structured errors — look for nested message
    if (error.response?.data?.error) {
      message = error.response.data.error;
    } else if (typeof error.message === 'string' && error.message.includes('Unauthorized')) {
      message = 'Firecrawl API key is invalid or expired. Please check FIRECRAWL_API_KEY in server/.env';
    }

    console.error(`[FirecrawlService] Error scraping ${targetUrl}:`, message);
    return { success: false, error: message };
  }
};

export default { scrapeWebsite };
