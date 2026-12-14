import React from 'react';
import { Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export interface NavbarProps {
  title?: string;
  onMenuClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ title = 'Dashboard', onMenuClick }) => {
  const { user } = useAuth();

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-8 bg-white border-b border-slate-200/80 shadow-xs backdrop-blur-md bg-white/95">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="p-2 -ml-2 text-slate-500 rounded-lg md:hidden hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-slate-800 leading-none">{user.name}</p>
              <p className="text-xs text-slate-500 mt-1 leading-none">{user.email}</p>
            </div>
            <div
              title={user.name}
              className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-tr from-primary-600 to-primary-500 text-white font-semibold text-xs shadow-xs ring-2 ring-primary-100"
            >
              {getInitials(user.name)}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
