import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { Navbar } from '../components/layout/Navbar';
import { EthicalDisclaimerBanner } from '../components/layout/EthicalDisclaimerBanner';
import { CommandPalette } from '../components/ui/CommandPalette';
import { Role } from '../types';

interface AppLayoutProps {
  userRole: Role;
  username: string;
  onLogout: () => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ userRole, username, onLogout }) => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background-deep text-content-primary flex flex-col font-sans selection:bg-brand-emerald selection:text-white">
      {/* Main Shell */}
      <div className="flex flex-1 relative min-h-screen">
        <Sidebar
          userRole={userRole}
          username={username}
          onLogout={onLogout}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          sidebarCollapsed ? 'md:ml-20' : 'md:ml-64'
        }`}>
          {/* Top Compliance Banner */}
          <EthicalDisclaimerBanner />

          <Navbar
            userRole={userRole}
            username={username}
            onLogout={onLogout}
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
            onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          />

          <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto space-y-6">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Global Command Palette (Ctrl + K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />
    </div>
  );
};
