
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, FileText, BookOpen,
  Sparkles, LogOut, ChevronLeft, ChevronRight,
  Plus, Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/* ─────────────────────────────────────────────────────────────
   Sidebar design tokens — all colours live here.
   Change a variable, the whole sidebar updates.
───────────────────────────────────────────────────────────── */
const SidebarStyles: React.FC = () => (
  <style>{`
    :root {
      /* Background */
      --sb-bg-top:        #1E2540;
      --sb-bg-bottom:     #1A2038;
      --sb-border:        rgba(255,255,255,0.06);
      --sb-shadow:        0 4px 24px rgba(0,0,0,0.25), 0 1px 4px rgba(0,0,0,0.15);
      --sb-divider:       rgba(255,255,255,0.06);

      /* Typography */
      --sb-text-label:    #cbd5e1;   /* slate-300  — nav labels        */
      --sb-text-icon:     #94a3b8;   /* slate-400  — icons             */
      --sb-text-meta:     #64748b;   /* slate-500  — meta / section    */
      --sb-text-active:   #e0e7ff;   /* indigo-100 — active item text  */

      /* Active pill */
      --sb-active-bg:     rgba(129,140,248,0.13);  /* indigo-400/13%  */
      --sb-active-border: rgba(165,180,252,0.14);  /* indigo-300/14%  */
      --sb-active-bar:    linear-gradient(180deg, #a5b4fc, #c4b5fd);  /* soft indigo→violet */

      /* Hover */
      --sb-hover-bg:      rgba(255,255,255,0.05);

      /* Quick-Create button */
      --sb-qc-bg:         linear-gradient(135deg, rgba(99,102,241,0.85), rgba(124,58,237,0.85));
      --sb-qc-shadow:     0 2px 10px rgba(79,70,229,0.25);

      /* Count badges */
      --sb-badge-bg:      rgba(255,255,255,0.08);
      --sb-badge-text:    #cbd5e1;   /* slate-300 */

      /* Plan bar */
      --sb-bar-track:     rgba(255,255,255,0.10);
      --sb-bar-fill:      linear-gradient(90deg, #818cf8, #a78bfa);  /* indigo-400 → violet-400 */

      /* User card */
      --sb-user-bg:       rgba(255,255,255,0.05);
      --sb-user-border:   rgba(255,255,255,0.06);
    }
  `}</style>
);

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  counts?: { prospects?: number; proposals?: number };
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const NAV = [
  { to: '/',          label: 'Dashboard',     icon: LayoutDashboard, end: true },
  { to: '/prospects', label: 'Prospects',      icon: Users,           countKey: 'prospects' as const },
  { to: '/proposals', label: 'Proposals',      icon: FileText,        countKey: 'proposals' as const },
  { to: '/knowledge', label: 'Knowledge Base', icon: BookOpen },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen = false,
  onClose,
  counts = {},
  collapsed = false,
  onToggleCollapse,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <>
      <SidebarStyles />

      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 bottom-0 z-50 flex flex-col
          transition-all duration-300 ease-in-out
          lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          ${collapsed ? 'w-[68px]' : 'w-64'}
        `}
        style={{
          background: 'linear-gradient(180deg, var(--sb-bg-top) 0%, var(--sb-bg-bottom) 100%)',
          borderRight: '1px solid var(--sb-border)',
          boxShadow: 'var(--sb-shadow)',
        }}
        aria-label="Main navigation"
      >

        {/* ── Logo ─────────────────────────────────────────── */}
        <div
          className={`h-16 flex items-center justify-between flex-shrink-0 ${collapsed ? 'px-4' : 'px-5'}`}
          style={{ borderBottom: '1px solid var(--sb-divider)' }}
        >
          {!collapsed && (
            <NavLink to="/" className="flex items-center gap-2.5 no-underline min-w-0">
              {/* Logo icon keeps brand indigo — it's the brand mark, not a nav element */}
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}
              >
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                {/* Product name uses active-text colour so it reads clearly */}
                <div
                  className="text-sm font-bold truncate tracking-tight"
                  style={{ color: 'var(--sb-text-active)' }}
                >
                  ProposalCraft
                </div>
                <div className="text-[9px] font-bold tracking-widest uppercase" style={{ color: 'var(--sb-text-meta)' }}>
                  AI Platform
                </div>
              </div>
            </NavLink>
          )}

          {collapsed && (
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center mx-auto"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}
            >
              <Sparkles className="w-4 h-4 text-white" />
            </div>
          )}

          {/* Collapse toggle — desktop only */}
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className={`hidden lg:flex w-6 h-6 rounded-lg items-center justify-center transition-colors flex-shrink-0 hover:bg-white/10 ${collapsed ? 'mx-auto' : ''}`}
              style={{ color: 'var(--sb-text-meta)' }}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed
                ? <ChevronRight className="w-3.5 h-3.5" />
                : <ChevronLeft  className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* ── Quick Create ─────────────────────────────────── */}
        <div className={`flex-shrink-0 ${collapsed ? 'px-2 pt-3' : 'px-4 pt-4'}`}>
          <button
            onClick={() => { navigate('/proposals/generate'); onClose?.(); }}
            className={`
              w-full flex items-center gap-2.5 py-2 rounded-xl font-semibold text-white text-xs
              transition-all duration-200 hover:brightness-110 active:scale-[0.97]
              ${collapsed ? 'justify-center px-2' : 'px-3'}
            `}
            style={{
              background: 'var(--sb-qc-bg)',
              boxShadow: 'var(--sb-qc-shadow)',
            }}
            aria-label="Quick create proposal"
          >
            <Plus className="w-3.5 h-3.5 flex-shrink-0" />
            {!collapsed && <span>Quick Create</span>}
          </button>
        </div>

        {/* ── Navigation ───────────────────────────────────── */}
        <nav
          className={`flex-1 overflow-y-auto py-3 space-y-0.5 ${collapsed ? 'px-2' : 'px-3'}`}
          aria-label="Main navigation links"
        >
          {NAV.map(({ to, label, icon: Icon, end, countKey }) => {
            const count = countKey ? counts[countKey] : undefined;
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                aria-label={collapsed ? label : undefined}
                className={({ isActive }) => `
                  relative flex items-center gap-3 rounded-xl text-sm font-medium
                  transition-colors duration-150 cursor-pointer
                  ${collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'}
                `}
                style={({ isActive }) => ({
                  color: isActive ? 'var(--sb-text-active)' : 'var(--sb-text-label)',
                  background: 'transparent',
                })}
                /* Hover handled via onMouseEnter/Leave to avoid Tailwind/inline conflict */
                onMouseEnter={e => {
                  const el = e.currentTarget;
                  if (!el.getAttribute('aria-current')) {
                    el.style.background = 'var(--sb-hover-bg)';
                  }
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget;
                  if (!el.getAttribute('aria-current')) {
                    el.style.background = 'transparent';
                  }
                }}
              >
                {({ isActive }) => (
                  <>
                    {/* Active pill background */}
                    {isActive && (
                      <span
                        className="absolute inset-0 rounded-xl"
                        style={{
                          background: 'var(--sb-active-bg)',
                          border:     '1px solid var(--sb-active-border)',
                        }}
                        aria-hidden="true"
                      />
                    )}

                    {/* Active left accent bar — inset so it never touches the outer edge */}
                    {isActive && !collapsed && (
                      <span
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-[3px] rounded-full"
                        style={{
                          height:     '18px',
                          background: 'var(--sb-active-bar)',
                        }}
                        aria-hidden="true"
                      />
                    )}

                    {/* Icon — use active-text colour when active, icon colour otherwise */}
                    <Icon
                      className="flex-shrink-0 relative"
                      style={{
                        width:  '17px',
                        height: '17px',
                        color: isActive ? 'var(--sb-text-active)' : 'var(--sb-text-icon)',
                        /* nudge icon right of the indicator only in expanded mode */
                        marginLeft: isActive && !collapsed ? '8px' : undefined,
                      }}
                      aria-hidden="true"
                    />

                    {!collapsed && (
                      <>
                        <span className="flex-1 relative">{label}</span>

                        {count !== undefined && count > 0 && (
                          <span
                            className="relative text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center"
                            style={{
                              background: 'var(--sb-badge-bg)',
                              color:      'var(--sb-badge-text)',
                            }}
                          >
                            {count}
                          </span>
                        )}
                      </>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* ── User footer ──────────────────────────────────── */}
        <div
          className={`flex-shrink-0 ${collapsed ? 'p-2' : 'p-3'}`}
          style={{ borderTop: '1px solid var(--sb-divider)' }}
        >
          {/* Free plan bar — expanded only */}
          {!collapsed && (
            <div className="mb-3 px-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium flex items-center gap-1" style={{ color: 'var(--sb-text-meta)' }}>
                  <Zap className="w-3 h-3 text-amber-400" aria-hidden="true" />
                  Free plan
                </span>
                <span className="text-[10px]" style={{ color: 'var(--sb-text-meta)' }}>3 / 10 proposals</span>
              </div>
              <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--sb-bar-track)' }}>
                <div
                  className="h-full w-[30%] rounded-full"
                  style={{ background: 'var(--sb-bar-fill)' }}
                />
              </div>
            </div>
          )}

          {/* User card */}
          <div
            className={`flex items-center gap-2.5 rounded-xl p-2 ${collapsed ? 'justify-center' : ''}`}
            style={{
              background: 'var(--sb-user-bg)',
              border:     '1px solid var(--sb-user-border)',
            }}
          >
            {/* Avatar — keeps brand gradient; it's an identity element */}
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
            >
              {initials}
            </div>

            {!collapsed && (
              <>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate" style={{ color: 'var(--sb-text-active)' }}>
                    {user?.name || 'User'}
                  </p>
                  <p className="text-[10px] truncate" style={{ color: 'var(--sb-text-meta)' }}>
                    {user?.email}
                  </p>
                </div>

                <button
                  onClick={logout}
                  title="Logout"
                  aria-label="Logout"
                  className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer hover:bg-red-500/10"
                  style={{ color: 'var(--sb-text-meta)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#f87171'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--sb-text-meta)'; }}
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>

      </aside>
    </>
  );
};

export default Sidebar;
