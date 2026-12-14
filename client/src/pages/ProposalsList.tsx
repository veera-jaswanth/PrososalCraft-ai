import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  Plus,
  Pencil,
  Eye,
  Trash2,
  Search,
  Calendar,
  Building,
  Sparkles,
  Loader2,
  Download,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { getProposals, deleteProposal, updateProposal, downloadProposalPDF } from '../services/api';
import { Proposal } from '../types';

export const ProposalsList: React.FC = () => {
  const navigate = useNavigate();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [proposalToDelete, setProposalToDelete] = useState<Proposal | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // PDF download loading state
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  // Mark complete loading state
  const [completingId, setCompletingId] = useState<number | null>(null);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const data = await getProposals();
      setProposals(data);
    } catch (err: any) {
      console.error('Error fetching proposals:', err);
      toast.error('Failed to load proposals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposals();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!proposalToDelete) return;
    try {
      setIsDeleting(true);
      await deleteProposal(proposalToDelete.id);
      setProposals((prev) => prev.filter((p) => p.id !== proposalToDelete.id));
      toast.success('Proposal deleted successfully');
      setIsDeleteModalOpen(false);
      setProposalToDelete(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete proposal');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadPDF = async (proposal: Proposal) => {
    try {
      setDownloadingId(proposal.id);
      await downloadProposalPDF(proposal.id, proposal.title);
      toast.success('PDF downloaded successfully');
    } catch (err: any) {
      toast.error('Failed to generate PDF. Please try again.');
      console.error('[PDF Download]', err);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleMarkComplete = async (proposal: Proposal) => {
    if (proposal.status === 'completed') return;
    try {
      setCompletingId(proposal.id);
      const updated = await updateProposal(proposal.id, { status: 'completed' });
      setProposals((prev) => prev.map((p) => (p.id === proposal.id ? { ...p, status: 'completed' } : p)));
      toast.success('Proposal marked as completed');
    } catch (err: any) {
      toast.error('Failed to update status');
    } finally {
      setCompletingId(null);
    }
  };

  const filteredProposals = proposals.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.prospect_name && p.prospect_name.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || p.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'completed') return <Badge variant="success">Completed</Badge>;
    if (s === 'editing') return <Badge variant="primary">Editing</Badge>;
    return <Badge variant="warning">Draft</Badge>;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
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
      title="Proposals"
      subtitle="Manage, edit, and export tailored client proposals"
      actions={
        <Button
          variant="primary"
          onClick={() => navigate('/proposals/generate')}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Generate Proposal
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Controls: Search and Status Filter */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-80">
            <Input
              type="text"
              placeholder="Search by proposal or client..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="editing">Editing</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Proposal Count */}
        {!loading && (
          <p className="text-xs text-slate-500">
            Showing <strong>{filteredProposals.length}</strong> of <strong>{proposals.length}</strong> proposals
          </p>
        )}

        {/* Proposals Table / Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[350px] text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
            <p className="text-sm font-medium">Loading proposals...</p>
          </div>
        ) : filteredProposals.length === 0 ? (
          <Card className="text-center p-12 border-dashed border-2 border-slate-200">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Proposals Found</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
              {searchQuery || statusFilter !== 'all'
                ? 'No proposals matched your filter. Try resetting your search.'
                : 'Generate your first AI-powered proposal below.'}
            </p>
            <Button
              variant="primary"
              onClick={() => navigate('/proposals/generate')}
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              Generate First Proposal
            </Button>
          </Card>
        ) : (
          <Card className="overflow-hidden border-slate-200 shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6">Proposal Title</th>
                    <th className="py-3.5 px-6">Prospect / Client</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6">Created</th>
                    <th className="py-3.5 px-6">Updated</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredProposals.map((proposal) => (
                    <tr
                      key={proposal.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      {/* Title */}
                      <td className="py-4 px-6 font-semibold text-slate-900 max-w-xs">
                        <Link
                          to={`/proposals/${proposal.id}/edit`}
                          className="hover:text-indigo-600 transition-colors flex items-center gap-2"
                        >
                          <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                          <span className="truncate">{proposal.title}</span>
                        </Link>
                      </td>

                      {/* Prospect */}
                      <td className="py-4 px-6 text-slate-600">
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          <span className="font-medium text-slate-800 truncate">
                            {proposal.prospect_name || `Prospect #${proposal.prospect_id}`}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">{getStatusBadge(proposal.status)}</td>

                      {/* Created Date */}
                      <td className="py-4 px-6 text-slate-500 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formatDate(proposal.created_at)}
                        </div>
                      </td>

                      {/* Updated Date */}
                      <td className="py-4 px-6 text-slate-500 text-xs">
                        {formatDate(proposal.updated_at)}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Preview */}
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Preview Proposal"
                            onClick={() => navigate(`/proposals/${proposal.id}/preview`)}
                            className="p-1.5 h-auto text-slate-500 hover:text-indigo-600"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>

                          {/* Edit */}
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Edit Proposal"
                            onClick={() => navigate(`/proposals/${proposal.id}/edit`)}
                            className="p-1.5 h-auto text-slate-500 hover:text-indigo-600"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>

                          {/* Download PDF */}
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Download PDF"
                            onClick={() => handleDownloadPDF(proposal)}
                            disabled={downloadingId === proposal.id}
                            className="p-1.5 h-auto text-slate-500 hover:text-emerald-600"
                          >
                            {downloadingId === proposal.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Download className="w-4 h-4" />
                            )}
                          </Button>

                          {/* Mark Complete */}
                          {proposal.status !== 'completed' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Mark as Completed"
                              onClick={() => handleMarkComplete(proposal)}
                              disabled={completingId === proposal.id}
                              className="p-1.5 h-auto text-slate-500 hover:text-teal-600"
                            >
                              {completingId === proposal.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4" />
                              )}
                            </Button>
                          )}

                          {/* Delete */}
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Delete Proposal"
                            onClick={() => {
                              setProposalToDelete(proposal);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-1.5 h-auto text-slate-400 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setProposalToDelete(null);
        }}
        title="Delete Proposal"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100">
            <Trash2 className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-slate-700">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold text-slate-900">"{proposalToDelete?.title}"</span>?{' '}
              This will remove all saved sections and cannot be undone.
            </p>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setProposalToDelete(null);
              }}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} isLoading={isDeleting}>
              Delete Proposal
            </Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
};

export default ProposalsList;
