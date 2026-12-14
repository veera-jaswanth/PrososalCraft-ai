import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Sparkles, ArrowLeft, FileText, Building2, Globe,
  CheckCircle2, AlertCircle, Loader2, Layers, BookOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import { SourceTag } from '../components/ui/SourceTag';
import { getProspects, getResearch, generateProposal, getKnowledgeItems } from '../services/api';
import { Prospect, ProspectResearch, GenerateProposalInput, KnowledgeItem } from '../types';

export const GenerateProposal: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialProspectId = searchParams.get('prospectId');

  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loadingProspects, setLoadingProspects] = useState<boolean>(true);
  const [knowledgeItems, setKnowledgeItems] = useState<KnowledgeItem[]>([]);

  // Selected prospect & research state
  const [selectedProspectId, setSelectedProspectId] = useState<number | ''>(
    initialProspectId ? Number(initialProspectId) : ''
  );
  const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(null);
  const [prospectResearch, setProspectResearch] = useState<ProspectResearch | null>(null);
  const [loadingResearch, setLoadingResearch] = useState<boolean>(false);

  // Form Fields
  const [formData, setFormData] = useState<GenerateProposalInput>({
    prospect_id: 0,
    title: '',
    company_info: '',
    services_offered: '',
    objectives: '',
    special_requirements: '',
  });

  // Generation loading & progress states
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [progressMessage, setProgressMessage] = useState<string>('');

  // Fetch prospects on mount
  useEffect(() => {
    const fetchProspectList = async () => {
      try {
        setLoadingProspects(true);
        const data = await getProspects();
        setProspects(data);

        // If pre-selected prospect ID exists
        if (initialProspectId) {
          const numId = Number(initialProspectId);
          const found = data.find((p) => p.id === numId);
          if (found) {
            setSelectedProspectId(numId);
            setSelectedProspect(found);
            setFormData((prev) => ({
              ...prev,
              prospect_id: numId,
              title: prev.title || `Strategic Solution Proposal for ${found.company_name}`,
            }));
          }
        }
      } catch (err: any) {
        console.error('Failed to load prospects:', err);
        toast.error('Failed to load prospects list');
      } finally {
        setLoadingProspects(false);
      }
    };

    fetchProspectList();

    // Also fetch approved knowledge items for the context preview
    getKnowledgeItems().then((items) => {
      setKnowledgeItems(items.filter(i => i.is_approved));
    }).catch(() => {});
  }, [initialProspectId]);

  // When selectedProspectId changes, fetch prospect research
  useEffect(() => {
    if (!selectedProspectId) {
      setSelectedProspect(null);
      setProspectResearch(null);
      return;
    }

    const currentProspect = prospects.find((p) => p.id === Number(selectedProspectId));
    setSelectedProspect(currentProspect || null);

    if (currentProspect && !formData.title) {
      setFormData((prev) => ({
        ...prev,
        title: `Comprehensive Proposal for ${currentProspect.company_name}`,
      }));
    }

    const checkResearch = async () => {
      try {
        setLoadingResearch(true);
        const res = await getResearch(Number(selectedProspectId));
        setProspectResearch(res);
      } catch (err) {
        setProspectResearch(null);
      } finally {
        setLoadingResearch(false);
      }
    };

    checkResearch();
    setFormData((prev) => ({ ...prev, prospect_id: Number(selectedProspectId) }));
  }, [selectedProspectId, prospects]);

  const handleProspectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (!val) {
      setSelectedProspectId('');
    } else {
      setSelectedProspectId(Number(val));
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedProspectId || !formData.prospect_id) {
      toast.error('Please select a target prospect');
      return;
    }
    if (!formData.title.trim()) {
      toast.error('Please provide a proposal title');
      return;
    }
    if (!formData.company_info.trim()) {
      toast.error('Please describe your company background');
      return;
    }
    if (!formData.services_offered.trim()) {
      toast.error('Please specify services offered');
      return;
    }
    if (!formData.objectives.trim()) {
      toast.error('Please specify proposal objectives');
      return;
    }

    try {
      setIsGenerating(true);
      setProgressMessage('Gathering research data...');

      const timer1 = setTimeout(() => {
        setProgressMessage('Retrieving knowledge base & credentials...');
      }, 2500);

      const timer2 = setTimeout(() => {
        setProgressMessage('Synthesizing prospect requirements & solution...');
      }, 5500);

      const timer3 = setTimeout(() => {
        setProgressMessage('Generating structured proposal with AI...');
      }, 8500);

      const newProposal = await generateProposal(formData);

      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);

      toast.success('Proposal generated successfully!');
      navigate(`/proposals/${newProposal.id}/edit`);
    } catch (err: any) {
      console.error('Failed to generate proposal:', err);
      toast.error(err.response?.data?.message || 'Failed to generate proposal with AI');
    } finally {
      setIsGenerating(false);
      setProgressMessage('');
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <AppLayout
      title="Generate AI Proposal"
      subtitle="Synthesize prospect research, company credentials, and customized solutions"
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/proposals')}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Back to Proposals
        </Button>
      }
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <form onSubmit={handleGenerate} className="space-y-6">
          {/* Step 1: Prospect Selection & Intelligence Status */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                1
              </div>
              <div>
                <CardTitle>Select Prospect</CardTitle>
                <CardDescription>
                  Choose the target account you want to generate a proposal for
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Target Company / Prospect *
                </label>
                {loadingProspects ? (
                  <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                    <span>Loading your prospects...</span>
                  </div>
                ) : (
                  <select
                    value={selectedProspectId}
                    onChange={handleProspectChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    required
                  >
                    <option value="">-- Choose a Prospect --</option>
                    {prospects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.company_name} {p.industry ? `(${p.industry})` : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Research Status Alert */}
              {selectedProspect && (
                <div className="pt-2">
                  {loadingResearch ? (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                      <span>Checking intelligence and scraping history...</span>
                    </div>
                  ) : prospectResearch ? (
                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-emerald-900">
                            Research Data Ready
                          </p>
                          <p className="text-xs text-emerald-700 mt-0.5">
                            AI scraped and analyzed{' '}
                            <span className="font-semibold">{selectedProspect.company_name}</span> on{' '}
                            {formatDate(prospectResearch.research_date || prospectResearch.updated_at)}.
                            Overview, products, and industry context will be infused into this proposal.
                          </p>
                        </div>
                      </div>
                      <Link
                        to={`/prospects/${selectedProspect.id}/research`}
                        className="text-xs font-semibold text-emerald-800 hover:text-emerald-900 underline whitespace-nowrap"
                      >
                        View Research
                      </Link>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-amber-900">
                            No Research Data Found for this Prospect
                          </p>
                          <p className="text-xs text-amber-700 mt-0.5">
                            For best proposal accuracy and personalization, run AI research on the prospect's
                            website first.
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/prospects/${selectedProspect.id}/research`)}
                        className="bg-white text-amber-800 border-amber-300 hover:bg-amber-50 whitespace-nowrap"
                      >
                        Run Research First
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Step 2: Proposal Title */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div>
                <CardTitle>Proposal Title</CardTitle>
                <CardDescription>
                  A compelling title reflecting your proposed engagement
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Input
                label="Proposal Title *"
                placeholder="e.g., Enterprise Cloud Transformation & AI Automation Proposal"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                leftIcon={<FileText className="w-4 h-4" />}
                required
              />
            </CardContent>
          </Card>

          {/* Step 3: Company & Solution Specifications */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                3
              </div>
              <div>
                <CardTitle>Proposal Inputs & Scope</CardTitle>
                <CardDescription>
                  Provide the core parameters that guide the AI in generating each section
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Company Information */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Your Company Information *
                </label>
                <textarea
                  rows={4}
                  value={formData.company_info}
                  onChange={(e) => setFormData({ ...formData, company_info: e.target.value })}
                  placeholder="Describe your agency or consultancy, team expertise, years of experience, and value proposition..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Tip: Relevant items from your Knowledge Base will automatically enrich this section.
                </p>
              </div>

              {/* Services Offered */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Services Being Offered & Key Deliverables *
                </label>
                <textarea
                  rows={4}
                  value={formData.services_offered}
                  onChange={(e) => setFormData({ ...formData, services_offered: e.target.value })}
                  placeholder="e.g., Phase 1: Architecture Audit, Phase 2: React Native & Web Application Development, Phase 3: CI/CD & Cloud Deployment..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                  required
                />
              </div>

              {/* Objectives */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Proposal Objectives & Target Outcomes *
                </label>
                <textarea
                  rows={3}
                  value={formData.objectives}
                  onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                  placeholder="e.g., Increase user sign-up conversion by 40%, reduce cloud compute latency by 200ms, and scale to 500k concurrent users..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                  required
                />
              </div>

              {/* Special Requirements */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Special Requirements or Constraints (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.special_requirements}
                  onChange={(e) =>
                    setFormData({ ...formData, special_requirements: e.target.value })
                  }
                  placeholder="e.g., Delivery milestone by Q3, SOC2 Type II compliance, dedicated Slack support channel..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            </CardContent>
          </Card>

          {/* Knowledge Base Context Preview */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-sm flex-shrink-0">
                4
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle>Knowledge Base Context</CardTitle>
                <CardDescription>Approved items the AI will use from your knowledge base</CardDescription>
              </div>
              <SourceTag source="memento" />
            </CardHeader>
            <CardContent>
              {knowledgeItems.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-800">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span><strong>{knowledgeItems.length} approved item{knowledgeItems.length !== 1 ? 's' : ''}</strong> will be included in the AI context:</span>
                  </div>
                  <div className="space-y-1.5 pl-1">
                    {knowledgeItems.slice(0, 5).map((item) => (
                      <div key={item.id} className="flex items-center gap-2 text-xs text-slate-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                        <span className="font-medium truncate">{item.title}</span>
                        <Badge variant="default" size="sm" className="flex-shrink-0 text-[10px]">{item.category}</Badge>
                      </div>
                    ))}
                    {knowledgeItems.length > 5 && (
                      <p className="text-xs text-slate-400 pl-3">+{knowledgeItems.length - 5} more approved items</p>
                    )}
                  </div>
                  <Link to="/knowledge" className="text-xs text-indigo-600 hover:underline font-medium mt-2 inline-block">
                    Manage knowledge items →
                  </Link>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/70 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-amber-900">No approved knowledge items</p>
                    <p className="text-xs text-amber-700 mt-0.5">
                      The AI will generate without your company's approved language. Add knowledge items to improve proposal quality and consistency.
                    </p>
                    <Link to="/knowledge" className="text-xs font-semibold text-amber-800 underline mt-1.5 inline-block hover:text-amber-900">
                      Add Knowledge Items →
                    </Link>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Generation Progress Banner */}
          {isGenerating && (
            <div className="p-6 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 animate-spin">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div className="text-center sm:text-left flex-1 min-w-0">
                <p className="text-xs uppercase tracking-wider font-semibold text-indigo-200">
                  AI Proposal Engine Generating
                </p>
                <h4 className="text-lg font-bold truncate mt-0.5">{progressMessage}</h4>
                <p className="text-xs text-indigo-100 mt-1">
                  Drafting 8 structured sections with executive summary, deliverables, and implementation roadmap.
                </p>
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/proposals')}
              disabled={isGenerating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isGenerating}
              leftIcon={<Sparkles className="w-5 h-5 text-indigo-200" />}
            >
              {isGenerating ? 'Generating Proposal...' : 'Generate Proposal with AI'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};

export default GenerateProposal;
