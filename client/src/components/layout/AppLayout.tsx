import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, BookOpen, Plus, Search } from 'lucide-react';
import Sidebar from './Sidebar';

/* ─────────────────────────────────────────────────────────────
   Theme context — dark/light, shared across the whole app
───────────────────────────────────────────────────────────── */
interface ThemeCtx { dark: boolean; toggle: () => void; }
const ThemeContext = createContext<ThemeCtx>({ dark: true, toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);

/* ─────────────────────────────────────────────────────────────
   CSS variables injected once — drives both themes
───────────────────────────────────────────────────────────── */
const ThemeStyles: React.FC<{ dark: boolean }> = ({ dark }) => (
  <style>{`
    :root {
      --ds-bg:          ${dark ? '#0b1020' : '#f8fafc'};
      --ds-surface:     ${dark ? '#111827' : '#ffffff'};
      --ds-surface2:    ${dark ? '#1a2235' : '#f1f5f9'};
      --ds-border:      ${dark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)'};
      --ds-text:        ${dark ? '#f1f5f9' : '#0f172a'};
      --ds-muted:       ${dark ? '#64748b' : '#64748b'};
      --ds-hover:       ${dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'};
      --ds-card-shadow: ${dark ? '0 1px 3px rgba(0,0,0,0.5),0 8px 24px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.08),0 4px 16px rgba(0,0,0,0.04)'};
    }

    /* ── Staggered entrance ── */
    @media (prefers-reduced-motion: no-preference) {
      @keyframes dsSlideUp {
        from { opacity: 0; transform: translateY(14px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes dsCountUp {
        from { opacity: 0; transform: translateY(6px) scale(0.92); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }
      .ds-enter   { animation: dsSlideUp  0.45s ease both; }
      .ds-d1 { animation-delay: 0.05s; }
      .ds-d2 { animation-delay: 0.10s; }
      .ds-d3 { animation-delay: 0.15s; }
      .ds-d4 { animation-delay: 0.20s; }
      .ds-d5 { animation-delay: 0.25s; }
      .ds-d6 { animation-delay: 0.30s; }
      .ds-d7 { animation-delay: 0.35s; }
      .ds-d8 { animation-delay: 0.40s; }
      .ds-count { animation: dsCountUp 0.5s ease both; }
    }

    /* ── Shared card style ── */
    .ds-card {
      background: var(--ds-surface);
      border: 1px solid var(--ds-border);
      border-radius: 1rem;
      box-shadow: var(--ds-card-shadow);
      transition: box-shadow 0.2s ease, transform 0.2s ease;
    }
    .ds-card-hover:hover {
      box-shadow: 0 8px 32px rgba(79,70,229,0.18), var(--ds-card-shadow);
      transform: translateY(-2px);
    }

    /* ── Skeleton pulse ── */
    @keyframes dsSkeleton {
      0%, 100% { opacity: 0.4; }
      50%       { opacity: 0.7; }
    }
    .ds-skeleton {
      background: var(--ds-surface2);
      border-radius: 0.5rem;
      animation: dsSkeleton 1.4s ease infinite;
    }

    /* ── Scrollbar ── */
    .ds-scroll::-webkit-scrollbar { width: 4px; }
    .ds-scroll::-webkit-scrollbar-track { background: transparent; }
    .ds-scroll::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.3); border-radius: 2px; }

    /* ── Focus ring ── */
    .ds-focus:focus-visible { outline: 2px solid #6366f1; outline-offset: 2px; border-radius: 8px; }

    /* ── Gradient button ── */
    .ds-btn-primary {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      box-shadow: 0 4px 14px rgba(79,70,229,0.35);
      transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
    }
    .ds-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(79,70,229,0.45); filter: brightness(1.08); }
    .ds-btn-primary:active { transform: translateY(0); }
  `}</style>
);

/* ─────────────────────────────────────────────────────────────
   AppLayout
───────────────────────────────────────────────────────────── */
export interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  counts?: { prospects?: number; proposals?: number };
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children, title, subtitle, actions, counts = {},
}) => {
  const navigate = useNavigate();
  const [dark, setDark] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  /* Persist theme preference */
  useEffect(() => {
    const saved = localStorage.getItem('pc-theme');
    if (saved === 'light') setDark(false);
  }, []);
  const toggleTheme = useCallback(() => {
    setDark(d => {
      localStorage.setItem('pc-theme', d ? 'light' : 'dark');
      return !d;
    });
  }, []);

  const sidebarWidth = collapsed ? 68 : 256;

  return (
    <ThemeContext.Provider value={{ dark, toggle: toggleTheme }}>
      <ThemeStyles dark={dark} />

      <div
        className="min-h-screen flex font-sans antialiased"
        style={{ backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}
      >
        {/* ── Sidebar ───────────────────────────────────── */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          counts={counts}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(c => !c)}
        />

        {/* ── Main content ──────────────────────────────── */}
        <div
          className="flex-1 flex flex-col min-w-0 transition-all duration-300"
          style={{ marginLeft: `${sidebarWidth}px` }}
        >
          {/* ── Top bar ─────────────────────────────────── */}
          <header
            className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b flex-shrink-0"
            style={{
              background: dark
                ? 'rgba(11,16,32,0.85)'
                : 'rgba(248,250,252,0.90)',
              backdropFilter: 'blur(12px)',
              borderColor: 'var(--ds-border)',
            }}
          >
            {/* Left: hamburger + title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                aria-label="Open navigation"
              >
                <Menu className="w-5 h-5" style={{ color: 'var(--ds-muted)' }} />
              </button>
              {title && (
                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-bold truncate tracking-tight" style={{ color: 'var(--ds-text)' }}>
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="text-xs hidden sm:block truncate" style={{ color: 'var(--ds-muted)' }}>{subtitle}</p>
                  )}
                </div>
              )}
            </div>

            {/* Right: search + actions + theme toggle */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Search hint */}
              <button
                className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs border transition-colors hover:bg-white/5 ds-focus"
                style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-muted)' }}
                aria-label="Search (⌘K)"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
                <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono"
                  style={{ background: 'var(--ds-surface2)', border: '1px solid var(--ds-border)' }}>
                  ⌘K
                </kbd>
              </button>

              {/* Notifications */}
              <button
                className="relative w-8 h-8 flex items-center justify-center rounded-xl hover:bg-white/10 transition-colors ds-focus"
                aria-label="Notifications"
                style={{ color: 'var(--ds-muted)' }}
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500 border-2"
                  style={{ borderColor: 'var(--ds-bg)' }} />
              </button>

              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-white/10 transition-colors ds-focus"
                aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                style={{ color: 'var(--ds-muted)' }}
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Injected page actions */}
              {actions && <div className="flex items-center gap-2">{actions}</div>}

              {/* Knowledge Base */}
              <button
                onClick={() => navigate('/knowledge')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors hover:bg-white/10 ds-focus"
                style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-muted)' }}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Knowledge Base</span>
              </button>

              {/* Generate Proposal */}
              <button
                onClick={() => navigate('/proposals/generate')}
                className="ds-btn-primary flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white ds-focus"
                aria-label="Generate Proposal"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Generate</span>
              </button>
            </div>
          </header>

          {/* ── Page body ─────────────────────────────────── */}
          <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto ds-scroll overflow-y-auto">
            {children}
          </main>

          {/* ── Mobile bottom tab bar ────────────────────── */}
          <nav
            className="lg:hidden flex items-center justify-around border-t py-2 flex-shrink-0"
            style={{ background: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            aria-label="Bottom navigation"
          >
            {[
              { to: '/',          icon: '⊞',  label: 'Home' },
              { to: '/prospects', icon: '👥', label: 'Prospects' },
              { to: '/proposals', icon: '📄', label: 'Proposals' },
              { to: '/knowledge', icon: '📚', label: 'Knowledge' },
            ].map(({ to, icon, label }) => (
              <button
                key={to}
                onClick={() => navigate(to)}
                className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-semibold transition-colors"
                style={{ color: 'var(--ds-muted)' }}
                aria-label={label}
              >
                <span className="text-base leading-none">{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </ThemeContext.Provider>
  );
};

export default AppLayout;
