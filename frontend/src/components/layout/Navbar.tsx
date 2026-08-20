import React, { useState } from 'react';
import { Search, Bell, ShieldCheck, Clock, User, LogOut, ChevronDown, Menu } from 'lucide-react';
import { Role } from '../../types';

interface NavbarProps {
  userRole: Role;
  username: string;
  onLogout: () => void;
  onOpenCommandPalette?: () => void;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ userRole, username, onLogout, onOpenCommandPalette, onToggleSidebar }) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <header className="h-16 bg-background-primary/95 backdrop-blur-md border-b border-brand-border/80 sticky top-0 z-30 flex items-center justify-between px-4 md:px-6 shadow-sm">
      {/* Search Input & Mobile Menu Button */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-1.5 rounded-lg text-content-secondary hover:text-brand-mint hover:bg-card border border-brand-border/60 transition-colors shrink-0"
            title="Toggle Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <button
          onClick={onOpenCommandPalette}
          className="w-full relative flex items-center px-3 py-1.5 rounded-lg bg-card hover:bg-card-hover border border-brand-border text-xs text-content-muted transition-all cursor-pointer text-left"
        >
          <Search className="w-4 h-4 text-content-muted mr-2 shrink-0" />
          <span className="truncate">Search Command Palette...</span>
          <kbd className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-background-secondary border border-brand-border/60 text-brand-mint shrink-0">
            Ctrl + K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* System Health Badge */}
        <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-[11px] font-mono">
          <span className="w-2 h-2 rounded-full bg-brand-bright animate-pulse" />
          <span>SYSTEM OPERATIONAL</span>
        </div>

        {/* Live Clock */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-content-muted">
          <Clock className="w-3.5 h-3.5 text-brand-emerald" />
          <span>{currentTime} UTC</span>
        </div>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-card border border-transparent hover:border-brand-border transition-all"
          >
            <div className="w-7 h-7 rounded-full bg-brand-emerald/20 border border-brand-emerald/40 flex items-center justify-center text-brand-mint font-mono font-bold text-xs">
              {username[0]?.toUpperCase()}
            </div>
            <div className="text-left hidden md:block">
              <div className="text-xs font-bold text-content-primary capitalize">{username}</div>
              <div className="text-[10px] font-mono text-brand-mint uppercase">{userRole}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-content-muted" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl bg-card border border-brand-border p-1 shadow-2xl z-50 text-xs font-mono">
              <div className="p-2 border-b border-brand-border/60">
                <div className="font-bold text-content-primary">{username}</div>
                <div className="text-[10px] text-brand-mint uppercase">{userRole}</div>
              </div>
              <button
                onClick={onLogout}
                className="w-full text-left px-3 py-2 rounded text-status-danger hover:bg-status-danger/10 flex items-center gap-2 mt-1 font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout Session</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
