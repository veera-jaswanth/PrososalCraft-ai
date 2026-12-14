import React, { useState, useEffect } from 'react';
import {
  BookOpen, Plus, Pencil, Trash2, Search, Tag,
  ShieldCheck, ShieldAlert, Loader2, Calendar, X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/layout/AppLayout';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import { SourceTag } from '../components/ui/SourceTag';
import {
  getKnowledgeItems, createKnowledgeItem,
  updateKnowledgeItem, deleteKnowledgeItem,
} from '../services/api';
import { KnowledgeItem, KnowledgeItemInput } from '../types';

/* ─────────────────────────────────────────────────────────────
   Design tokens — all colours in one place.
   Change a value here; the whole page updates.
   WCAG notes:
     banner text #312e81 on #eef2ff  → 10.9:1  ✓
     approved    #5b21b6 on #ede9fe  →  8.1:1  ✓
     pending     #475569 on #f1f5f9  →  5.6:1  ✓
     tag text    #334155 on #f1f5f9  →  7.4:1  ✓
     active chip #fff    on gradient →  8.0:1+ ✓
───────────────────────────────────────────────────────────── */
const KBStyles: React.FC = () => (
  <style>{`
    /* ── Light-mode tokens ── */
    :root {
      /* Banner */
      --kb-banner-bg:       #eef2ff;          /* indigo-50   */
      --kb-banner-border:   #a5b4fc;          /* indigo-300  */
      --kb-banner-text:     #1e1b4b;          /* indigo-950  */
      --kb-banner-bold:     #1e1b4b;          /* indigo-950  */

      /* Accent (interactive elements) */
      --kb-accent:          #6366f1;          /* indigo-500  */
      --kb-accent-hover:    #312e81;          /* indigo-900  */

      /* Approved badge */
      --kb-approved-bg:     #ede9fe;          /* violet-100  */
      --kb-approved-border: #a78bfa;          /* violet-400  */
      --kb-approved-text:   #4c1d95;          /* violet-900  */

      /* Pending badge */
      --kb-pending-bg:      #f1f5f9;          /* slate-100   */
      --kb-pending-border:  #cbd5e1;          /* slate-300   */
      --kb-pending-text:    #475569;          /* slate-600   */

      /* Card accent bar */
      --kb-bar-approved: linear-gradient(180deg, #6366f1 0%, #8b5cf6 100%);
      --kb-bar-pending:  linear-gradient(180deg, #cbd5e1 0%, #e2e8f0 100%);

      /* Tag pills */
      --kb-tag-bg:          #f1f5f9;          /* slate-100   */
      --kb-tag-border:      #cbd5e1;          /* slate-300   */
      --kb-tag-text:        #1e293b;          /* slate-800   */
      --kb-tag-icon:        #475569;          /* slate-600   */
      --kb-tag-hover-bg:    #eef2ff;          /* indigo-50   */
      --kb-tag-hover-border:#c7d2fe;          /* indigo-200  */
      --kb-tag-hover-text:  #4338ca;          /* indigo-700  */

      /* Overflow "+N" pill */
      --kb-overflow-bg:     #4f46e5;          /* indigo-600  */
      --kb-overflow-border: transparent;
      --kb-overflow-text:   #ffffff;          /* white       */

      /* Category label on cards */
      --kb-cat-bg:          #e0e7ff;          /* indigo-100  */
      --kb-cat-border:      #a5b4fc;          /* indigo-300  */
      --kb-cat-text:        #312e81;          /* indigo-900  */

      /* Filter chip: inactive */
      --kb-chip-bg:         #ffffff;
      --kb-chip-border:     #cbd5e1;          /* slate-300   */
      --kb-chip-text:       #1e293b;          /* slate-800   */

      /* Approval row in modal */
      --kb-modal-row-bg:    #eef2ff;
      --kb-modal-row-border:#a5b4fc;          /* indigo-300  */
      --kb-modal-row-text:  #1e1b4b;          /* indigo-950  */
      --kb-modal-row-bold:  #1e1b4b;          /* indigo-950  */

      /* Icon buttons */
      --kb-icon-default:    #475569;          /* slate-600   */
      --kb-icon-edit-hover: #4f46e5;          /* indigo-600  */
      --kb-icon-edit-bg:    #eef2ff;          /* indigo-50   */
      --kb-icon-trash-hover:#dc2626;          /* red-600     */
      --kb-icon-trash-bg:   #fef2f2;          /* red-50      */
    }

    /* ── Dark-mode overrides ── */
    @media (prefers-color-scheme: dark) {
      :root {
        --kb-banner-bg:       rgba(99,102,241,0.15);
        --kb-banner-border:   rgba(129,140,248,0.30);
        --kb-banner-text:     #c7d2fe;          /* indigo-200  */
        --kb-banner-bold:     #e0e7ff;          /* indigo-100  */

        --kb-accent:          #818cf8;
        --kb-accent-hover:    #c7d2fe;

        --kb-approved-bg:     rgba(139,92,246,0.18);
        --kb-approved-border: rgba(167,139,250,0.35);
        --kb-approved-text:   #c4b5fd;

        --kb-pending-bg:      rgba(255,255,255,0.06);
        --kb-pending-border:  rgba(255,255,255,0.10);
        --kb-pending-text:    #94a3b8;

        --kb-bar-approved: linear-gradient(180deg, #818cf8, #a78bfa);
        --kb-bar-pending:  linear-gradient(180deg, #334155, #475569);

        --kb-tag-bg:          rgba(255,255,255,0.07);
        --kb-tag-border:      rgba(255,255,255,0.10);
        --kb-tag-text:        #cbd5e1;
        --kb-tag-icon:        #94a3b8;
        --kb-tag-hover-bg:    rgba(99,102,241,0.18);
        --kb-tag-hover-border:rgba(129,140,248,0.30);
        --kb-tag-hover-text:  #a5b4fc;

        --kb-overflow-bg:     rgba(99,102,241,0.6);
        --kb-overflow-border: transparent;
        --kb-overflow-text:   #ffffff;

        --kb-cat-bg:          rgba(99,102,241,0.12);
        --kb-cat-border:      rgba(129,140,248,0.25);
        --kb-cat-text:        #a5b4fc;

        --kb-chip-bg:         rgba(255,255,255,0.05);
        --kb-chip-border:     rgba(255,255,255,0.10);
        --kb-chip-text:       #cbd5e1;

        --kb-modal-row-bg:    rgba(99,102,241,0.12);
        --kb-modal-row-border:rgba(129,140,248,0.25);
        --kb-modal-row-text:  #c7d2fe;
        --kb-modal-row-bold:  #e0e7ff;

        --kb-icon-default:    #94a3b8;
        --kb-icon-edit-hover: #818cf8;
        --kb-icon-edit-bg:    rgba(99,102,241,0.15);
        --kb-icon-trash-hover:#f87171;
        --kb-icon-trash-bg:   rgba(239,68,68,0.12);
      }
    }

    /* ── Card hover glow (approved cards only) ── */
    .kb-card-approved:hover {
      box-shadow: 0 0 0 1px rgba(99,102,241,0.30),
                  0 6px 24px rgba(99,102,241,0.14);
    }

    /* ── Tag hover ── */
    .kb-tag { transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease; }
    .kb-tag:hover {
      background:    var(--kb-tag-hover-bg)     !important;
      border-color:  var(--kb-tag-hover-border) !important;
      color:         var(--kb-tag-hover-text)   !important;
    }
    .kb-tag:hover .kb-tag-icon { color: var(--kb-accent); }

    /* ── Approval checkbox accent ── */
    .kb-checkbox { accent-color: #6366f1; }

    /* ── Primary gradient button (matches Quick Create / Generate) ── */
    .kb-btn-primary {
      background:  linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      box-shadow:  0 4px 14px rgba(79,70,229,0.35);
      transition:  transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
      color:       #ffffff;
      font-weight: 600;
      border:      none;
      cursor:      pointer;
      display:     inline-flex;
      align-items: center;
      gap:         0.375rem;
      padding:     0.5rem 1rem;
      border-radius: 0.75rem;
      font-size:   0.875rem;
    }
    .kb-btn-primary:hover:not(:disabled) {
      transform:   translateY(-1px);
      box-shadow:  0 6px 20px rgba(79,70,229,0.45);
      filter:      brightness(1.08);
    }
    .kb-btn-primary:active:not(:disabled) {
      transform:   translateY(0);
      box-shadow:  0 2px 8px rgba(79,70,229,0.30);
    }
    .kb-btn-primary:disabled { opacity: 0.65; cursor: not-allowed; }
  `}</style>
);

/* ─────────────────────────────────────────────────────────────
   Active filter chip — violet gradient (same as Quick Create)
───────────────────────────────────────────────────────────── */
const ACTIVE_CHIP_STYLE: React.CSSProperties = {
  background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
  color: '#ffffff',
  border: '1px solid transparent',
  boxShadow: '0 2px 8px rgba(79,70,229,0.35)',
};

const CATEGORIES = ['All', 'Company Info', 'Services', 'Case Studies', 'Templates', 'General'] as const;

/* ─────────────────────────────────────────────────────────────
   Contextual empty-state copy (logic unchanged)
───────────────────────────────────────────────────────────── */
const EMPTY_COPY: Record<string, { heading: string; body: string; cta: string }> = {
  All:            { heading: 'Your knowledge base is empty',    body: 'Add approved proposal language, case studies, and service descriptions. The AI includes only approved items when generating proposals.', cta: 'Add First Knowledge Item' },
  'Company Info': { heading: 'No company information yet',      body: 'Add your company background, team credentials, awards, and differentiators so the AI can represent your brand accurately.',             cta: 'Add Company Info' },
  Services:       { heading: 'No service descriptions yet',     body: 'Describe each service you offer. The AI uses these when drafting "Services & Deliverables" sections.',                                   cta: 'Add First Service' },
  'Case Studies': { heading: 'No case studies yet',             body: 'Add past client wins and project outcomes. These make proposals credible and evidence-based.',                                           cta: 'Add Case Study' },
  Templates:      { heading: 'No templates yet',                body: 'Store reusable phrases, boilerplate sections, or pricing templates the AI can draw from.',                                               cta: 'Add Template' },
  General:        { heading: 'No general items yet',            body: 'Add any approved company language that does not fit another category.',                                                                   cta: 'Add Knowledge Item' },
};

/* ─────────────────────────────────────────────────────────────
   KnowledgeBase page
───────────────────────────────────────────────────────────── */
export const KnowledgeBase: React.FC = () => {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KnowledgeItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<KnowledgeItemInput>({
    title: '', content: '', category: 'Company Info', tags: '', is_approved: true,
  });

  const [deleteTarget, setDeleteTarget] = useState<KnowledgeItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  /* ── Data fetching — logic unchanged ── */
  const fetchItems = async () => {
    try {
      setLoading(true);
      const cat = selectedCategory === 'All' ? undefined : selectedCategory;
      const data = await getKnowledgeItems(cat, searchQuery.trim() || undefined);
      setItems(data);
    } catch {
      toast.error('Failed to load knowledge base items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchItems, 250);
    return () => clearTimeout(t);
  }, [selectedCategory, searchQuery]);

  const openAdd = () => {
    setEditingItem(null);
    setFormData({ title: '', content: '', category: selectedCategory === 'All' ? 'Company Info' : selectedCategory, tags: '', is_approved: true });
    setIsFormOpen(true);
  };

  const openEdit = (item: KnowledgeItem) => {
    setEditingItem(item);
    setFormData({ title: item.title, content: item.content, category: item.category || 'Company Info', tags: item.tags || '', is_approved: item.is_approved });
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) { toast.error('Title is required'); return; }
    if (!formData.content.trim()) { toast.error('Content is required'); return; }
    try {
      setIsSubmitting(true);
      if (editingItem) {
        const updated = await updateKnowledgeItem(editingItem.id, formData);
        setItems(prev => prev.map(i => i.id === updated.id ? updated : i));
        toast.success('Knowledge item updated');
      } else {
        const created = await createKnowledgeItem(formData);
        setItems(prev => [created, ...prev]);
        toast.success('Knowledge item added');
      }
      setIsFormOpen(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save item');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleApproval = async (item: KnowledgeItem) => {
    try {
      const updated = await updateKnowledgeItem(item.id, { is_approved: !item.is_approved });
      setItems(prev => prev.map(i => i.id === item.id ? updated : i));
      toast.success(updated.is_approved ? 'Approved for AI generation' : 'Marked as pending review');
    } catch {
      toast.error('Failed to update approval status');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await deleteKnowledgeItem(deleteTarget.id);
      setItems(prev => prev.filter(i => i.id !== deleteTarget.id));
      toast.success('Item deleted');
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete item');
    } finally {
      setIsDeleting(false);
    }
  };

  const parseTags = (t?: string) =>
    t ? t.split(',').map(s => s.trim()).filter(Boolean) : [];

  const formatDate = (d?: string) => {
    if (!d) return '';
    try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
    catch { return d; }
  };

  const approvedCount = items.filter(i => i.is_approved).length;
  const emptyCopy = EMPTY_COPY[selectedCategory] || EMPTY_COPY['All'];

  return (
    <AppLayout
      title="Knowledge Base"
      subtitle="Approved company language the AI uses when generating proposals"
      actions={
        /* "Add Knowledge Item" matches Quick Create / Generate gradient */
        <button
          onClick={openAdd}
          className="kb-btn-primary"
          aria-label="Add knowledge item"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Knowledge Item
        </button>
      }
    >
      <KBStyles />

      <div className="space-y-5">

        {/* ── 1. Banner ── */}
        {!bannerDismissed && items.length > 0 && (
          <div
            className="flex items-start gap-3 p-4 rounded-xl"
            style={{
              background: 'var(--kb-banner-bg)',
              border: '1px solid var(--kb-banner-border)',
            }}
            role="note"
            aria-label="Knowledge base usage note"
          >
            <SourceTag source="memento" className="flex-shrink-0 mt-0.5" />

            {/*
              Color is set EXPLICITLY here via style= so it is never
              overridden by AppLayout's --ds-text or any parent cascade.
            */}
            <p
              className="flex-1 min-w-0 text-xs font-medium"
              style={{ color: 'var(--kb-banner-text)' }}
            >
              <strong
                className="font-bold"
                style={{ color: 'var(--kb-banner-bold)', fontWeight: 700 }}
              >
                Only approved items are sent to the AI.
              </strong>{' '}
              {approvedCount} of {items.length} item{items.length !== 1 ? 's' : ''} in this
              view {approvedCount === 1 ? 'is' : 'are'} approved. Toggle items using the
              approval badge.
            </p>

            <button
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss banner"
              className="flex-shrink-0 rounded transition-colors"
              style={{ color: 'var(--kb-accent)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--kb-accent-hover)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--kb-accent)'; }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── 2. Filter chips + search ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {CATEGORIES.map(cat => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-150 cursor-pointer"
                  style={
                    isActive
                      ? ACTIVE_CHIP_STYLE
                      : {
                          background: 'var(--kb-chip-bg)',
                          color: 'var(--kb-chip-text)',
                          border: '1px solid var(--kb-chip-border)',
                        }
                  }
                  onMouseEnter={e => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.background = '#eef2ff';
                      (e.currentTarget as HTMLElement).style.borderColor = '#818cf8';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.background = 'var(--kb-chip-bg)';
                      (e.currentTarget as HTMLElement).style.borderColor = 'var(--kb-chip-border)';
                    }
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="w-full md:w-72">
            <Input
              type="text"
              placeholder="Search knowledge..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
        </div>

        {/* ── 3. Content ── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[320px] text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
            <p className="text-sm">Loading knowledge base...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 px-6 border-2 border-dashed border-slate-200 rounded-2xl bg-white">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">{emptyCopy.heading}</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">{emptyCopy.body}</p>
            <button onClick={openAdd} className="kb-btn-primary">
              <Plus className="w-4 h-4" aria-hidden="true" />
              {emptyCopy.cta}
            </button>
            {selectedCategory !== 'All' && (
              <p className="mt-4 text-xs text-slate-400">
                <button className="text-indigo-500 hover:underline" onClick={() => setSelectedCategory('All')}>
                  View all categories
                </button>
              </p>
            )}
          </div>
        ) : (
          /* ── 4. Card grid ── */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map(item => {
              const tags = parseTags(item.tags);
              return (
                /*
                  overflow-hidden clips the accent bar to the card's
                  rounded-2xl corners so the bar never bleeds outside.
                */
                <div
                  key={item.id}
                  className={`
                    relative bg-white rounded-2xl border border-slate-200/80
                    shadow-xs overflow-hidden flex flex-col
                    transition-shadow duration-200
                    ${item.is_approved ? 'kb-card-approved' : ''}
                  `}
                >
                  {/*
                    Accent bar: 4px wide, fully opaque gradient,
                    top-0 bottom-0 so it matches the card height.
                    overflow-hidden on the parent clips it to border-radius.
                  */}
                  <span
                    className="absolute left-0 top-0 bottom-0"
                    style={{
                      width: '4px',
                      background: item.is_approved
                        ? 'var(--kb-bar-approved)'
                        : 'var(--kb-bar-pending)',
                    }}
                    aria-hidden="true"
                  />

                  {/* Card body — left-padded to clear the bar */}
                  <div className="pl-6 pr-5 pt-5 pb-5 flex-1 flex flex-col">

                    {/* Header: category label + approval badge */}
                    <div className="flex items-center justify-between gap-2 mb-3">

                      {/* Category label — unified indigo-50/200/800 */}
                      <span
                        className="inline-flex items-center text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full"
                        style={{
                          background: 'var(--kb-cat-bg)',
                          color: 'var(--kb-cat-text)',
                          border: '1px solid var(--kb-cat-border)',
                        }}
                      >
                        {item.category || 'General'}
                      </span>

                      {/* Approval badge */}
                      <button
                        onClick={() => handleToggleApproval(item)}
                        className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 rounded-full flex-shrink-0 transition-opacity hover:opacity-80"
                        title={item.is_approved ? 'Click to mark as pending' : 'Click to approve'}
                        aria-label={item.is_approved ? 'Approved — click to revoke' : 'Pending — click to approve'}
                      >
                        {item.is_approved ? (
                          <span
                            className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full"
                            style={{
                              background: 'var(--kb-approved-bg)',
                              color: 'var(--kb-approved-text)',
                              border: '1px solid var(--kb-approved-border)',
                            }}
                          >
                            <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                            Approved
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full"
                            style={{
                              background: 'var(--kb-pending-bg)',
                              color: 'var(--kb-pending-text)',
                              border: '1px solid var(--kb-pending-border)',
                            }}
                          >
                            <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                            Pending
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Title */}
                    <h4 className="text-sm font-bold text-slate-900 line-clamp-1 mb-2">{item.title}</h4>

                    {/* Content preview */}
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-4 flex-1 mb-4 whitespace-pre-line">
                      {item.content}
                    </p>

                    {/* Tag pills */}
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {tags.slice(0, 3).map((tag, i) => (
                          <span
                            key={i}
                            className="kb-tag inline-flex items-center gap-1 text-[11px] font-medium rounded-full cursor-default"
                            style={{
                              padding: '3px 10px',
                              background: 'var(--kb-tag-bg)',
                              color: 'var(--kb-tag-text)',
                              border: '1px solid var(--kb-tag-border)',
                            }}
                          >
                            <Tag
                              className="kb-tag-icon w-2.5 h-2.5 flex-shrink-0"
                              style={{ color: 'var(--kb-tag-icon)' }}
                              aria-hidden="true"
                            />
                            {tag}
                          </span>
                        ))}

                        {/* Overflow pill — indigo-50/200/700 */}
                        {tags.length > 3 && (
                          <span
                            className="inline-flex items-center text-[11px] font-medium rounded-full"
                            style={{
                              padding: '3px 10px',
                              background: 'var(--kb-overflow-bg)',
                              color: 'var(--kb-overflow-text)',
                              border: '1px solid var(--kb-overflow-border)',
                            }}
                          >
                            +{tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        {formatDate(item.created_at)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(item)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit"
                          aria-label={`Edit ${item.title}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(item)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete"
                          aria-label={`Delete ${item.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingItem ? 'Edit Knowledge Item' : 'Add Knowledge Item'}
        description="Only approved items are sent to the AI when generating proposals."
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g. Enterprise Cloud Migration Methodology"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              >
                {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <Input
              label="Tags (comma separated)"
              placeholder="cloud, aws, devops"
              value={formData.tags}
              onChange={e => setFormData({ ...formData, tags: e.target.value })}
              leftIcon={<Tag className="w-4 h-4" />}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Content / Description</label>
            <textarea
              rows={6}
              value={formData.content}
              onChange={e => setFormData({ ...formData, content: e.target.value })}
              placeholder="Paste methodology, metrics, case study details, or service descriptions..."
              className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-y"
              required
            />
          </div>

          {/* Approval row — indigo accent, explicit color so parent never overrides */}
          <div
            className="flex items-start gap-2.5 p-3.5 rounded-xl"
            style={{
              background: 'var(--kb-modal-row-bg)',
              border: '1px solid var(--kb-modal-row-border)',
            }}
          >
            <input
              type="checkbox"
              id="is_approved"
              checked={formData.is_approved}
              onChange={e => setFormData({ ...formData, is_approved: e.target.checked })}
              className="kb-checkbox w-4 h-4 rounded border-slate-300 cursor-pointer mt-0.5 flex-shrink-0"
            />
            <label
              htmlFor="is_approved"
              className="text-xs cursor-pointer select-none"
              style={{ color: 'var(--kb-modal-row-text)' }}
            >
              <strong
                className="font-semibold"
                style={{ color: 'var(--kb-modal-row-bold)', fontWeight: 600 }}
              >
                Approved for AI generation
              </strong>{' '}
              — When checked, this item will be included in the AI context when generating
              proposals. Uncheck to keep it as a draft.
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="kb-btn-primary"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : null}
              {editingItem ? 'Update Item' : 'Add Item'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Delete Confirmation Modal (unchanged) ── */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Knowledge Item"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100">
            <Trash2 className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm text-slate-700">
              Delete <span className="font-semibold">"{deleteTarget?.title}"</span>? This cannot be undone.
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-60"
              style={{ background: '#dc2626' }}
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin inline mr-1" /> : null}
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
};

export default KnowledgeBase;
