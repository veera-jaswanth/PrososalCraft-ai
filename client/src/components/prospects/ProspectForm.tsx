import React, { useState, useEffect } from 'react';
import { Building2, Globe, Mail, User, Layers } from 'lucide-react';
import { Prospect, ProspectInput } from '../../types';
import Input from '../ui/Input';
import Button from '../ui/Button';

export interface ProspectFormProps {
  initialData?: Prospect | null;
  onSubmit: (data: ProspectInput) => Promise<void> | void;
  onCancel: () => void;
  isLoading?: boolean;
}

const COMMON_INDUSTRIES = [
  'Technology & Software',
  'Healthcare & Life Sciences',
  'Finance & Banking',
  'E-commerce & Retail',
  'Marketing & Advertising',
  'Manufacturing & Industrial',
  'Real Estate & Construction',
  'Education & EdTech',
  'Professional Services & Consulting',
  'Media & Entertainment',
  'Non-Profit & Government',
  'Other',
];

export const ProspectForm: React.FC<ProspectFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState<ProspectInput>({
    company_name: '',
    website_url: '',
    industry: '',
    contact_person: '',
    contact_email: '',
    company_description: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        company_name: initialData.company_name || '',
        website_url: initialData.website_url || '',
        industry: initialData.industry || '',
        contact_person: initialData.contact_person || '',
        contact_email: initialData.contact_email || '',
        company_description: initialData.company_description || '',
      });
    }
  }, [initialData]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.company_name.trim()) {
      newErrors.company_name = 'Company name is required';
    }

    if (
      formData.contact_email &&
      formData.contact_email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contact_email)
    ) {
      newErrors.contact_email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Company Name */}
        <div className="md:col-span-2">
          <Input
            label="Company Name"
            placeholder="e.g. Acme Corporation"
            required
            value={formData.company_name}
            onChange={(e) => {
              setFormData({ ...formData, company_name: e.target.value });
              if (errors.company_name) setErrors({ ...errors, company_name: '' });
            }}
            error={errors.company_name}
            leftIcon={<Building2 className="w-4 h-4" />}
          />
        </div>

        {/* Website URL */}
        <div>
          <Input
            label="Website URL"
            type="url"
            placeholder="https://acme.com"
            value={formData.website_url}
            onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
            leftIcon={<Globe className="w-4 h-4" />}
          />
        </div>

        {/* Industry */}
        <div className="w-full space-y-1.5">
          <label
            htmlFor="industry-select"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Industry
          </label>
          <div className="relative rounded-xl shadow-xs">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Layers className="w-4 h-4" />
            </div>
            <select
              id="industry-select"
              value={formData.industry}
              onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              className="w-full block rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 transition-all duration-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 cursor-pointer"
            >
              <option value="">Select an industry</option>
              {COMMON_INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Contact Person */}
        <div>
          <Input
            label="Contact Person"
            placeholder="e.g. Sarah Connor"
            value={formData.contact_person}
            onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
            leftIcon={<User className="w-4 h-4" />}
          />
        </div>

        {/* Contact Email */}
        <div>
          <Input
            label="Contact Email"
            type="email"
            placeholder="sarah@acme.com"
            value={formData.contact_email}
            onChange={(e) => {
              setFormData({ ...formData, contact_email: e.target.value });
              if (errors.contact_email) setErrors({ ...errors, contact_email: '' });
            }}
            error={errors.contact_email}
            leftIcon={<Mail className="w-4 h-4" />}
          />
        </div>

        {/* Company Description */}
        <div className="md:col-span-2 space-y-1.5">
          <label
            htmlFor="company-description"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Company Description & AI Notes
          </label>
          <textarea
            id="company-description"
            rows={4}
            value={formData.company_description}
            onChange={(e) => setFormData({ ...formData, company_description: e.target.value })}
            placeholder="Brief overview of the prospect's business model, pain points, and proposal objectives..."
            className="w-full block rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-all duration-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          />
          <p className="text-xs text-slate-500">
            This context will be referenced by ProposalCraft AI when generating tailored proposals.
          </p>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>
          {initialData ? 'Save Changes' : 'Create Prospect'}
        </Button>
      </div>
    </form>
  );
};

export default ProspectForm;
