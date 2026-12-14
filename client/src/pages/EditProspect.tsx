import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getProspectById, updateProspect } from '../services/api';
import { Prospect, ProspectInput } from '../types';
import AppLayout from '../components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import ProspectForm from '../components/prospects/ProspectForm';

export const EditProspect: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [prospect, setProspect] = useState<Prospect | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;

    const fetchProspect = async () => {
      setIsLoading(true);
      try {
        const data = await getProspectById(Number(id));
        setProspect(data);
      } catch {
        toast.error('Failed to load prospect details.');
        navigate('/prospects');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProspect();
  }, [id, navigate]);

  const handleSubmit = async (data: ProspectInput) => {
    if (!id) return;
    setIsSubmitting(true);
    try {
      await updateProspect(Number(id), data);
      toast.success('Prospect updated successfully!');
      navigate('/prospects');
    } catch (err: unknown) {
      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to update prospect. Please try again.';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout title="Edit Prospect">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Back Link */}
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

        {/* Content Card */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-slate-200">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
            <p className="text-sm font-medium text-slate-600">Loading prospect details...</p>
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Edit {prospect?.company_name || 'Prospect'}</CardTitle>
              <CardDescription>
                Update company contacts, industry classification, and notes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProspectForm
                initialData={prospect || undefined}
                onSubmit={handleSubmit}
                onCancel={() => navigate('/prospects')}
                isLoading={isSubmitting}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
};

export default EditProspect;
