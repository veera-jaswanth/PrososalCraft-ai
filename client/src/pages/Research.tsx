import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Globe,
  Search,
  RefreshCw,
  ArrowLeft,
  Calendar,
  ExternalLink,
  Sparkles,
  Building2,
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Layers,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Link2,
  Info,
  Cpu,
  Clock,
  Hash,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { getProspectById, getResearch, runResearch } from '../services/api';
import { Prospect, ProspectResearch } from '../types';

// ─────────────────────────────────────────────────────────────
// Content renderers
// ─────────────────────────────────────────────────────────────

/**
 * Renders plain-text research content:
 * - Lines starting with "**Heading**" become bold section headers
 * - Lines starting with "- " become bullet list items
 * - Everything else is a prose paragraph
 */
const ResearchContent: React.FC<{
  text?: string;
  fallback?: string;
  maxLines?: number;
}> = ({ text, fallback, maxLines }) => {
  const [expanded, setExpanded] = useState(false);

  if (!text || text.trim().length < 5) {
    return (
      <p className="text-sm text-slate-400 italic">
        {fallback ?? 'No information available.'}
      </p>
    );
  }

  // Split into logical blocks separated by double newline
  const allBlocks = text
    .split('\n\n')
    .map(b => b.trim())
    .filter(b => b.length > 0);

  const blocks = maxLines && !expanded ? allBlocks.slice(0, maxLines) : allBlocks;
  const hasMore = maxLines !== undefined && allBlocks.length > maxLines;

  const renderBlock = (block: string, i: number) => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);

    // Detect bullet-only block
    const isBulletBlock = lines.length > 0 && lines.every(l => l.startsWith('- ') || l.startsWith('• '));
    if (isBulletBlock) {
      return (
        <ul key={i} className="space-y-1.5">
          {lines.map((line, j) => (
            <li key={j} className="flex items-start gap-2 text-sm text-slate-700">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0 mt-[7px]" />
              <span className="leading-relaxed">{line.replace(/^[-•]\s+/, '')}</span>
            </li>
          ))}
        </ul>
      );
    }

    // Mixed block — render line by line
    const elements = lines.map((line, j) => {
      // Bold heading: **Heading Text** (optionally followed by colon)
      const headingMatch = line.match(/^\*\*(.+?)\*\*:?(.*)$/);
      if (headingMatch) {
        const heading = headingMatch[1].trim();
        const rest = headingMatch[2].trim();
        return (
          <div key={j} className={j > 0 ? 'mt-3' : ''}>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
              {heading}
            </span>
            {rest && <p className="text-sm text-slate-700 leading-relaxed">{rest}</p>}
          </div>
        );
      }
      // Bullet line within a mixed block
      if (line.startsWith('- ') || line.startsWith('• ')) {
        return (
          <div key={j} className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0 mt-[7px]" />
            <p className="text-sm text-slate-700 leading-relaxed">
              {line.replace(/^[-•]\s+/, '')}
            </p>
          </div>
        );
      }
      // Regular prose
      return (
        <p key={j} className="text-sm text-slate-700 leading-relaxed">
          {line}
        </p>
      );
    });

    return <div key={i} className="space-y-1">{elements}</div>;
  };

  return (
    <div className="space-y-3">
      {blocks.map(renderBlock)}

      {hasMore && (
        <button
          onClick={() => setExpanded(e => !e)}
          className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 mt-1 transition-colors"
        >
          {expanded ? (
            <><ChevronUp className="w-3.5 h-3.5" /> Show less</>
          ) : (
            <><ChevronDown className="w-3.5 h-3.5" /> Show {allBlocks.length - maxLines!} more sections</>
          )}
        </button>
      )}
    </div>
  );
};

/**
 * Parses the JSON key_details field and renders a clean metadata grid.
 */
const MetadataPanel: React.FC<{
  raw?: string;
  researchDate?: string;
  sourceUrl?: string;
  status?: string;
}> = ({ raw, researchDate, sourceUrl, status }) => {
  let parsed: Record<string, any> = {};
  if (raw) {
    try { parsed = JSON.parse(raw); } catch { /* ignore */ }
  }

  const formatDate = (d?: string) => {
    if (!d) return 'N/A';
    try {
      return new Date(d).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch { return d; }
  };

  const fmtSize = (n?: number) => {
    if (!n) return 'N/A';
    return n >= 1000 ? `${(n / 1000).toFixed(1)} KB` : `${n} chars`;
  };

  const rows: Array<{ icon: React.ReactNode; label: string; value: React.ReactNode }> = [];

  // Source URL
  const url = parsed.sourceUrl || sourceUrl;
  if (url) {
    rows.push({
      icon: <Link2 className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />,
      label: 'Source URL',
      value: (
        <a
          href={url.startsWith('http') ? url : `https://${url}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 hover:underline truncate flex items-center gap-1"
        >
          <span className="truncate">{url}</span>
          <ExternalLink className="w-3 h-3 flex-shrink-0" />
        </a>
      ),
    });
  }

  if (parsed.title) {
    rows.push({
      icon: <Hash className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />,
      label: 'Page Title',
      value: <span className="text-slate-700">{parsed.title}</span>,
    });
  }

  if (parsed.description) {
    rows.push({
      icon: <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />,
      label: 'Meta Description',
      value: <span className="text-slate-700 leading-relaxed">{parsed.description}</span>,
    });
  }

  rows.push({
    icon: <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />,
    label: 'Analysed At',
    value: (
      <span className="text-slate-700">
        {formatDate(parsed.researchDate || researchDate)}
      </span>
    ),
  });

  if (parsed.scrapedLength) {
    rows.push({
      icon: <Cpu className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />,
      label: 'Content Extracted',
      value: <span className="text-slate-700">{fmtSize(parsed.scrapedLength)}</span>,
    });
  }

  if (parsed.httpStatus) {
    rows.push({
      icon: <Globe className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />,
      label: 'HTTP Status',
      value: (
        <span className={parsed.httpStatus === 200 ? 'text-emerald-600 font-medium' : 'text-amber-600 font-medium'}>
          {parsed.httpStatus}
        </span>
      ),
    });
  }

  rows.push({
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />,
    label: 'AI Analysed',
    value: (
      <span className={parsed.aiAnalysed ? 'text-emerald-600 font-medium' : 'text-slate-500'}>
        {parsed.aiAnalysed ? 'Yes — Gemini 3.5 Flash' : 'No (regex extraction)'}
      </span>
    ),
  });

  rows.push({
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />,
    label: 'Research Status',
    value: (
      <span className={status === 'completed' ? 'text-emerald-600 font-medium capitalize' : 'text-red-500 font-medium capitalize'}>
        {status ?? 'Unknown'}
      </span>
    ),
  });

  if (rows.length === 0) {
    return <p className="text-sm text-slate-400 italic">No metadata available.</p>;
  }

  return (
    <div className="space-y-3">
      {rows.map((row, i) => (
        <div key={i} className="grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-0.5 items-start">
          <div className="flex items-center gap-1.5 pt-0.5">
            {row.icon}
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
              {row.label}
            </span>
          </div>
          <div className="text-sm min-w-0 overflow-hidden">{row.value}</div>
        </div>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Step progress indicator shown during research
// ─────────────────────────────────────────────────────────────
const STEPS = [
  'Connecting to website...',
  'Scraping content with Firecrawl...',
  'Cleaning and filtering content...',
  'Sending to Gemini AI for analysis...',
  'Structuring company intelligence...',
];

const ResearchProgress: React.FC<{ step: number }> = ({ step }) => (
  <div className="mt-5 p-4 rounded-xl bg-indigo-50 border border-indigo-100">
    <div className="flex items-center gap-3 mb-3">
      <Loader2 className="w-5 h-5 text-indigo-600 animate-spin flex-shrink-0" />
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
          AI Research Pipeline Active
        </p>
        <p className="text-sm text-indigo-900 font-medium mt-0.5">
          {STEPS[Math.min(step, STEPS.length - 1)]}
        </p>
      </div>
    </div>
    {/* Step progress dots */}
    <div className="flex items-center gap-1.5 pl-8">
      {STEPS.map((_, i) => (
        <div
          key={i}
          className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
            i <= step ? 'bg-indigo-500' : 'bg-indigo-200'
          }`}
        />
      ))}
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────
// Main Research Page
// ─────────────────────────────────────────────────────────────
export const Research: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const prospectId = Number(id);

  const [prospect, setProspect] = useState<Prospect | null>(null);
  const [research, setResearch] = useState<ProspectResearch | null>(null);
  const [loading, setLoading] = useState(true);
  const [isResearching, setIsResearching] = useState(false);
  const [progressStep, setProgressStep] = useState(0);

  useEffect(() => {
    if (!prospectId || isNaN(prospectId)) {
      toast.error('Invalid prospect ID');
      navigate('/prospects');
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const [prospectData, researchData] = await Promise.all([
          getProspectById(prospectId),
          getResearch(prospectId),
        ]);
        setProspect(prospectData);
        setResearch(researchData);
      } catch (err: any) {
        if (err.response?.status !== 404) {
          toast.error(err.response?.data?.message || 'Failed to load prospect information');
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [prospectId, navigate]);

  const handleRunResearch = useCallback(async () => {
    if (!prospect) return;

    const websiteUrl = prospect.website_url || '';
    if (!websiteUrl.trim()) {
      toast.error('No website URL set. Edit the prospect to add one first.');
      return;
    }

    setIsResearching(true);
    setProgressStep(0);

    // Step timer — advances every ~4 s
    const timers = [1500, 4000, 7000, 11000].map((delay, i) =>
      setTimeout(() => setProgressStep(i + 1), delay)
    );

    try {
      const updated = await runResearch(prospectId);
      timers.forEach(clearTimeout);
      setResearch(updated);
      toast.success(research ? 'Research refreshed with AI analysis!' : 'AI research complete!');
    } catch (err: any) {
      timers.forEach(clearTimeout);
      const msg = err.response?.data?.message || 'Research failed. Please try again.';
      toast.error(msg);
    } finally {
      setIsResearching(false);
      setProgressStep(0);
    }
  }, [prospect, prospectId, research]);

  const formatUrl = (url?: string) =>
    !url ? '#' : url.startsWith('http') ? url : `https://${url}`;

  const formatDateShort = (d?: string) => {
    if (!d) return 'N/A';
    try {
      return new Date(d).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
      });
    } catch { return d; }
  };

  // ── Render ──────────────────────────────────────────────────
  if (loading) {
    return (
      <AppLayout title="AI Research" subtitle="Loading prospect intelligence...">
        <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
          <p className="text-sm font-medium">Loading...</p>
        </div>
      </AppLayout>
    );
  }

  if (!prospect) {
    return (
      <AppLayout title="AI Research" subtitle="">
        <Card className="text-center p-12">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Prospect Not Found</h2>
          <Button variant="outline" onClick={() => navigate('/prospects')}>
            Back to Prospects
          </Button>
        </Card>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title={`${prospect.company_name} — AI Research`}
      subtitle="Firecrawl + Gemini AI pipeline: scrape → clean → analyse → structure"
      actions={
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/prospects')}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
          >
            Back
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(`/proposals/generate?prospectId=${prospect.id}`)}
            leftIcon={<Sparkles className="w-4 h-4" />}
            disabled={!research || research.status !== 'completed'}
          >
            Generate Proposal
          </Button>
        </div>
      }
    >
      <div className="space-y-6">

        {/* ── Prospect header ──────────────────────────────────── */}
        <Card className="border-slate-200 shadow-sm">
          <div className="p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-indigo-100 flex-shrink-0">
                  {prospect.company_name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                      {prospect.company_name}
                    </h2>
                    {prospect.industry && (
                      <Badge variant="primary">{prospect.industry}</Badge>
                    )}
                    {research?.status === 'completed' && (
                      <Badge variant="success">
                        <CheckCircle2 className="w-3 h-3 mr-1 inline" /> Researched
                      </Badge>
                    )}
                    {research?.status === 'failed' && (
                      <Badge variant="danger">Research Failed</Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                    {(prospect.website_url) ? (
                      <a
                        href={formatUrl(prospect.website_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-indigo-600 hover:underline font-medium"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        {prospect.website_url}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="flex items-center gap-1 text-amber-600">
                        <AlertCircle className="w-3.5 h-3.5" />
                        No website —{' '}
                        <button
                          onClick={() => navigate(`/prospects/${prospect.id}/edit`)}
                          className="underline"
                        >
                          add one
                        </button>
                      </span>
                    )}
                    {research && (
                      <span className="text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateShort(research.research_date || research.updated_at)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <Button
                variant={research ? 'outline' : 'primary'}
                onClick={handleRunResearch}
                isLoading={isResearching}
                disabled={isResearching}
                leftIcon={!isResearching ? (research ? <RefreshCw className="w-4 h-4" /> : <Search className="w-4 h-4" />) : undefined}
              >
                {isResearching
                  ? 'Analysing...'
                  : research
                  ? 'Re-run Research'
                  : 'Run Deep Research'}
              </Button>
            </div>

            {isResearching && <ResearchProgress step={progressStep} />}
          </div>
        </Card>

        {/* ── Empty / failed state ──────────────────────────────── */}
        {!research ? (
          <Card className="text-center py-14 px-6 border-dashed border-2 border-slate-200">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Research Available</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
              Click <strong>Run Deep Research</strong> to scrape{' '}
              <strong>{prospect.company_name}</strong>'s website with Firecrawl and analyse it
              with Gemini AI to extract structured business intelligence.
            </p>
            <Button
              variant="primary"
              onClick={handleRunResearch}
              isLoading={isResearching}
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              Start AI Research
            </Button>
          </Card>
        ) : (
          <div className="space-y-6">

            {/* Failed scrape error banner */}
            {research.status === 'failed' && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-800">Research Failed</p>
                  <p className="text-xs text-red-700 mt-0.5">
                    {research.error_message || 'Could not extract information from this website.'}
                  </p>
                  <button
                    onClick={handleRunResearch}
                    className="text-xs font-semibold text-red-700 underline mt-2 hover:text-red-800"
                  >
                    Try again
                  </button>
                </div>
              </div>
            )}

            {/* AI-generated disclaimer */}
            {research.status === 'completed' && (
              <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-800">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                <span>
                  <strong>AI-Generated Research</strong> — Sections below are produced by Gemini AI
                  from scraped website content. Verify facts before including them in a proposal.
                  Market trends and opportunities are inferred, not verified data.
                </span>
              </div>
            )}

            {/* ── 2×2 Research Panels ────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

              {/* Panel 1 — Company Overview */}
              <Card className="flex flex-col border-slate-200/90 shadow-xs hover:shadow-sm transition-shadow">
                <CardHeader className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle>Company Overview</CardTitle>
                    <CardDescription>Background, mission, model, and positioning</CardDescription>
                  </div>
                  <Badge variant="primary" className="text-[10px] flex-shrink-0">AI</Badge>
                </CardHeader>
                <CardContent className="flex-1 pt-4">
                  <ResearchContent
                    text={research.company_overview}
                    fallback="Company overview could not be extracted. Try re-running the research."
                    maxLines={4}
                  />
                </CardContent>
              </Card>

              {/* Panel 2 — Products & Services */}
              <Card className="flex flex-col border-slate-200/90 shadow-xs hover:shadow-sm transition-shadow">
                <CardHeader className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center flex-shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle>Products & Services</CardTitle>
                    <CardDescription>Offerings, features, and capabilities</CardDescription>
                  </div>
                  <Badge variant="primary" className="text-[10px] flex-shrink-0">AI</Badge>
                </CardHeader>
                <CardContent className="flex-1 pt-4">
                  <ResearchContent
                    text={research.products_services}
                    fallback="Products and services could not be extracted. Try re-running the research."
                    maxLines={5}
                  />
                </CardContent>
              </Card>

              {/* Panel 3 — Industry Information */}
              <Card className="flex flex-col border-slate-200/90 shadow-xs hover:shadow-sm transition-shadow">
                <CardHeader className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle>Industry Information</CardTitle>
                    <CardDescription>Market context, trends, and opportunities</CardDescription>
                  </div>
                  <Badge variant="warning" className="text-[10px] flex-shrink-0">Inferred</Badge>
                </CardHeader>
                <CardContent className="flex-1 pt-4">
                  <ResearchContent
                    text={research.industry_info}
                    fallback="Industry information not available."
                    maxLines={5}
                  />
                </CardContent>
              </Card>

              {/* Panel 4 — Scrape Metadata */}
              <Card className="flex flex-col border-slate-200/90 shadow-xs hover:shadow-sm transition-shadow">
                <CardHeader className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle>Scrape Metadata</CardTitle>
                    <CardDescription>Source details and pipeline summary</CardDescription>
                  </div>
                  <Badge variant="success" className="text-[10px] flex-shrink-0">Verified</Badge>
                </CardHeader>
                <CardContent className="flex-1 pt-4">
                  <MetadataPanel
                    raw={research.key_details}
                    researchDate={research.research_date || research.updated_at}
                    sourceUrl={research.source_url}
                    status={research.status}
                  />
                </CardContent>
              </Card>
            </div>

            {/* ── Footer action bar ──────────────────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Last analysed:{' '}
                  {formatDateShort(research.research_date || research.updated_at)}
                </span>
                {research.source_url && (
                  <a
                    href={formatUrl(research.source_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-indigo-600 hover:underline font-medium"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[180px]">{research.source_url}</span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  </a>
                )}
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/proposals/generate?prospectId=${prospect.id}`)}
                leftIcon={<FileText className="w-4 h-4" />}
                disabled={research.status !== 'completed'}
              >
                Generate Proposal from Research
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Research;
