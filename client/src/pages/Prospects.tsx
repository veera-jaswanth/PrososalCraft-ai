import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Plus,
  Search,
  Globe,
  ExternalLink,
  Sparkles,
  Trash2,
  Building2,
  FileText,
  Loader2,
  Pencil,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { getProspects, createProspect, deleteProspect } from '../services/api';
import { Prospect, ProspectInput } from '../types';

const EMPTY_FORM: ProspectInput = {
  company_name: '',
  website_url: '',
  industry: '',
  contact_person: '',
  contact_email: '',
  company_description: '',
};

export const Prospects: React.FC = () => {
  const navigate = useNavigate();
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formData, setFormData] = useState<ProspectInput>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Prospect | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchProspects = async () => {
    try {
      setLoading(true);
      const data = await getProspects();
      setProspects(data);
    } catch (err: any) {
      console.error('Error fetching prospects:', err);
      toast.error('Failed to load prospects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProspects();
  }, []);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.company_name.trim()) {
      errors.company_name = 'Company name is required';
    }
    if (
      formData.contact_email &&
      formData.contact_email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contact_email)
    ) {
      errors.contact_email = 'Enter a valid email address';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateProspect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      const created = await createProspect(formData);
      setProspects((prev) => [created, ...prev]);
      toast.success('Prospect added successfully');
      setIsModalOpen(false);
      setFormData(EMPTY_FORM);
      setFormErrors({});
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add prospect');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await deleteProspect(deleteTarget.id);
      setProspects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success('Prospect deleted');
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete prospect');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredProspects = prospects.filter(
    (p) =>
      p.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.industry && p.industry.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getWebsiteUrl = (p: Prospect) => {
    const url = p.website_url || p.website || '';
    if (!url) return '';
    return url.startsWith('http') ? url : `https://${url}`;
  };

  const getWebsiteDisplay = (p: Prospect) => p.website_url || p.website || '';

  return (
    <AppLayout
      title="Prospects"
      subtitle="Track potential client accounts and launch deep AI research"
      actions={
        <Button
          variant="primary"
          onClick={() => { setFormData(EMPTY_FORM); setFormErrors({}); setIsModalOpen(true); }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add Prospect
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Search */}
        <div className="flex items-center justify-between gap-4">
          <div className="w-full sm:w-80">
            <Input
              type="text"
              placeholder="Search prospects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          {!loading && (
            <span className="text-xs text-slate-500 hidden sm:block">
              {filteredProspects.length} of {prospects.length} prospects
            </span>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[350px] text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
            <p className="text-sm font-medium">Loading prospects...</p>
          </div>
        ) : filteredProspects.length === 0 ? (
          <Card className="text-center p-12 border-dashed border-2 border-slate-200">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Prospects Found</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
              {searchQuery
                ? 'No prospects match your search. Try a different keyword.'
                : 'Add your first prospect with their website URL to enable AI research and proposal generation.'}
            </p>
            <Button
              variant="primary"
              onClick={() => { setFormData(EMPTY_FORM); setIsModalOpen(true); }}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Add Prospect
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProspects.map((prospect) => {
              const websiteUrl = getWebsiteUrl(prospect);
              const websiteDisplay = getWebsiteDisplay(prospect);
              const contactName = prospect.contact_person || prospect.contact_name;

              return (
                <Card key={prospect.id} hover className="flex flex-col justify-between p-5 border-slate-200/80">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-base flex-shrink-0">
                        {prospect.company_name.charAt(0).toUpperCase()}
                      </div>
                      {prospect.industry && (
                        <Badge variant="info" className="text-[10px]">{prospect.industry}</Badge>
                      )}
                    </div>

                    <h4 className="text-base font-bold text-slate-900 truncate tracking-tight">
                      {prospect.company_name}
                    </h4>

                    {websiteDisplay && (
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline mt-1 truncate max-w-full"
                      >
                        <Globe className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{websiteDisplay}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    )}

                    {contactName && (
                      <p className="text-xs text-slate-500 mt-2">
                        Contact: <span className="font-medium text-slate-700">{contactName}</span>
                      </p>
                    )}

                    {prospect.contact_email && (
                      <p className="text-xs text-slate-400 mt-0.5 truncate">{prospect.contact_email}</p>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/prospects/${prospect.id}/research`)}
                        leftIcon={<Sparkles className="w-3.5 h-3.5 text-indigo-600" />}
                        className="text-xs px-2.5 py-1 h-auto"
                      >
                        Research
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigate(`/proposals/generate?prospectId=${prospect.id}`)}
                        leftIcon={<FileText className="w-3.5 h-3.5" />}
                        className="text-xs px-2.5 py-1 h-auto"
                      >
                        Proposal
                      </Button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => navigate(`/prospects/${prospect.id}/edit`)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit prospect"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(prospect)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete prospect"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Add Prospect Modal ── */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setFormErrors({}); }}
        title="Add New Prospect"
        maxWidth="md"
      >
        <form onSubmit={handleCreateProspect} className="space-y-4">
          {/* Company Name */}
          <Input
            label="Company Name"
            placeholder="e.g. Shopify, Stripe, Acme Corp"
            required
            value={formData.company_name}
            onChange={(e) => {
              setFormData({ ...formData, company_name: e.target.value });
              if (formErrors.company_name) setFormErrors({ ...formErrors, company_name: '' });
            }}
            error={formErrors.company_name}
            leftIcon={<Building2 className="w-4 h-4" />}
          />

          {/* Website URL */}
          <Input
            label="Website URL"
            placeholder="https://example.com"
            value={formData.website_url}
            onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
            leftIcon={<Globe className="w-4 h-4" />}
          />

          {/* Industry */}
          <Input
            label="Industry"
            placeholder="e.g. SaaS, Fintech, Healthcare, E-Commerce"
            value={formData.industry}
            onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
          />

          {/* Contact Name + Email */}
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Contact Name"
              placeholder="e.g. Alex Morgan"
              value={formData.contact_person}
              onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
            />
            <Input
              label="Contact Email"
              type="email"
              placeholder="alex@example.com"
              value={formData.contact_email}
              onChange={(e) => {
                setFormData({ ...formData, contact_email: e.target.value });
                if (formErrors.contact_email) setFormErrors({ ...formErrors, contact_email: '' });
              }}
              error={formErrors.contact_email}
            />
          </div>

          {/* Company Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Company Description & Notes
            </label>
            <textarea
              rows={3}
              value={formData.company_description}
              onChange={(e) => setFormData({ ...formData, company_description: e.target.value })}
              placeholder="Brief overview, pain points, goals — this context informs AI proposal generation..."
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-colors resize-none"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => { setIsModalOpen(false); setFormErrors({}); }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Add Prospect
            </Button>
          </div>
        </form>
      </Modal>

      {/* ── Delete Confirmation Modal ── */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Prospect"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100">
            <Trash2 className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-slate-700">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-slate-900">"{deleteTarget?.company_name}"</span>?
              This will also remove all associated research and proposals.
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} isLoading={isDeleting}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
};

export default Prospects;
