import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Printer,
  Pencil,
  ArrowLeft,
  FileText,
  AlertCircle,
  Loader2,
  Download,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { getProposalById, downloadProposalPDF } from '../services/api';
import { Proposal, ProposalSections } from '../types';

export const ProposalPreview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const proposalId = Number(id);

  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [sections, setSections] = useState<ProposalSections | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [downloadingPDF, setDownloadingPDF] = useState<boolean>(false);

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

        // Parse sections safely
        let parsedSections: ProposalSections;
        if (typeof data.sections === 'object' && data.sections !== null) {
          parsedSections = data.sections;
        } else {
          try {
            parsedSections = JSON.parse(data.content || '{}');
          } catch {
            parsedSections = {
              proposalTitle: data.title,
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
        setSections(parsedSections);
      } catch (err: any) {
        console.error('Failed to load proposal preview:', err);
        toast.error('Failed to load proposal');
        navigate('/proposals');
      } finally {
        setLoading(false);
      }
    };

    fetchProposal();
  }, [proposalId, navigate]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!proposal) return;
    try {
      setDownloadingPDF(true);
      await downloadProposalPDF(proposal.id, proposal.title);
      toast.success('PDF downloaded successfully');
    } catch (err: any) {
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setDownloadingPDF(false);
    }
  };

  /**
   * Helper that parses text and highlights [ACTION REQUIRED] or [CUSTOMIZE ...] markers in amber
   */
  const renderFormattedText = (content?: string) => {
    if (!content) return null;

    // Split text by lines / paragraphs
    const paragraphs = content.split('\n');

    return paragraphs.map((para, pIdx) => {
      if (!para.trim()) {
        return <div key={pIdx} className="h-3" />;
      }

      // Check if line contains bracketed markers like [ACTION REQUIRED: ...] or [ACTION REQUIRED] or [CUSTOMIZE ...]
      const markerRegex = /(\[[A-Z0-9\s_:,\-\.\/\$]+\])/g;
      const parts = para.split(markerRegex);

      return (
        <p key={pIdx} className="text-slate-800 leading-relaxed text-sm sm:text-base my-2">
          {parts.map((part, index) => {
            if (markerRegex.test(part)) {
              const isActionRequired =
                part.toUpperCase().includes('ACTION REQUIRED') ||
                part.toUpperCase().includes('CUSTOMIZE') ||
                part.toUpperCase().includes('INSERT') ||
                part.toUpperCase().includes('TODO');

              return (
                <span
                  key={index}
                  className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold mx-1 ${
                    isActionRequired
                      ? 'bg-amber-100 text-amber-900 border border-amber-300 print:bg-amber-50 print:border-amber-400'
                      : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                  }`}
                >
                  {part}
                </span>
              );
            }
            return <span key={index}>{part}</span>;
          })}
        </p>
      );
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return new Date().toLocaleDateString();
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <AppLayout
      title="Proposal Preview"
      subtitle="Clean, print-ready document formatted for client delivery"
      actions={
        <div className="flex items-center gap-2.5 print:hidden">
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
            onClick={() => navigate(`/proposals/${proposalId}/edit`)}
            leftIcon={<Pencil className="w-4 h-4" />}
          >
            Edit Proposal
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handlePrint}
            leftIcon={<Printer className="w-4 h-4" />}
          >
            Print / PDF
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleDownloadPDF}
            isLoading={downloadingPDF}
            leftIcon={<Download className="w-4 h-4" />}
          >
            Download PDF
          </Button>
        </div>
      }
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
          <p className="text-sm font-medium">Rendering document preview...</p>
        </div>
      ) : !proposal || !sections ? (
        <div className="text-center p-12 bg-white rounded-2xl border border-slate-200">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Proposal Not Found</h2>
          <Button variant="outline" onClick={() => navigate('/proposals')}>
            Back to Proposals
          </Button>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Printable Document Sheet */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-200/90 p-8 sm:p-14 lg:p-16 print:p-0 print:shadow-none print:border-none print:rounded-none">
            {/* Header Document Metadata */}
            <div className="border-b-2 border-slate-900 pb-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div>
                <span className="text-[11px] font-bold tracking-widest uppercase text-indigo-600 block mb-2">
                  Business Proposal
                </span>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {sections.proposalTitle || proposal.title}
                </h1>
              </div>

              <div className="text-right sm:min-w-[180px] text-xs text-slate-600 space-y-1">
                <p>
                  <strong className="text-slate-900">Prepared For:</strong>{' '}
                  {proposal.prospect_name || `Prospect #${proposal.prospect_id}`}
                </p>
                <p>
                  <strong className="text-slate-900">Date:</strong> {formatDate(proposal.created_at)}
                </p>
                <p>
                  <strong className="text-slate-900">Reference:</strong> PC-{proposal.id.toString().padStart(5, '0')}
                </p>
              </div>
            </div>

            {/* Document Body Sections */}
            <div className="space-y-10">
              {/* 1. Executive Summary */}
              {sections.executiveSummary && (
                <section className="space-y-3">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight pb-2 border-b border-slate-200 flex items-center gap-2">
                    <span className="text-indigo-600 font-extrabold text-sm">01.</span> Executive Summary
                  </h2>
                  <div className="text-slate-700">
                    {renderFormattedText(sections.executiveSummary)}
                  </div>
                </section>
              )}

              {/* 2. Client Understanding */}
              {sections.clientUnderstanding && (
                <section className="space-y-3">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight pb-2 border-b border-slate-200 flex items-center gap-2">
                    <span className="text-indigo-600 font-extrabold text-sm">02.</span> Client Understanding & Context
                  </h2>
                  <div className="text-slate-700">
                    {renderFormattedText(sections.clientUnderstanding)}
                  </div>
                </section>
              )}

              {/* 3. Proposed Solution */}
              {sections.proposedSolution && (
                <section className="space-y-3">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight pb-2 border-b border-slate-200 flex items-center gap-2">
                    <span className="text-indigo-600 font-extrabold text-sm">03.</span> Proposed Solution
                  </h2>
                  <div className="text-slate-700">
                    {renderFormattedText(sections.proposedSolution)}
                  </div>
                </section>
              )}

              {/* 4. Services and Deliverables */}
              {sections.servicesAndDeliverables && (
                <section className="space-y-3">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight pb-2 border-b border-slate-200 flex items-center gap-2">
                    <span className="text-indigo-600 font-extrabold text-sm">04.</span> Services & Deliverables
                  </h2>
                  <div className="text-slate-700">
                    {renderFormattedText(sections.servicesAndDeliverables)}
                  </div>
                </section>
              )}

              {/* 5. Implementation Approach */}
              {sections.implementationApproach && (
                <section className="space-y-3">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight pb-2 border-b border-slate-200 flex items-center gap-2">
                    <span className="text-indigo-600 font-extrabold text-sm">05.</span> Implementation Approach & Timeline
                  </h2>
                  <div className="text-slate-700">
                    {renderFormattedText(sections.implementationApproach)}
                  </div>
                </section>
              )}

              {/* 6. Expected Benefits */}
              {sections.expectedBenefits && (
                <section className="space-y-3">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight pb-2 border-b border-slate-200 flex items-center gap-2">
                    <span className="text-indigo-600 font-extrabold text-sm">06.</span> Expected Benefits & ROI
                  </h2>
                  <div className="text-slate-700">
                    {renderFormattedText(sections.expectedBenefits)}
                  </div>
                </section>
              )}

              {/* 7. Conclusion */}
              {sections.conclusion && (
                <section className="space-y-3">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight pb-2 border-b border-slate-200 flex items-center gap-2">
                    <span className="text-indigo-600 font-extrabold text-sm">07.</span> Conclusion & Next Steps
                  </h2>
                  <div className="text-slate-700">
                    {renderFormattedText(sections.conclusion)}
                  </div>
                </section>
              )}
            </div>

            {/* Document Signature Sign-off Footer */}
            <div className="mt-16 pt-8 border-t-2 border-slate-200 grid grid-cols-2 gap-8 text-xs text-slate-500">
              <div>
                <p className="font-semibold text-slate-900 mb-6">Prepared by ProposalCraft AI</p>
                <div className="border-b border-slate-300 w-48 mb-1" />
                <p>Authorized Signature</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-slate-900 mb-6">Accepted & Agreed</p>
                <div className="border-b border-slate-300 w-48 ml-auto mb-1" />
                <p>Client Signature / Date</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default ProposalPreview;
