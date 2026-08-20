import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Share2, Users, Briefcase, Filter, Search, ChevronRight, ShieldCheck, Info } from 'lucide-react';
import api from '../services/api';
import { NetworkData, NetworkNode } from '../types';

export const NetworkAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const { data, isLoading } = useQuery<NetworkData>({
    queryKey: ['networkGraph'],
    queryFn: async () => {
      const res = await api.get<NetworkData>('/network');
      return res.data;
    },
  });

  const nodes = data?.nodes.filter((n) => {
    const matchesFilter = filterType === 'all' || n.type === filterType;
    const matchesSearch = n.label.toLowerCase().includes(searchTerm.toLowerCase()) || n.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  }) || [];

  const edges = data?.edges || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-border/60 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-[11px] font-mono mb-2">
            <Share2 className="w-3.5 h-3.5 text-brand-bright" />
            <span>MULTI-ENTITY RELATIONSHIP NETWORK</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-content-primary tracking-wide">
            RELATIONSHIP & NETWORK INTELLIGENCE
          </h1>
          <p className="text-xs font-mono text-content-muted">
            Mapping connections between athletes, coaches, teams, medical advisors, and investigation cases.
          </p>
        </div>
      </div>

      {/* Control Bar */}
      <div className="p-4 rounded-xl bg-card border border-brand-border flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
          <input
            type="text"
            placeholder="Search network node label or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-background-secondary border border-brand-border/80 text-xs text-content-primary focus:border-brand-emerald outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs font-mono text-content-muted">Filter Node Type:</label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          >
            <option value="all">All Network Entities</option>
            <option value="athlete">Athletes</option>
            <option value="coach">Coaches</option>
            <option value="team">Teams</option>
            <option value="medical_advisor">Medical Advisors</option>
            <option value="investigation">Investigations</option>
          </select>
        </div>
      </div>

      {/* Main Interactive Graph & Side Details Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Network Canvas (Center/Left 2 Cols) */}
        <div className="lg:col-span-2 p-6 rounded-xl bg-card border border-brand-border h-[520px] relative overflow-hidden flex flex-col justify-between">
          <div 
            className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url('/images/intelligence/network_bg.svg')` }}
          />

          {isLoading ? (
            <div className="flex items-center justify-center h-full text-brand-mint font-mono text-xs">
              LOADING NETWORK GRAPH...
            </div>
          ) : (
            <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-3 overflow-y-auto max-h-[460px] p-2">
              {nodes.map((node) => (
                <div
                  key={node.id}
                  onClick={() => setSelectedNode(node)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedNode?.id === node.id
                      ? 'bg-brand-emerald/30 border-brand-bright shadow-emerald-glow'
                      : 'bg-background-secondary/90 hover:bg-card-hover border-brand-border/70'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-content-muted mb-1">
                    <span className="uppercase text-brand-mint">{node.type.replace('_', ' ')}</span>
                    {node.risk_level && (
                      <span className={`px-1 rounded ${
                        node.risk_level === 'HIGH' ? 'bg-status-danger/20 text-status-danger' :
                        node.risk_level === 'MEDIUM' ? 'bg-status-warning/20 text-status-warning' : 'text-brand-bright'
                      }`}>
                        {node.risk_level}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold text-content-primary truncate">{node.label}</div>
                  <div className="text-[10px] font-mono text-content-muted truncate">{node.id}</div>
                </div>
              ))}
            </div>
          )}

          <div className="relative z-10 pt-2 border-t border-brand-border/60 flex items-center justify-between text-[11px] font-mono text-content-muted">
            <span>SHOWING {nodes.length} NETWORK NODES</span>
            <span className="text-brand-bright">● INTERACTIVE VISUALIZATION ACTIVE</span>
          </div>
        </div>

        {/* Selected Entity Details Sidebar */}
        <div className="p-6 rounded-xl bg-card border border-brand-border flex flex-col justify-between space-y-4">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="border-b border-brand-border/60 pb-3">
                <span className="text-[10px] font-mono text-brand-mint uppercase bg-brand-emerald/15 px-2 py-0.5 rounded border border-brand-emerald/30">
                  {selectedNode.type.replace('_', ' ')}
                </span>
                <h3 className="text-lg font-bold text-content-primary mt-2">{selectedNode.label}</h3>
                <p className="text-xs font-mono text-content-muted">ID: {selectedNode.id}</p>
              </div>

              {selectedNode.risk_level && (
                <div className="p-3 rounded-lg bg-background-secondary border border-brand-border/60 space-y-1">
                  <span className="text-[11px] font-mono text-content-muted">Risk Indicator Level:</span>
                  <div className={`text-sm font-mono font-bold ${
                    selectedNode.risk_level === 'HIGH' ? 'text-status-danger' : 'text-status-warning'
                  }`}>
                    {selectedNode.risk_level} PRIORITY REVIEW
                  </div>
                </div>
              )}

              <div className="space-y-2 text-xs text-content-secondary">
                <span className="font-mono text-[11px] text-content-muted block">Direct Relationships:</span>
                {edges
                  .filter((e) => e.source === selectedNode.id || e.target === selectedNode.id)
                  .slice(0, 5)
                  .map((e) => (
                    <div key={e.id} className="p-2 rounded bg-background-secondary text-[11px] flex items-center justify-between">
                      <span className="truncate">{e.source === selectedNode.id ? e.target : e.source}</span>
                      <span className="font-mono text-brand-mint">{e.label}</span>
                    </div>
                  ))}
              </div>

              {selectedNode.type === 'athlete' && (
                <button
                  onClick={() => navigate(`/athletes/${selectedNode.id}`)}
                  className="w-full py-2 rounded-lg bg-gradient-to-r from-brand-emerald to-brand-bright hover:from-brand-bright hover:to-brand-mint text-white text-xs font-semibold shadow-emerald-glow flex items-center justify-center gap-2 transition-all"
                >
                  <span>Open Athlete Dossier</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="py-20 text-center space-y-3">
              <Share2 className="w-10 h-10 text-content-muted mx-auto" />
              <h3 className="text-base font-bold text-content-primary">Select a Network Node</h3>
              <p className="text-xs text-content-muted max-w-xs mx-auto">
                Click any athlete, coach, or investigation node to inspect connected relationships.
              </p>
            </div>
          )}

          <div className="p-3 rounded-lg bg-background-secondary border border-brand-border/60 text-[11px] text-content-muted flex items-center gap-2">
            <Info className="w-4 h-4 text-brand-emerald shrink-0" />
            <span>Relationship indicators support investigative context and do not constitute a finding of violation.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
