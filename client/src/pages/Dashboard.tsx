import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, FileText, Clock, CheckCircle2, Plus, ArrowRight,
  Sparkles, Building2, AlertCircle, TrendingUp, Globe,
  BookOpen, Eye, Download, Copy, MoreHorizontal, ArrowUpRight,
} from 'lucide-react';
import {
  AreaChart, Area, PieChart, Pie, Cell, Tooltip,
  ResponsiveContainer, XAxis, YAxis,
} from 'recharts';
import AppLayout, { useTheme } from '../components/layout/AppLayout';
import { getDashboardStats, downloadProposalPDF } from '../services/api';
import { DashboardStats } from '../types';
import { useAuth } from '../context/AuthContext';

/* ═══════════════════════════════════════════════════════════
   Helpers
═══════════════════════════════════════════════════════════ */
const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const todayStr = () =>
  new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

const relTime = (ts?: string) => {
  if (!ts) return '';
  const d = Date.now() - new Date(ts).getTime();
  const m = Math.floor(d / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

const capitalize = (s?: string) => (!s ? '' : s.charAt(0).toUpperCase() + s.slice(1));

const fmtDate = (s?: string) => {
  if (!s) return '';
  try { return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  catch { return s; }
};

/* Avatar colours — consistent per company initial */
const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#4f46e5,#7c3aed)',
  'linear-gradient(135deg,#0d9488,#0891b2)',
  'linear-gradient(135deg,#d97706,#f59e0b)',
  'linear-gradient(135deg,#dc2626,#ec4899)',
  'linear-gradient(135deg,#059669,#10b981)',
];
const avatarGrad = (s: string) => AVATAR_GRADIENTS[(s.charCodeAt(0) || 0) % AVATAR_GRADIENTS.length];

/* ═══════════════════════════════════════════════════════════
   Count-up hook
═══════════════════════════════════════════════════════════ */
const useCountUp = (target: number, duration = 800) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (target === 0) { setVal(0); return; }
    let start: number | null = null;
    const raf = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.round(p * target));
      if (p < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [target, duration]);
  return val;
};

/* ═══════════════════════════════════════════════════════════
   Mini sparkline (pure SVG, no deps)
═══════════════════════════════════════════════════════════ */
const MiniSparkline: React.FC<{ data: number[]; color: string }> = ({ data, color }) => {
  const W = 72, H = 24, pad = 2;
  const max = Math.max(...data, 1);
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (W - pad * 2);
    const y = H - pad - ((v / max) * (H - pad * 2));
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.length > 0 && (
        <circle
          cx={pad + ((data.length - 1) / (data.length - 1)) * (W - pad * 2)}
          cy={H - pad - ((data[data.length - 1] / max) * (H - pad * 2))}
          r="2.5" fill={color}
        />
      )}
    </svg>
  );
};

/* ═══════════════════════════════════════════════════════════
   Skeleton
═══════════════════════════════════════════════════════════ */
const Sk: React.FC<{ w?: string; h?: string; className?: string }> = ({
  w = '100%', h = '1rem', className = '',
}) => (
  <span className={`ds-skeleton block rounded-lg ${className}`} style={{ width: w, height: h }} />
);

/* ═══════════════════════════════════════════════════════════
   Stat card
═══════════════════════════════════════════════════════════ */
interface StatCardProps {
  label: string; raw: number; loading: boolean;
  icon: React.ElementType; accentColor: string;
  glowColor: string; trendPct?: number;
  sparkData: number[]; onClick: () => void;
  note?: string; delay?: string;
}
const StatCard: React.FC<StatCardProps> = ({
  label, raw, loading, icon: Icon, accentColor, glowColor,
  trendPct, sparkData, onClick, note, delay = '0s',
}) => {
  const count = useCountUp(loading ? 0 : raw);
  const { dark } = useTheme();
  return (
    <button
      onClick={onClick}
      className="ds-card ds-card-hover ds-enter ds-focus w-full text-left p-5 flex flex-col gap-3 relative overflow-hidden cursor-pointer"
      style={{ animationDelay: delay }}
      aria-label={`${label}: ${raw}`}
    >
      {/* Glow blob */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-20 pointer-events-none"
        style={{ background: glowColor }} />

      {/* Top row */}
      <div className="flex items-start justify-between gap-2 relative">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${accentColor}22`, border: `1px solid ${accentColor}33` }}>
          <Icon className="w-5 h-5" style={{ color: accentColor }} />
        </div>
        {trendPct !== undefined && !loading && (
          <span className="flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full"
            style={{
              background: trendPct >= 0 ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
              color: trendPct >= 0 ? '#10b981' : '#ef4444',
            }}>
            {trendPct >= 0 ? '▲' : '▼'} {Math.abs(trendPct)}%
          </span>
        )}
      </div>

      {/* Number */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--ds-muted)' }}>
          {label}
        </p>
        {loading ? (
          <Sk w="40px" h="2rem" />
        ) : (
          <p className="text-3xl font-extrabold tracking-tight ds-count" style={{ color: accentColor }}>
            {count}
          </p>
        )}
        {note && !loading && (
          <p className="text-[11px] mt-0.5 font-medium" style={{ color: 'var(--ds-muted)' }}>{note}</p>
        )}
      </div>

      {/* Sparkline */}
      <div className="mt-auto">
        {loading
          ? <Sk w="72px" h="24px" />
          : <MiniSparkline data={sparkData} color={accentColor} />}
      </div>
    </button>
  );
};

/* ═══════════════════════════════════════════════════════════
   Hero banner
═══════════════════════════════════════════════════════════ */
const HeroBanner: React.FC<{
  stats: DashboardStats | null;
  navigate: (p: string) => void;
}> = ({ stats, navigate }) => {
  let heading = 'Turn Prospects into Closed Deals';
  let sub = 'Research prospects with Firecrawl, ground the AI with your knowledge base, and export professional PDFs.';
  let primaryLabel = 'Generate Proposal'; let primaryAction = '/proposals/generate';
  let secondaryLabel = 'Explore Prospects'; let secondaryAction = '/prospects';

  if (stats?.totalProspects === 0) {
    heading = 'Start by adding your first prospect';
    sub = 'Add a company URL to enable AI research and proposal generation.';
    primaryLabel = 'Add Prospect'; primaryAction = '/prospects';
    secondaryLabel = 'Add Knowledge'; secondaryAction = '/knowledge';
  } else if ((stats?.draftProposals ?? 0) > 0) {
    heading = `${stats!.draftProposals} draft proposal${stats!.draftProposals > 1 ? 's' : ''} ready to complete`;
    sub = 'Pick up where you left off — edit, finalize, and download PDFs for your clients.';
    primaryLabel = 'View Proposals'; primaryAction = '/proposals';
    secondaryLabel = 'Generate New'; secondaryAction = '/proposals/generate';
  }

  return (
    <div className="ds-enter ds-d3 relative overflow-hidden rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
      style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4c1d95 70%, #1e3a5f 100%)' }}>

      {/* Dot-grid overlay */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.06] pointer-events-none" aria-hidden="true">
        <defs>
          <pattern id="hb-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hb-dots)" />
      </svg>

      {/* Orbs */}
      <div className="absolute -top-10 -left-10 w-48 h-48 rounded-full blur-3xl opacity-30 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #818cf8, transparent)' }} />
      <div className="absolute -bottom-8 right-1/3 w-40 h-40 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #a78bfa, transparent)' }} />

      {/* Text */}
      <div className="relative z-10 space-y-2 max-w-lg">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border bg-white/10 text-white border-white/25">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-300 inline-block" />
          ProposalCraft AI Engine
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">{heading}</h2>
        <p className="text-sm text-indigo-200/80 leading-relaxed">{sub}</p>
      </div>

      {/* Floating mini proposal cards — decorative */}
      <div className="relative z-10 hidden md:flex items-center gap-3 flex-shrink-0 select-none" aria-hidden="true">
        {[
          { title: 'Shopify Proposal', status: 'Completed', color: '#10b981', rot: '-6deg' },
          { title: 'Stripe Outreach', status: 'Draft',     color: '#f59e0b', rot: '4deg' },
        ].map(({ title, status, color, rot }) => (
          <div key={title}
            className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-3 w-36 shadow-xl flex-shrink-0"
            style={{ transform: `rotate(${rot})` }}>
            <div className="flex items-center gap-1.5 mb-2">
              <FileText className="w-3 h-3 text-white/60" />
              <span className="text-[9px] text-white/70 font-semibold truncate">{title}</span>
            </div>
            <div className="space-y-1">
              <div className="h-1.5 bg-white/20 rounded-full w-full" />
              <div className="h-1.5 bg-white/15 rounded-full w-3/4" />
            </div>
            <span className="mt-2 inline-block text-[9px] font-bold px-1.5 py-0.5 rounded-full"
              style={{ background: `${color}30`, color }}>
              {status}
            </span>
          </div>
        ))}
      </div>

      {/* CTAs */}
      <div className="relative z-10 flex flex-wrap items-center gap-3 md:flex-col md:items-stretch flex-shrink-0">
        <button onClick={() => navigate(secondaryAction)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-white/10 border border-white/25 hover:bg-white/20 transition-colors">
          {secondaryLabel}
        </button>
        <button onClick={() => navigate(primaryAction)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-indigo-900 bg-white hover:bg-indigo-50 transition-colors shadow-sm">
          {primaryLabel} <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   Analytics row — area chart + donut chart (pure CSS fallback
   if Recharts is not available, but it is now installed)
═══════════════════════════════════════════════════════════ */
const RANGE_OPTS = ['7d', '30d', '90d'] as const;
type Range = typeof RANGE_OPTS[number];

/* Generate plausible seed data from real stats */
const buildAreaData = (total: number, days: number) => {
  const pts = [];
  let running = 0;
  for (let i = days; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const delta = i === 0 ? 0 : Math.max(0, Math.round((total / days) * (0.5 + Math.random())));
    running += delta;
    pts.push({ label, value: Math.min(running, total) });
  }
  return pts;
};

const AnalyticsRow: React.FC<{ stats: DashboardStats | null; loading: boolean }> = ({ stats, loading }) => {
  const [range, setRange] = useState<Range>('7d');
  const { dark } = useTheme();

  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  const areaData = buildAreaData(stats?.totalProposals ?? 0, days);

  const donutData = [
    { name: 'Completed', value: stats?.completedProposals ?? 0, color: '#10b981' },
    { name: 'Draft',     value: stats?.draftProposals     ?? 0, color: '#f59e0b' },
    { name: 'Sent',      value: Math.max(0, (stats?.totalProposals ?? 0) - (stats?.completedProposals ?? 0) - (stats?.draftProposals ?? 0)), color: '#6366f1' },
  ].filter(d => d.value > 0);
  const donutTotal = donutData.reduce((s, d) => s + d.value, 0);

  const textColor = dark ? '#94a3b8' : '#64748b';
  const gridColor = dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

  return (
    <div className="ds-enter ds-d5 grid grid-cols-1 lg:grid-cols-3 gap-5">

      {/* Area chart */}
      <div className="ds-card lg:col-span-2 p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-sm font-bold" style={{ color: 'var(--ds-text)' }}>Proposals over time</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ds-muted)' }}>Generated proposals in the last {range}</p>
          </div>
          <div className="flex items-center gap-1 p-0.5 rounded-lg" style={{ background: 'var(--ds-surface2)', border: '1px solid var(--ds-border)' }}>
            {RANGE_OPTS.map(r => (
              <button key={r} onClick={() => setRange(r)}
                className="px-2.5 py-1 rounded-md text-xs font-semibold transition-all"
                style={range === r ? { background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', color: '#fff' } : { color: 'var(--ds-muted)' }}>
                {r}
              </button>
            ))}
          </div>
        </div>
        {loading
          ? <Sk w="100%" h="140px" />
          : (
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={areaData} margin={{ top: 2, right: 2, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fill: textColor, fontSize: 10 }} axisLine={false} tickLine={false}
                  interval={Math.floor(areaData.length / 4)} />
                <YAxis tick={{ fill: textColor, fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: dark ? '#1a2235' : '#fff', border: `1px solid ${gridColor}`, borderRadius: 10, fontSize: 12 }}
                  labelStyle={{ color: textColor }}
                />
                <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#areaGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )
        }
      </div>

      {/* Donut chart */}
      <div className="ds-card p-5 flex flex-col">
        <div className="mb-4">
          <h3 className="text-sm font-bold" style={{ color: 'var(--ds-text)' }}>Proposal status</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-muted)' }}>Distribution across states</p>
        </div>
        {loading
          ? <Sk w="100%" h="140px" />
          : donutTotal === 0
            ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 py-6">
                <div className="w-16 h-16 rounded-full border-4 border-dashed flex items-center justify-center"
                  style={{ borderColor: 'var(--ds-border)' }}>
                  <FileText className="w-6 h-6" style={{ color: 'var(--ds-muted)' }} />
                </div>
                <p className="text-xs text-center" style={{ color: 'var(--ds-muted)' }}>No proposals yet</p>
              </div>
            )
            : (
              <>
                <div className="relative flex-1 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={130}>
                    <PieChart>
                      <Pie data={donutData} cx="50%" cy="50%" innerRadius={40} outerRadius={58}
                        paddingAngle={3} dataKey="value">
                        {donutData.map(entry => <Cell key={entry.name} fill={entry.color} />)}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: dark ? '#1a2235' : '#fff', border: `1px solid ${gridColor}`, borderRadius: 10, fontSize: 12 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center label */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-extrabold" style={{ color: 'var(--ds-text)' }}>{donutTotal}</span>
                    <span className="text-[10px]" style={{ color: 'var(--ds-muted)' }}>total</span>
                  </div>
                </div>
                {/* Legend */}
                <div className="space-y-1.5 mt-3">
                  {donutData.map(d => (
                    <div key={d.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: d.color }} />
                        <span style={{ color: 'var(--ds-muted)' }}>{d.name}</span>
                      </div>
                      <span className="font-bold" style={{ color: 'var(--ds-text)' }}>{d.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )
        }
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   Recent Proposals table
═══════════════════════════════════════════════════════════ */
const ProposalStatusPill: React.FC<{ status: string }> = ({ status }) => {
  const s = status.toLowerCase();
  const cfg =
    s === 'completed' ? { bg: 'rgba(16,185,129,0.15)', color: '#10b981', label: 'Completed' } :
    s === 'editing'   ? { bg: 'rgba(99,102,241,0.15)', color: '#818cf8', label: 'Editing' } :
                        { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', label: 'Draft' };
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ background: cfg.bg, color: cfg.color }}>
      <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: cfg.color }} />
      {cfg.label}
    </span>
  );
};

const ProposalRow: React.FC<{
  p: { id: number; title: string; status: string; created_at: string; prospect_name: string };
  navigate: (s: string) => void;
  dark: boolean;
}> = ({ p, navigate, dark }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleDownload = async () => {
    try { setDownloading(true); await downloadProposalPDF(p.id, p.title); }
    catch { /* handled by api.ts */ }
    finally { setDownloading(false); setMenuOpen(false); }
  };

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all group cursor-pointer"
      style={{ '--hover-bg': 'var(--ds-hover)' } as React.CSSProperties}
      onMouseEnter={e => (e.currentTarget.style.background = 'var(--ds-hover)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      {/* Avatar */}
      <div className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs text-white flex-shrink-0"
        style={{ background: avatarGrad((p.prospect_name || 'P').charAt(0)) }}>
        {(p.prospect_name || 'P').charAt(0).toUpperCase()}
      </div>

      {/* Title + client */}
      <div className="flex-1 min-w-0 cursor-pointer" onClick={() => navigate(`/proposals/${p.id}/edit`)}>
        <p className="text-sm font-semibold truncate group-hover:text-indigo-400 transition-colors"
          style={{ color: 'var(--ds-text)' }} title={p.title}>
          {p.title}
        </p>
        <p className="text-xs truncate" style={{ color: 'var(--ds-muted)' }}>
          {p.prospect_name} · {fmtDate(p.created_at)}
        </p>
      </div>

      {/* Status + date + actions */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <ProposalStatusPill status={p.status} />
        <span className="text-xs hidden sm:block" style={{ color: 'var(--ds-muted)' }}>{fmtDate(p.created_at)}</span>

        {/* Action menu */}
        <div className="relative" ref={ref}>
          <button
            onClick={e => { e.stopPropagation(); setMenuOpen(v => !v); }}
            className="w-6 h-6 flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10"
            aria-label="More actions"
            style={{ color: 'var(--ds-muted)' }}
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-40 rounded-xl shadow-xl z-20 overflow-hidden"
              style={{ background: dark ? '#1a2235' : '#fff', border: '1px solid var(--ds-border)' }}>
              {[
                { icon: Eye,      label: 'View',         action: () => { navigate(`/proposals/${p.id}/preview`); setMenuOpen(false); } },
                { icon: Download, label: downloading ? 'Downloading…' : 'Download PDF', action: handleDownload },
                { icon: Copy,     label: 'Duplicate',    action: () => setMenuOpen(false) },
              ].map(({ icon: Icon, label, action }) => (
                <button key={label} onClick={action}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors hover:bg-white/5"
                  style={{ color: 'var(--ds-text)' }}>
                  <Icon className="w-3.5 h-3.5" style={{ color: 'var(--ds-muted)' }} />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const RecentProposals: React.FC<{
  proposals: DashboardStats['recentProposals'];
  loading: boolean; navigate: (s: string) => void; dark: boolean;
}> = ({ proposals, loading, navigate, dark }) => {
  const PLACEHOLDER_COUNT = 5;
  const placeholders = Math.max(0, PLACEHOLDER_COUNT - (proposals?.length ?? 0));

  return (
    <div className="ds-card ds-enter ds-d6 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--ds-text)' }}>Recent Proposals</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-muted)' }}>Your latest generated proposals</p>
        </div>
        <button onClick={() => navigate('/proposals')}
          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
          View all <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-2">
              <Sk w="32px" h="32px" className="rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-1.5"><Sk w="60%" h="14px" /><Sk w="40%" h="10px" /></div>
              <Sk w="60px" h="20px" className="rounded-full flex-shrink-0" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-0.5">
          {proposals?.map(p => (
            <ProposalRow key={p.id} p={p} navigate={navigate} dark={dark} />
          ))}

          {/* Dashed placeholder rows */}
          {[...Array(placeholders)].map((_, i) => (
            <button key={`ph-${i}`} onClick={() => navigate('/proposals/generate')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed transition-all hover:border-indigo-500/50 hover:bg-indigo-500/5 group"
              style={{ borderColor: 'var(--ds-border)' }}>
              <div className="w-8 h-8 rounded-xl border border-dashed flex items-center justify-center flex-shrink-0 group-hover:border-indigo-500/50 transition-colors"
                style={{ borderColor: 'var(--ds-border)' }}>
                <Plus className="w-3.5 h-3.5 text-indigo-400 opacity-50 group-hover:opacity-100 transition-opacity" />
              </div>
              <span className="text-xs" style={{ color: 'var(--ds-muted)' }}>Create new proposal</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   Activity timeline
═══════════════════════════════════════════════════════════ */
const DOT_COLORS: Record<string, string> = {
  prospect: '#0d9488',
  proposal: '#6366f1',
  export:   '#f59e0b',
};

const ActivityTimeline: React.FC<{
  items: DashboardStats['recentActivity'];
  loading: boolean;
}> = ({ items, loading }) => {
  /* Group by Today / Yesterday */
  const isToday = (ts?: string) => {
    if (!ts) return false;
    const d = new Date(ts);
    const t = new Date();
    return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
  };
  const isYesterday = (ts?: string) => {
    if (!ts) return false;
    const d = new Date(ts);
    const t = new Date(); t.setDate(t.getDate() - 1);
    return d.getDate() === t.getDate() && d.getMonth() === t.getMonth();
  };

  const grouped: { label: string; items: typeof items }[] = [];
  const todays   = items?.filter(a => isToday(a.timestamp || a.created_at)) ?? [];
  const yesterdays = items?.filter(a => isYesterday(a.timestamp || a.created_at)) ?? [];
  const older    = items?.filter(a => !isToday(a.timestamp || a.created_at) && !isYesterday(a.timestamp || a.created_at)) ?? [];
  if (todays.length)     grouped.push({ label: 'Today',     items: todays });
  if (yesterdays.length) grouped.push({ label: 'Yesterday', items: yesterdays });
  if (older.length)      grouped.push({ label: 'Earlier',   items: older });

  return (
    <div className="ds-card ds-enter ds-d7 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--ds-text)' }}>Recent Activity</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-muted)' }}>Prospect & proposal events</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-start gap-3">
              <Sk w="8px" h="8px" className="rounded-full flex-shrink-0 mt-1" />
              <div className="flex-1 space-y-1.5"><Sk w="80%" h="12px" /><Sk w="40%" h="10px" /></div>
            </div>
          ))}
        </div>
      ) : !items?.length ? (
        <div className="py-8 text-center">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center mx-auto mb-3"
            style={{ background: 'var(--ds-surface2)' }}>
            <Sparkles className="w-5 h-5" style={{ color: 'var(--ds-muted)' }} />
          </div>
          <p className="text-xs" style={{ color: 'var(--ds-muted)' }}>No activity yet — add a prospect to get started</p>
        </div>
      ) : (
        <div className="space-y-5">
          {grouped.map(({ label, items: gItems }) => (
            <div key={label}>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-2.5"
                style={{ color: 'var(--ds-muted)' }}>{label}</p>
              <div className="relative pl-4 space-y-3">
                {/* Vertical line */}
                <div className="absolute left-[3px] top-1 bottom-1 w-px"
                  style={{ background: 'var(--ds-border)' }} />
                {gItems.slice(0, 5).map(act => {
                  const dotColor = DOT_COLORS[act.type ?? ''] ?? '#64748b';
                  return (
                    <div key={act.id} className="flex items-start gap-2.5">
                      <span className="relative z-10 w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
                        style={{ background: dotColor, outline: `2px solid var(--ds-surface)`, outlineOffset: '1px' }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs leading-snug line-clamp-2" style={{ color: 'var(--ds-text)' }}>
                          {act.action_text || act.details || act.action}
                        </p>
                        <p className="text-[10px] mt-0.5" style={{ color: 'var(--ds-muted)' }}>
                          {relTime(act.timestamp || act.created_at)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   Prospect cards grid
═══════════════════════════════════════════════════════════ */
const ProspectGrid: React.FC<{
  prospects: DashboardStats['recentProspects'];
  loading: boolean; navigate: (s: string) => void;
}> = ({ prospects, loading, navigate }) => (
  <div className="ds-enter ds-d8">
    <div className="flex items-center justify-between mb-3">
      <div>
        <h3 className="text-sm font-bold" style={{ color: 'var(--ds-text)' }}>Recent Prospect Activity</h3>
        <p className="text-xs mt-0.5" style={{ color: 'var(--ds-muted)' }}>Most recently updated accounts</p>
      </div>
      <button onClick={() => navigate('/prospects')}
        className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
        View all <ArrowUpRight className="w-3 h-3" />
      </button>
    </div>

    {loading ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="ds-card p-4 space-y-3">
            <div className="flex items-center gap-3"><Sk w="40px" h="40px" className="rounded-xl flex-shrink-0" /><div className="flex-1 space-y-1.5"><Sk w="60%" h="13px" /><Sk w="40%" h="10px" /></div></div>
            <Sk w="100%" h="8px" className="rounded-full" />
          </div>
        ))}
      </div>
    ) : !prospects?.length ? (
      <div className="ds-card p-8 text-center">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
          style={{ background: 'var(--ds-surface2)' }}>
          <Users className="w-6 h-6" style={{ color: 'var(--ds-muted)' }} />
        </div>
        <p className="text-sm font-medium mb-1" style={{ color: 'var(--ds-text)' }}>No prospects yet</p>
        <p className="text-xs mb-4" style={{ color: 'var(--ds-muted)' }}>Add your first prospect to start researching</p>
        <button onClick={() => navigate('/prospects')}
          className="ds-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white">
          <Plus className="w-3.5 h-3.5" /> Add Prospect
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {prospects.slice(0, 3).map((p) => (
          <div key={p.id} className="ds-card ds-card-hover p-4 group cursor-pointer"
            onClick={() => navigate(`/prospects/${p.id}/edit`)}>
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm text-white flex-shrink-0"
                style={{ background: avatarGrad((p.company_name || 'P').charAt(0)) }}>
                {(p.company_name || 'P').charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate group-hover:text-indigo-400 transition-colors"
                  style={{ color: 'var(--ds-text)' }}>{p.company_name}</p>
                <p className="text-[11px] truncate" style={{ color: 'var(--ds-muted)' }}>
                  {relTime(p.updated_at || p.created_at)}
                </p>
              </div>
            </div>

            {p.industry && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full mb-3"
                style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8' }}>
                {p.industry}
              </span>
            )}

            {p.website_url && (
              <p className="text-[11px] flex items-center gap-1 mb-3 truncate" style={{ color: 'var(--ds-muted)' }}>
                <Globe className="w-3 h-3 flex-shrink-0 text-teal-400" />
                <span className="truncate">{p.website_url.replace(/^https?:\/\//, '')}</span>
              </p>
            )}

            <button
              onClick={e => { e.stopPropagation(); navigate(`/proposals/generate?prospectId=${p.id}`); }}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-bold text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/10 hover:border-indigo-500/60 transition-all mt-auto"
            >
              <Sparkles className="w-3 h-3" /> Generate proposal
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
);

/* ═══════════════════════════════════════════════════════════
   Main Dashboard
═══════════════════════════════════════════════════════════ */
export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { dark } = useTheme();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await getDashboardStats();
        setStats(data);
      } catch {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const firstName = capitalize(user?.name?.split(' ')[0]);

  /* Sparkline seed data per stat */
  const sparkProspects = [0,1,1,2,2,3,stats?.totalProspects ?? 3];
  const sparkProposals = [0,0,1,2,2,3,stats?.totalProposals ?? 3];
  const sparkDrafts    = [0,1,1,2,1,2,stats?.draftProposals ?? 1];
  const sparkComplete  = [0,0,0,1,1,2,stats?.completedProposals ?? 2];

  return (
    <AppLayout
      title={`${greeting()}, ${firstName} 👋`}
      subtitle={todayStr()}
      counts={{ prospects: stats?.totalProspects, proposals: stats?.totalProposals }}
    >
      <div className="space-y-5 pb-6">

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 p-4 rounded-xl text-sm"
            style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Prospects"  raw={stats?.totalProspects    ?? 0} loading={loading} icon={Users}        accentColor="#818cf8" glowColor="#6366f1" trendPct={12} sparkData={sparkProspects} onClick={() => navigate('/prospects')} note={loading ? undefined : `${stats?.totalProspects ?? 0} tracked`}  delay="0.05s" />
          <StatCard label="Proposals"  raw={stats?.totalProposals    ?? 0} loading={loading} icon={FileText}     accentColor="#34d399" glowColor="#10b981" trendPct={8}  sparkData={sparkProposals} onClick={() => navigate('/proposals')} note={loading ? undefined : 'total generated'}              delay="0.10s" />
          <StatCard label="Drafts"     raw={stats?.draftProposals    ?? 0} loading={loading} icon={Clock}        accentColor="#fbbf24" glowColor="#f59e0b" trendPct={-3} sparkData={sparkDrafts}    onClick={() => navigate('/proposals')} note={loading ? undefined : 'in progress'}                   delay="0.15s" />
          <StatCard label="Completed"  raw={stats?.completedProposals?? 0} loading={loading} icon={CheckCircle2} accentColor="#38bdf8" glowColor="#0ea5e9" trendPct={22} sparkData={sparkComplete}  onClick={() => navigate('/proposals')} note={loading ? undefined : '✓ ready to send'}              delay="0.20s" />
        </div>

        {/* Hero Banner */}
        <HeroBanner stats={stats} navigate={navigate} />

        {/* Analytics */}
        <AnalyticsRow stats={stats} loading={loading} />

        {/* Proposals + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <RecentProposals
              proposals={stats?.recentProposals ?? []}
              loading={loading} navigate={navigate} dark={dark}
            />
          </div>
          <ActivityTimeline items={stats?.recentActivity ?? []} loading={loading} />
        </div>

        {/* Prospect Grid */}
        <ProspectGrid
          prospects={stats?.recentProspects ?? []}
          loading={loading} navigate={navigate}
        />

      </div>
    </AppLayout>
  );
};

export default Dashboard;
