import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Save, RefreshCw, Eye, ArrowLeft, Loader2, Check,
  AlertCircle, Building, CheckCircle2, Clock, Download, CheckSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { SourceTag } from '../components/ui/SourceTag';
import { getProposalById, updateProposal, regenerateSection, downloadProposalPDF } from '../services/api';
import { Proposal, ProposalSections } from '../types';

interface SectionConfig {
  key: keyof ProposalSections;
  title: string;
  description: string;
  rows?: number;
}

const SECTION_CONFIGS: SectionConfig[] = [
  {
    key: 'proposalTitle',
    title: 'Proposal Title',
    description: 'Header title as it appears on the cover page and document head',
    rows: 2,
  },
  {
    key: 'executiveSummary',
    title: 'Executive Summary',
    description: 'High-level synthesis of value proposition, strategic fit, and core recommendation',
    rows: 6,
  },
  {
    key: 'clientUnderstanding',
    title: 'Client Understanding & Context',
    description: "Assessment of the client's current landscape, technical challenges, and business drivers",
    rows: 6,
  },
  {
    key: 'proposedSolution',
    title: 'Proposed Solution',
    description: 'Detailed architecture, strategic methodology, and tailored transformation path',
    rows: 7,
  },
  {
    key: 'servicesAndDeliverables',
    title: 'Services & Key Deliverables',
    description: 'Concrete scope of work, technical components, and formal deliverables',
    rows: 7,
  },
  {
    key: 'implementationApproach',
    title: 'Implementation Approach & Timeline',
    description: 'Phased roadmap, milestones, governance, and resource expectations',
    rows: 6,
  },
  {
    key: 'expectedBenefits',
    title: 'Expected Benefits & Outcomes',
    description: 'Measurable ROI, performance enhancements, and competitive advantages',
    rows: 6,
  },
  {
    key: 'conclusion',
    title: 'Conclusion & Next Steps',
    description: 'Closing call to action, mutual sign-off procedure, and onboarding kickoff',
    rows: 5,
  },
];

export const ProposalEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const proposalId = Number(id);

  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [sections, setSections] = useState<ProposalSections>({
    proposalTitle: '',
    executiveSummary: '',
    clientUnderstanding: '',
    proposedSolution: '',
    servicesAndDeliverables: '',
    implementationApproach: '',
    expectedBenefits: '',
    conclusion: '',
  });
  const [proposalTitle, setProposalTitle] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'unsaved' | 'saving'>('saved');
  const [regeneratingSection, setRegeneratingSection] = useState<string | null>(null);
  const [downloadingPDF, setDownloadingPDF] = useState<boolean>(false);
  const [markingComplete, setMarkingComplete] = useState<boolean>(false);

  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load proposal on mount
  useEffect(() => {
    if (!proposalId || isNaN(proposalId)) {
      toast.error('Invalid proposal ID');
      navigate('/proposals');
      return;
    }

    const fetchProposal = async () => {
      try {
        setLoading(true);
        const data = await getProposalById(proposalId);
        setProposal(data);
        setProposalTitle(data.title);

        // Parse sections if data.sections is an object or parse string if needed
        let initialSections: ProposalSections;
        if (typeof data.sections === 'object' && data.sections !== null) {
          initialSections = { ...data.sections };
        } else {
          try {
            initialSections = JSON.parse(data.content || '{}');
          } catch {
            initialSections = {
              proposalTitle: data.title || '',
              executiveSummary: data.content || '',
              clientUnderstanding: '',
              proposedSolution: '',
              servicesAndDeliverables: '',
              implementationApproach: '',
              expectedBenefits: '',
              conclusion: '',
            };
          }
        }
        setSections(initialSections);
        setSaveStatus('saved');
      } catch (err: any) {
        console.error('Failed to load proposal:', err);
        toast.error('Failed to load proposal for editing');
        navigate('/proposals');
      } finally {
        setLoading(false);
      }
    };

    fetchProposal();
  }, [proposalId, navigate]);

  // Persist proposal changes
  const saveProposalData = useCallback(
    async (
      updatedSections: ProposalSections,
      updatedTitle: string,
      showToast: boolean = false
    ) => {
      if (!proposalId) return;
      try {
        setSaveStatus('saving');
        const updated = await updateProposal(proposalId, {
          title: updatedTitle,
          sections: updatedSections,
          status: 'editing',
        });
        setProposal(updated);
        setSaveStatus('saved');
        if (showToast) {
          toast.success('All changes saved successfully');
        }
      } catch (err: any) {
        console.error('Error saving proposal:', err);
        setSaveStatus('unsaved');
        toast.error(err.response?.data?.message || 'Failed to save changes');
      }
    },
    [proposalId]
  );

  // Trigger debounced auto-save
  const triggerAutoSave = (updatedSections: ProposalSections, updatedTitle: string) => {
    setSaveStatus('unsaved');
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = setTimeout(() => {
      saveProposalData(updatedSections, updatedTitle, false);
    }, 2000);
  };

  const handleSectionChange = (key: keyof ProposalSections, value: string) => {
    const updated = { ...sections, [key]: value };
    setSections(updated);
    triggerAutoSave(updated, proposalTitle);
  };

  const handleTitleChange = (newTitle: string) => {
    setProposalTitle(newTitle);
    triggerAutoSave(sections, newTitle);
  };

  const handleManualSave = () => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    saveProposalData(sections, proposalTitle, true);
  };

  const handleRegenerate = async (sectionKey: keyof ProposalSections) => {
    if (!proposalId) return;
    try {
      setRegeneratingSection(sectionKey);
      const res = await regenerateSection(proposalId, sectionKey);

      const updatedSections = {
        ...sections,
        [sectionKey]: res.section,
      };
      setSections(updatedSections);
      await saveProposalData(updatedSections, proposalTitle, false);
      toast.success(`Section regenerated with AI!`);
    } catch (err: any) {
      console.error('Failed to regenerate section:', err);
      toast.error(err.response?.data?.message || 'Failed to regenerate section');
    } finally {
      setRegeneratingSection(null);
    }
  };

  const countWords = (text?: string) => {
    if (!text) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const handleDownloadPDF = async () => {
    if (!proposal) return;
    try {
      setDownloadingPDF(true);
      await downloadProposalPDF(proposal.id, proposalTitle || proposal.title);
      toast.success('PDF downloaded successfully');
    } catch (err: any) {
      toast.error('Failed to generate PDF');
    } finally {
      setDownloadingPDF(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!proposal || proposal.status === 'completed') return;
    try {
      setMarkingComplete(true);
      const updated = await updateProposal(proposalId, { status: 'completed' });
      setProposal(updated);
      toast.success('Proposal marked as completed!');
    } catch (err: any) {
      toast.error('Failed to update status');
    } finally {
      setMarkingComplete(false);
    }
  };

  return (
    <AppLayout
      title={proposalTitle || 'Proposal Editor'}
      subtitle={`Prospect: ${proposal?.prospect_name || `Prospect #${proposal?.prospect_id || ''}`}`}
      actions={
        <div className="flex items-center gap-2.5">
          {/* Save Status Indicator */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-medium">
            {saveStatus === 'saving' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                <span className="text-indigo-600">Saving...</span>
              </>
            ) : saveStatus === 'unsaved' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-amber-700">Unsaved changes</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Saved</span>
              </>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/proposals')}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
          >
            Back
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/proposals/${proposalId}/preview`)}
            leftIcon={<Eye className="w-4 h-4" />}
          >
            Preview
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadPDF}
            isLoading={downloadingPDF}
            leftIcon={<Download className="w-4 h-4" />}
          >
            PDF
          </Button>

          {proposal && proposal.status !== 'completed' && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkComplete}
              isLoading={markingComplete}
              leftIcon={<CheckSquare className="w-4 h-4 text-teal-600" />}
              className="text-teal-700 border-teal-200 hover:bg-teal-50"
            >
              Complete
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            onClick={handleManualSave}
            isLoading={saveStatus === 'saving'}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save All
          </Button>
        </div>
      }
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
          <p className="text-sm font-medium">Loading proposal sections for editing...</p>
        </div>
      ) : !proposal ? (
        <Card className="text-center p-12">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Proposal Not Found</h2>
          <Button variant="outline" onClick={() => navigate('/proposals')}>
            Back to Proposals
          </Button>
        </Card>
      ) : (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Proposal Document Header Input */}
          <Card className="p-6 border-slate-200 shadow-xs bg-gradient-to-r from-white via-indigo-50/15 to-white">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Document Details
                </span>
                <Badge variant={proposal.status === 'completed' ? 'success' : 'primary'}>
                  Status: {proposal.status}
                </Badge>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Proposal Title
                </label>
                <input
                  type="text"
                  value={proposalTitle}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="w-full text-lg sm:text-xl font-bold text-slate-900 bg-transparent border-b border-slate-200 focus:border-indigo-600 focus:outline-none py-1.5 transition-colors"
                  placeholder="Enter proposal title..."
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                <span className="flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  Client: <strong className="text-slate-700">{proposal.prospect_name || 'Prospect'}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Created: {new Date(proposal.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </Card>

          {/* Section Editors */}
          <div className="space-y-6">
            {SECTION_CONFIGS.map((config, index) => {
              const currentContent = sections[config.key] || '';
              const isRegenerating = regeneratingSection === config.key;
              const wordCount = countWords(currentContent);

              return (
                <Card
                  key={config.key}
                  className="overflow-hidden border-slate-200/90 shadow-xs hover:border-slate-300 transition-colors"
                >
                  <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60 py-4">
                    <div className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                        {index + 1}
                      </div>
                      <div>
                        <CardTitle className="text-base font-bold text-slate-900">
                          {config.title}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {config.description}
                        </CardDescription>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-end sm:self-auto">
                      <SourceTag source="ai" label="AI Draft" size="xs" />
                      <span className="text-[11px] font-medium text-slate-400 px-2 py-0.5 rounded-md bg-white border border-slate-200">
                        {wordCount} words
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleRegenerate(config.key)}
                        isLoading={isRegenerating}
                        leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />}
                        className="text-xs py-1 px-2.5 h-auto bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200"
                      >
                        {isRegenerating ? 'Rewriting...' : 'Regenerate'}
                      </Button>
                    </div>
                  </CardHeader>

                  <CardContent className="p-4 sm:p-5">
                    {/* [ACTION REQUIRED] inline highlight notice */}
                    {currentContent.includes('[ACTION REQUIRED') && (
                      <div className="mb-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">
                        <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
                        This section contains <span className="font-bold">[ACTION REQUIRED]</span> placeholders — review and replace them before exporting.
                      </div>
                    )}
                    <textarea
                      rows={config.rows || 6}
                      value={currentContent}
                      onChange={(e) => handleSectionChange(config.key, e.target.value)}
                      placeholder={`Drafting ${config.title}...`}
                      className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 leading-relaxed font-sans placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-colors resize-y"
                    />
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Bottom Save & Preview Bar */}
          <div className="sticky bottom-4 z-20 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              {saveStatus === 'saved' ? (
                <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                  <CheckCircle2 className="w-4 h-4" /> All sections saved to cloud
                </span>
              ) : saveStatus === 'saving' ? (
                <span className="flex items-center gap-1.5 text-indigo-600 font-medium">
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving changes...
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-amber-600 font-medium">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" /> Unsaved edits
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/proposals/${proposalId}/preview`)}
                leftIcon={<Eye className="w-4 h-4" />}
              >
                Full Preview
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleManualSave}
                isLoading={saveStatus === 'saving'}
                leftIcon={<Save className="w-4 h-4" />}
              >
                Save All
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default ProposalEditor;
