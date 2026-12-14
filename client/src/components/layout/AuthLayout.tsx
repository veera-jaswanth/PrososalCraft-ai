/**
 * AuthLayout — shared split-screen shell for Login and Register.
 *
 * Left panel:  logo + children (the page-specific form)
 * Right panel: branded showcase (identical on both pages)
 *
 * Height fix: the root is `h-screen overflow-hidden` on desktop so both
 * panels always fill exactly the viewport with no dark strip at the bottom.
 * On mobile the right panel is hidden and the left scrolls freely.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, TrendingUp, CheckCircle, Zap, FileText,
  Star, Shield, Users,
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   Global keyframes + CSS variables — injected once per mount.
   Wrapped in prefers-reduced-motion so non-animated OSes are safe.
───────────────────────────────────────────────────────────── */
export const AuthStyles: React.FC = () => (
  <style>{`
    /* ── Keyframe animations ── */
    @media (prefers-reduced-motion: no-preference) {
      @keyframes pcFadeUp {
        from { opacity: 0; transform: translateY(16px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes pcFloat {
        0%, 100% { transform: translateY(0px) rotate(var(--r, 0deg)); }
        50%       { transform: translateY(-10px) rotate(var(--r, 0deg)); }
      }
      @keyframes pcFloatReverse {
        0%, 100% { transform: translateY(0px) rotate(var(--r, 0deg)); }
        50%       { transform: translateY(10px) rotate(var(--r, 0deg)); }
      }
      @keyframes pcPulseOrb {
        0%, 100% { opacity: 0.55; transform: scale(1); }
        50%       { opacity: 0.75; transform: scale(1.08); }
      }
      @keyframes pcTyping {
        0%  { width: 0%; }
        40% { width: 85%; }
        60% { width: 85%; }
        100%{ width: 0%; }
      }
      @keyframes pcSpark {
        0%, 100% { transform: rotate(0deg) scale(1); }
        50%       { transform: rotate(180deg) scale(1.15); }
      }
      @keyframes pcPageIn {
        from { opacity: 0; transform: translateY(12px); }
        to   { opacity: 1; transform: translateY(0); }
      }

      .pc-fade-up  { animation: pcFadeUp  0.50s ease both; }
      .pc-page-in  { animation: pcPageIn  0.40s ease both; }

      .pc-delay-1  { animation-delay: 0.06s; }
      .pc-delay-2  { animation-delay: 0.12s; }
      .pc-delay-3  { animation-delay: 0.18s; }
      .pc-delay-4  { animation-delay: 0.24s; }
      .pc-delay-5  { animation-delay: 0.30s; }

      .pc-float     { animation: pcFloat        var(--dur, 5s) ease-in-out infinite; }
      .pc-float-rev { animation: pcFloatReverse var(--dur, 6s) ease-in-out infinite; }
      .pc-pulse-orb { animation: pcPulseOrb 4s ease-in-out infinite; }
      .pc-typing    { animation: pcTyping   3.2s ease-in-out infinite; }
      .pc-spark     { animation: pcSpark    6s   ease-in-out infinite; }
    }

    /* ── CSS variables — light + dark ── */
    :root {
      --auth-bg:           #f8fafc;
      --auth-text:         #0f172a;
      --auth-muted:        #64748b;
      --auth-input-bg:     #ffffff;
      --auth-input-border: #e2e8f0;
      --auth-divider:      rgba(226,232,240,0.9);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --auth-bg:           #0f172a;
        --auth-text:         #f1f5f9;
        --auth-muted:        #94a3b8;
        --auth-input-bg:     #0f172a;
        --auth-input-border: #334155;
        --auth-divider:      rgba(51,65,85,0.9);
      }
    }

    /* ── Utility classes referencing variables ── */
    .auth-root        { background-color: var(--auth-bg); }
    .auth-text        { color: var(--auth-text); }
    .auth-muted       { color: var(--auth-muted); }
    .auth-input {
      background-color: var(--auth-input-bg);
      border-color:     var(--auth-input-border);
      color:            var(--auth-text);
    }
    .auth-divider { border-color: var(--auth-divider); }

    /* ── Gradient primary button ── */
    .pc-btn-primary {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      box-shadow: 0 4px 14px rgba(79,70,229,0.35);
      transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
    }
    .pc-btn-primary:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(79,70,229,0.45);
      filter: brightness(1.08);
    }
    .pc-btn-primary:active:not(:disabled) {
      transform: translateY(0);
      box-shadow: 0 2px 8px rgba(79,70,229,0.3);
    }

    /* ── Secondary outline button ── */
    .pc-btn-secondary {
      background-color: var(--auth-input-bg);
      border-color:     var(--auth-input-border);
      color:            var(--auth-text);
      transition: background 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
    }
    .pc-btn-secondary:hover {
      background-color: rgba(99,102,241,0.06);
      border-color: #a5b4fc;
      transform: translateY(-1px);
    }

    /* ── Input focus glow ── */
    .pc-input:focus {
      outline: none;
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99,102,241,0.18);
    }
    .pc-input:hover:not(:focus) {
      border-color: #a5b4fc;
    }

    /* ── Glassmorphism for right panel ── */
    .pc-glass {
      background: rgba(255,255,255,0.10);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255,255,255,0.18);
    }
    .pc-glass-strong {
      background: rgba(255,255,255,0.14);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border: 1px solid rgba(255,255,255,0.22);
    }

    /* ── Sparkline ── */
    .pc-sparkline {
      fill: none;
      stroke: #a78bfa;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `}</style>
);

/* ─────────────────────────────────────────────────────────────
   Right-panel building blocks — defined once, shared by both pages
───────────────────────────────────────────────────────────── */

const DotGrid: React.FC = () => (
  <svg
    className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <pattern id="auth-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.2" fill="white" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#auth-dots)" />
  </svg>
);

const GlowOrbs: React.FC = () => (
  <>
    <div
      className="pc-pulse-orb absolute -top-24 -left-24 w-80 h-80 rounded-full pointer-events-none"
      style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.55) 0%, transparent 70%)' }}
    />
    <div
      className="pc-pulse-orb absolute top-1/2 -right-32 w-96 h-96 rounded-full pointer-events-none"
      style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.45) 0%, transparent 70%)', animationDelay: '2s' }}
    />
    <div
      className="pc-pulse-orb absolute -bottom-20 left-1/4 w-64 h-64 rounded-full pointer-events-none"
      style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.35) 0%, transparent 70%)', animationDelay: '1s' }}
    />
  </>
);

const Sparkline: React.FC = () => (
  <svg width="52" height="22" viewBox="0 0 52 22" className="overflow-visible" aria-hidden="true">
    <polyline className="pc-sparkline" points="0,18 8,13 16,15 24,8 32,10 40,4 52,2" />
    <circle cx="52" cy="2" r="2.5" fill="#a78bfa" />
  </svg>
);

const TypingLine: React.FC<{ width: string; delay?: string }> = ({ width, delay = '0s' }) => (
  <div className="h-2.5 rounded-full bg-white/20 overflow-hidden" style={{ width }}>
    <div className="pc-typing h-full rounded-full bg-white/50" style={{ animationDelay: delay }} />
  </div>
);

const ProposalMockup: React.FC = () => (
  <div
    className="pc-glass-strong pc-float rounded-2xl p-5 w-72 shadow-2xl"
    style={{ '--dur': '5s', '--r': '-2deg' } as React.CSSProperties}
  >
    <div className="flex items-center gap-2.5 mb-4">
      <div className="w-7 h-7 rounded-lg bg-indigo-500/60 flex items-center justify-center flex-shrink-0">
        <FileText className="w-3.5 h-3.5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold text-white truncate">Shopify — AI Transformation</div>
        <div className="text-[10px] text-white/50">Proposal · Draft</div>
      </div>
      <span className="text-[10px] font-bold bg-emerald-500/25 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full whitespace-nowrap">
        ✓ 12s
      </span>
    </div>

    <div className="mb-3">
      <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 mb-2">Executive Summary</div>
      <div className="space-y-1.5">
        <TypingLine width="100%" delay="0s" />
        <TypingLine width="88%"  delay="0.3s" />
        <TypingLine width="72%"  delay="0.6s" />
      </div>
    </div>

    <div className="mb-4">
      <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 mb-2">Proposed Solution</div>
      <div className="space-y-1.5">
        <TypingLine width="95%" delay="0.2s" />
        <TypingLine width="78%" delay="0.5s" />
      </div>
    </div>

    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30">🔍 Firecrawl</span>
      <span className="text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">✓ Memento</span>
      <span className="text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-400/30">✦ AI Draft</span>
    </div>
  </div>
);

const FloatingCards: React.FC = () => (
  <>
    <div
      className="pc-glass pc-float-rev absolute -top-6 right-0 rounded-xl p-3 shadow-xl w-36"
      style={{ '--dur': '6s', '--r': '4deg' } as React.CSSProperties}
    >
      <div className="flex items-center gap-1.5 mb-1.5">
        <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
        <span className="text-[10px] font-bold text-white">Win rate</span>
      </div>
      <div className="text-lg font-extrabold text-emerald-400 leading-none mb-1.5">+32%</div>
      <Sparkline />
    </div>

    <div
      className="pc-glass pc-float absolute -bottom-4 -left-10 rounded-xl p-3 shadow-xl"
      style={{ '--dur': '4.5s', '--r': '-5deg', animationDelay: '0.8s' } as React.CSSProperties}
    >
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-lg bg-emerald-500/30 flex items-center justify-center flex-shrink-0">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
        </div>
        <div>
          <div className="text-[10px] font-bold text-white whitespace-nowrap">Proposal sent ✓</div>
          <div className="text-[9px] text-white/50">Shopify · just now</div>
        </div>
      </div>
    </div>

    <div
      className="pc-glass pc-float absolute bottom-20 -right-8 rounded-xl p-3 shadow-xl"
      style={{ '--dur': '5.5s', '--r': '3deg', animationDelay: '1.2s' } as React.CSSProperties}
    >
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-lg bg-violet-500/30 flex items-center justify-center flex-shrink-0">
          <Zap className="w-3.5 h-3.5 text-violet-300" />
        </div>
        <div>
          <div className="text-[10px] font-bold text-white whitespace-nowrap">AI-tailored</div>
          <div className="text-[9px] text-white/50">to client context</div>
        </div>
      </div>
    </div>
  </>
);

const FeatureRow: React.FC = () => {
  const features = [
    { icon: Zap,      label: 'AI-tailored',   desc: 'Live research' },
    { icon: FileText, label: 'Brand-ready',    desc: 'Your tone & style' },
    { icon: Users,    label: 'Track clients',  desc: 'Know when they read' },
  ];
  return (
    <div className="grid grid-cols-3 gap-2 mt-7">
      {features.map(({ icon: Icon, label, desc }) => (
        <div key={label} className="pc-glass rounded-xl p-3 flex flex-col items-center text-center gap-1.5">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <Icon className="w-4 h-4 text-indigo-200" />
          </div>
          <span className="text-[10px] font-bold text-white leading-tight">{label}</span>
          <span className="text-[9px] text-white/50 leading-tight">{desc}</span>
        </div>
      ))}
    </div>
  );
};

const Testimonial: React.FC = () => (
  <div className="pc-glass rounded-2xl p-4 mt-4">
    <div className="flex gap-0.5 mb-2.5">
      {[...Array(5)].map((_, i) => (
        <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
      ))}
    </div>
    <p className="text-xs text-white/85 leading-relaxed italic mb-3">
      "We cut proposal time from 4 hours to 12 minutes. Win rate up 30% in Q1."
    </p>
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
        SM
      </div>
      <div>
        <div className="text-xs font-bold text-white">Sarah Mitchell</div>
        <div className="text-[10px] text-white/50">VP Sales, TechFlow Inc</div>
      </div>
    </div>
  </div>
);

const StatsStrip: React.FC = () => (
  <div className="flex items-center justify-around pt-5 border-t border-white/10">
    {[
      { value: '10k+', label: 'proposals' },
      { value: '92%',  label: 'satisfaction' },
      { value: '3×',   label: 'faster' },
    ].map(({ value, label }, i) => (
      <React.Fragment key={label}>
        {i > 0 && <div className="w-px h-8 bg-white/15" />}
        <div className="text-center">
          <div className="text-sm font-extrabold text-white">{value}</div>
          <div className="text-[10px] text-white/50">{label}</div>
        </div>
      </React.Fragment>
    ))}
  </div>
);

/** The right showcase panel — identical on Login and Register */
const ShowcasePanel: React.FC = () => (
  <div
    className="hidden lg:flex flex-col h-full w-full relative overflow-hidden px-10 py-10"
    style={{ background: 'linear-gradient(145deg, #1e1b4b 0%, #312e81 30%, #4c1d95 65%, #3730a3 100%)' }}
    aria-hidden="true"
  >
    <DotGrid />
    <GlowOrbs />

    {/* Content wrapper — centered with max-width, spread top-to-bottom */}
    <div className="relative z-10 flex-1 flex flex-col justify-between max-w-xl mx-auto w-full min-h-0">

      {/* Top: brand mark + headline */}
      <div className="flex-shrink-0">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
            <Sparkles className="pc-spark w-5 h-5 text-white" />
          </div>
          <span className="text-sm font-bold text-white tracking-tight">ProposalCraft AI</span>
        </div>

        <h2 className="text-3xl font-extrabold text-white leading-tight tracking-tight mb-3">
          Win more clients<br />
          with proposals<br />
          <span
            className="text-transparent bg-clip-text"
            style={{ backgroundImage: 'linear-gradient(90deg, #a78bfa, #818cf8)' }}
          >
            written in minutes
          </span>
        </h2>
        <p className="text-sm text-white/60 leading-relaxed max-w-xs">
          Firecrawl researches your prospect. Gemini AI drafts every section.
          You review and win.
        </p>
      </div>

      {/* Middle: mockup + floating cards + features */}
      <div className="flex-shrink-0 py-6">
        <div className="relative mx-auto w-72">
          <ProposalMockup />
          <FloatingCards />
        </div>
        <FeatureRow />
      </div>

      {/* Bottom: testimonial + stats */}
      <div className="flex-shrink-0">
        <Testimonial />
        <div className="mt-4">
          <StatsStrip />
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   AuthLayout — the shared page shell
───────────────────────────────────────────────────────────── */
export interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => (
  <>
    <AuthStyles />

    {/*
      Desktop: h-screen overflow-hidden — both panels are exactly
      the viewport height, no dark strip at the bottom.
      Mobile: min-h-screen, single column, right panel hidden.
    */}
    <div className="auth-root min-h-screen w-full grid grid-cols-1 lg:grid-cols-[minmax(480px,45%)_1fr] lg:h-screen lg:overflow-hidden">

      {/* ── Left form panel ───────────────────────────────── */}
      <div className="flex flex-col lg:h-full lg:overflow-y-auto relative">

        {/* Mobile accent bar */}
        <div
          className="lg:hidden h-1.5 w-full flex-shrink-0"
          style={{ background: 'linear-gradient(90deg, #4f46e5, #7c3aed)' }}
        />

        {/* Mobile background glow */}
        <div
          className="lg:hidden absolute top-0 left-1/2 -translate-x-1/2 w-[480px] h-[260px] pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at center top, rgba(99,102,241,0.11) 0%, transparent 70%)' }}
        />

        {/* Logo — top-left */}
        <div className="relative z-10 p-6 pb-0 flex-shrink-0">
          <Link to="/" className="inline-flex items-center gap-2.5 no-underline">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-200 flex-shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="leading-none">
              <div className="text-sm font-bold tracking-tight auth-text">ProposalCraft AI</div>
              <div className="text-[9px] font-bold tracking-widest uppercase text-indigo-600">AI Platform</div>
            </div>
          </Link>
        </div>

        {/* Form — vertically centered in the remaining space */}
        <div className="flex-1 flex items-center justify-center px-6 py-8 sm:px-10 relative z-10">
          <div className="w-full max-w-[420px]">
            {children}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 px-6 pb-6 sm:px-10 flex-shrink-0 space-y-2">
          <div className="flex items-center justify-center gap-1.5 text-xs auth-muted">
            <Shield className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" aria-hidden="true" />
            <span>256-bit encrypted · SOC 2 compliant</span>
          </div>
          <p className="text-center text-xs auth-muted">
            By continuing you agree to our{' '}
            <a href="#" className="text-indigo-600 hover:underline font-medium">Terms</a>
            {' · '}
            <a href="#" className="text-indigo-600 hover:underline font-medium">Privacy</a>
            {' · '}
            <a href="#" className="text-indigo-600 hover:underline font-medium">Help</a>
          </p>
        </div>
      </div>

      {/* ── Right showcase panel ───────────────────────────── */}
      <ShowcasePanel />

    </div>
  </>
);

export default AuthLayout;
