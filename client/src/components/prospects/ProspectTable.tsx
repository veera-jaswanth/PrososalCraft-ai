import React from 'react';
import { Pencil, Trash2, Building2, ExternalLink, Mail, User } from 'lucide-react';
import { Prospect } from '../../types';
import Badge from '../ui/Badge';

export interface ProspectTableProps {
  prospects: Prospect[];
  onEdit: (prospect: Prospect) => void;
  onDelete: (prospect: Prospect) => void;
  isLoading?: boolean;
}

export const ProspectTable: React.FC<ProspectTableProps> = ({
  prospects,
  onEdit,
  onDelete,
  isLoading = false,
}) => {
  const getIndustryBadgeVariant = (industry?: string): 'default' | 'primary' | 'success' | 'warning' | 'info' => {
    if (!industry) return 'default';
    const lower = industry.toLowerCase();
    if (lower.includes('tech') || lower.includes('software')) return 'primary';
    if (lower.includes('health') || lower.includes('bio')) return 'success';
    if (lower.includes('finance') || lower.includes('bank')) return 'warning';
    if (lower.includes('market') || lower.includes('media')) return 'info';
    return 'default';
  };

  if (isLoading) {
    return (
      <div className="w-full bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs p-8">
        <div className="space-y-4 animate-pulse">
          <div className="h-8 bg-slate-200/70 rounded-md w-full"></div>
          <div className="h-12 bg-slate-100 rounded-md w-full"></div>
          <div className="h-12 bg-slate-100 rounded-md w-full"></div>
          <div className="h-12 bg-slate-100 rounded-md w-full"></div>
          <div className="h-12 bg-slate-100 rounded-md w-full"></div>
        </div>
      </div>
    );
  }

  if (prospects.length === 0) {
    return (
      <div className="w-full bg-white rounded-xl border border-slate-200/80 p-12 text-center shadow-xs">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-50 text-primary-600 mb-4">
          <Building2 className="w-7 h-7" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">No prospects found</h3>
        <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
          Start building your pipeline by adding your first prospect company to ProposalCraft AI.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600 border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th scope="col" className="px-6 py-3.5">
                Company Name
              </th>
              <th scope="col" className="px-6 py-3.5">
                Industry
              </th>
              <th scope="col" className="px-6 py-3.5">
                Contact Person
              </th>
              <th scope="col" className="px-6 py-3.5">
                Contact Email
              </th>
              <th scope="col" className="px-6 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {prospects.map((prospect, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <tr
                  key={prospect.id}
                  className={`transition-colors duration-150 hover:bg-indigo-50/40 ${
                    isEven ? 'bg-white' : 'bg-slate-50/40'
                  }`}
                >
                  {/* Company Name */}
                  <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{prospect.company_name}</span>
                      {prospect.website_url && (
                        <a
                          href={
                            prospect.website_url.startsWith('http')
                              ? prospect.website_url
                              : `https://${prospect.website_url}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-400 hover:text-primary-600 transition-colors"
                          title="Visit website"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </td>

                  {/* Industry */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {prospect.industry ? (
                      <Badge variant={getIndustryBadgeVariant(prospect.industry)}>
                        {prospect.industry}
                      </Badge>
                    ) : (
                      <span className="text-slate-400 text-xs italic">Not specified</span>
                    )}
                  </td>

                  {/* Contact Person */}
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">
                    {prospect.contact_person ? (
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{prospect.contact_person}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs italic">N/A</span>
                    )}
                  </td>

                  {/* Contact Email */}
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">
                    {prospect.contact_email ? (
                      <a
                        href={`mailto:${prospect.contact_email}`}
                        className="inline-flex items-center gap-1.5 text-slate-600 hover:text-primary-600 hover:underline transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>{prospect.contact_email}</span>
                      </a>
                    ) : (
                      <span className="text-slate-400 text-xs italic">N/A</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(prospect)}
                        className="p-1.5 text-slate-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit prospect"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(prospect)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete prospect"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProspectTable;
