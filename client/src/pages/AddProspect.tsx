import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { createProspect } from '../services/api';
import { ProspectInput } from '../types';
import AppLayout from '../components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import ProspectForm from '../components/prospects/ProspectForm';

export const AddProspect: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (data: ProspectInput) => {
    setIsSubmitting(true);
    try {
      await createProspect(data);
      toast.success('Prospect created successfully!');
      navigate('/prospects');
    } catch (err: unknown) {
      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to create prospect. Please check your inputs.';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout title="Add New Prospect">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Back Nav */}
        <div>
          <button
            type="button"
            onClick={() => navigate('/prospects')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Prospects</span>
          </button>
        </div>

        {/* Form Card */}
        <Card>
          <CardHeader>
            <CardTitle>Prospect Company Information</CardTitle>
            <CardDescription>
              Enter details about your prospective customer to inform AI-generated proposal content
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProspectForm
              onSubmit={handleSubmit}
              onCancel={() => navigate('/prospects')}
              isLoading={isSubmitting}
            />
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default AddProspect;
