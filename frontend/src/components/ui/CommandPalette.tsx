import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ShieldCheck, ArrowRight, User, Briefcase, FileText, Share2, Database, Settings } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else setSearchTerm('');
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const { data: searchResults } = useQuery({
    queryKey: ['globalSearch', searchTerm],
    queryFn: async () => {
      if (!searchTerm || searchTerm.length < 2) return { athletes: [], cases: [] };
      const [athRes, invRes] = await Promise.all([
        api.get('/athletes', { params: { search: searchTerm, limit: 5 } }),
        api.get('/investigations', { params: { search: searchTerm } })
      ]);
      return {
        athletes: athRes.data?.items || [],
        cases: (invRes.data || []).slice(0, 5)
      };
    },
    enabled: isOpen && searchTerm.length >= 2,
  });

  if (!isOpen) return null;

  const NAVIGATION_ITEMS = [
    { label: 'Executive Dashboard', path: '/dashboard', icon: ShieldCheck, category: 'Main' },
    { label: 'Athlete Intelligence Directory', path: '/athletes', icon: User, category: 'Intelligence' },
    { label: 'ML Risk & Anomalies Engine', path: '/anomalies', icon: Search, category: 'Intelligence' },
    { label: 'Relationship Network Analysis', path: '/network', icon: Share2, category: 'Intelligence' },
    { label: 'Investigation Command Center', path: '/investigations', icon: Briefcase, category: 'Investigations' },
    { label: 'Intelligence Reports Suite', path: '/reports', icon: FileText, category: 'Operations' },
    { label: 'Dataset Operations Ingest', path: '/datasets', icon: Database, category: 'Operations' },
    { label: 'Security Audit Logs', path: '/audit', icon: ShieldCheck, category: 'System' },
    { label: 'System Configuration', path: '/settings', icon: Settings, category: 'System' },
  ];

  const handleSelectPath = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-background-deep/80 backdrop-blur-md flex items-start justify-center pt-20 p-4">
      <div className="p-6 rounded-2xl bg-card border border-brand-border space-y-4 max-w-xl w-full shadow-2xl overflow-hidden">
        {/* Search Header */}
        <div className="relative flex items-center border-b border-brand-border/60 pb-3">
          <Search className="w-5 h-5 absolute left-1 text-brand-mint" />
          <input
            type="text"
            autoFocus
            placeholder="Type a command, athlete code (e.g. ATH-00015), or case ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-8 bg-transparent text-sm text-content-primary font-mono outline-none"
          />
          <button onClick={onClose} className="text-content-muted hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results Container */}
        <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
          {/* Quick Navigation Items */}
          {!searchTerm && (
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-content-muted uppercase block font-bold">Quick Navigation Shortcut Commands</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                {NAVIGATION_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleSelectPath(item.path)}
                      className="p-2.5 rounded-lg bg-background-secondary hover:bg-card-hover border border-brand-border/60 flex items-center justify-between text-left transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-brand-bright shrink-0" />
                        <span className="text-content-primary">{item.label}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-content-muted" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search Results */}
          {searchTerm && (
            <div className="space-y-3 font-mono text-xs">
              {searchResults?.athletes?.length ? (
                <div className="space-y-1">
                  <span className="text-[10px] text-content-muted uppercase font-bold block">Subject Athletes Found:</span>
                  {searchResults.athletes.map((ath: any) => (
                    <div
                      key={ath.id}
                      onClick={() => handleSelectPath(`/athletes/${ath.id}`)}
                      className="p-2.5 rounded bg-background-secondary hover:bg-card-hover border border-brand-border/60 flex justify-between items-center cursor-pointer"
                    >
                      <div>
                        <span className="font-bold text-brand-mint">{ath.athlete_code}</span> — {ath.sport} ({ath.country})
                      </div>
                      <span className="text-[10px] text-content-muted font-bold">DOSSIER →</span>
                    </div>
                  ))}
                </div>
              ) : null}

              {searchResults?.cases?.length ? (
                <div className="space-y-1">
                  <span className="text-[10px] text-content-muted uppercase font-bold block">Investigation Cases Found:</span>
                  {searchResults.cases.map((inv: any) => (
                    <div
                      key={inv.id}
                      onClick={() => handleSelectPath(`/investigations/${inv.id}`)}
                      className="p-2.5 rounded bg-background-secondary hover:bg-card-hover border border-brand-border/60 flex justify-between items-center cursor-pointer"
                    >
                      <div>
                        <span className="font-bold text-status-warning">{inv.case_number}</span> — {inv.athlete_code}
                      </div>
                      <span className="text-[10px] text-content-muted font-bold">WORKSPACE →</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>

        <div className="border-t border-brand-border/60 pt-2 flex justify-between text-[11px] font-mono text-content-muted">
          <span>Press ESC or Click Outside to Dismiss</span>
          <span className="text-brand-mint font-bold">Ctrl + K Active</span>
        </div>
      </div>
    </div>
  );
};
