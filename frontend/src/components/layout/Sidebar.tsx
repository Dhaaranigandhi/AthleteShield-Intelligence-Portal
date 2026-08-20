import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  Shield, 
  LayoutDashboard, 
  Users, 
  Activity, 
  Briefcase, 
  Share2, 
  FileText, 
  Database, 
  FileCheck2, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { Role } from '../../types';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  userRole?: Role;
  username?: string;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  userRole = 'intelligence_analyst',
  username = 'Analyst_Alpha',
  onLogout,
}) => {
  const location = useLocation();

  const navItems = [
    { label: 'Overview', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Athletes', icon: Users, path: '/athletes' },
    { label: 'Risk & Anomalies', icon: Activity, path: '/anomalies' },
    { label: 'Investigations', icon: Briefcase, path: '/investigations' },
    { label: 'Network Analysis', icon: Share2, path: '/network' },
    { label: 'Reports', icon: FileText, path: '/reports' },
    { label: 'Data Management', icon: Database, path: '/datasets' },
    { label: 'Audit Logs', icon: FileCheck2, path: '/audit', adminOnly: true },
    { label: 'Settings', icon: Settings, path: '/settings' },
  ];

  const filteredNavItems = navItems.filter(item => {
    if (item.adminOnly && userRole !== 'administrator') {
      return false;
    }
    return true;
  });

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {!collapsed && (
        <div
          className="fixed inset-0 bg-background-deep/80 backdrop-blur-sm z-30 md:hidden"
          onClick={onToggleCollapse}
        />
      )}

      <aside
        className={`fixed left-0 top-0 bottom-0 z-40 bg-background-primary border-r border-brand-border flex flex-col justify-between transition-all duration-300 ${
          collapsed
            ? '-translate-x-full md:translate-x-0 md:w-20'
            : 'translate-x-0 w-64'
        }`}
      >
      {/* Top Branding Section */}
      <div>
        <div className="h-16 px-4 flex items-center justify-between border-b border-brand-border/60">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-emerald to-brand-border flex items-center justify-center shadow-emerald-glow shrink-0">
              <Shield className="w-6 h-6 text-white" />
            </div>
            {!collapsed && (
              <div className="flex flex-col truncate">
                <span className="font-extrabold text-sm tracking-wider text-content-primary">
                  ATHLETE<span className="text-brand-emerald">SHIELD</span>
                </span>
                <span className="text-[10px] font-mono text-content-muted tracking-widest uppercase">
                  INTELLIGENCE PORTAL
                </span>
              </div>
            )}
          </div>
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-md hover:bg-card-hover text-content-secondary hover:text-brand-mint transition-colors"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1.5">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-card text-brand-mint shadow-emerald-glow border border-brand-emerald/40'
                      : 'text-content-secondary hover:bg-card-hover hover:text-content-primary'
                  }`
                }
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-brand-bright' : 'text-content-muted'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Profile & Role Info at Bottom */}
      <div className="p-3 border-t border-brand-border/60 bg-background-secondary/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-border/80 border border-brand-emerald/40 flex items-center justify-center text-brand-mint font-bold text-xs shrink-0">
            {username.substring(0, 2).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate flex-1 min-w-0">
              <span className="text-xs font-semibold text-content-primary truncate">{username}</span>
              <span className="text-[10px] font-mono text-brand-soft uppercase tracking-wider truncate">
                {userRole.replace('_', ' ')}
              </span>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-md hover:bg-status-danger/20 hover:text-status-danger text-content-muted transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  </>
);
};
