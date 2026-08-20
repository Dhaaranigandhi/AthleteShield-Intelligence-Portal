import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Briefcase, AlertTriangle, ShieldCheck, Search, Filter, LayoutGrid, List, Plus, ChevronRight, FileText, Paperclip, UserCheck
} from 'lucide-react';
import { investigationService } from '../services/investigationService';
import { Investigation } from '../types';

const KANBAN_STAGES = [
  { id: 'new', label: 'NEW REVIEW', color: 'border-brand-emerald' },
  { id: 'under_review', label: 'TRIAGE & REVIEW', color: 'border-status-warning' },
  { id: 'investigation', label: 'ACTIVE INVESTIGATION', color: 'border-status-danger' },
  { id: 'additional_analysis', label: 'EVIDENCE REVIEW', color: 'border-status-info' },
  { id: 'closed', label: 'CLOSED CASES', color: 'border-content-muted' },
];

export const InvestigationsPage: React.FC = () => {
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const { data: summary } = useQuery({
    queryKey: ['investigationSummary'],
    queryFn: investigationService.getSummary,
  });

  const { data: cases, isLoading, error } = useQuery({
    queryKey: ['investigationsList', searchTerm, statusFilter, priorityFilter],
    queryFn: () => investigationService.getInvestigations({
      search: searchTerm || undefined,
      status_filter: statusFilter !== 'all' ? statusFilter : undefined,
      priority_filter: priorityFilter !== 'all' ? priorityFilter : undefined,
    }),
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Hero */}
      <div className="relative rounded-2xl bg-card border border-brand-border p-6 md:p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-card-subtle">
        <div 
          className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 opacity-25 bg-cover bg-right bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url('/images/investigations/investigation-hero.svg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card via-card/90 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-xs font-mono">
            <ShieldCheck className="w-4 h-4 text-brand-bright" />
            <span>INVESTIGATION OPERATIONS COMMAND</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-content-primary tracking-wide">
            INVESTIGATION COMMAND CENTER
          </h1>
          <p className="text-xs md:text-sm font-mono text-content-muted">
            Monitor active analytical review cases, investigative priorities, evidence activity, and case progression.
          </p>
        </div>

        {/* Action Controls */}
        <div className="relative z-10 flex items-center gap-3 shrink-0">
          <div className="flex bg-background-secondary p-1 rounded-lg border border-brand-border text-xs font-mono">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded flex items-center gap-1.5 transition-all ${
                viewMode === 'kanban' ? 'bg-brand-emerald text-white font-bold' : 'text-content-muted hover:text-content-primary'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>KANBAN</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded flex items-center gap-1.5 transition-all ${
                viewMode === 'table' ? 'bg-brand-emerald text-white font-bold' : 'text-content-muted hover:text-content-primary'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>TABLE</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 5 KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Active Investigations', value: summary?.active_investigations ?? 0, color: 'text-brand-mint' },
          { label: 'High Priority Reviews', value: summary?.high_priority_reviews ?? 0, color: 'text-status-danger' },
          { label: 'Assigned to Me', value: summary?.assigned_to_me ?? 0, color: 'text-brand-bright' },
          { label: 'Closed Cases', value: summary?.closed_cases ?? 0, color: 'text-content-muted' },
          { label: 'Evidence Register', value: summary?.evidence_files ?? 0, color: 'text-status-info' },
        ].map((kpi) => (
          <div key={kpi.label} className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
            <span className="text-[11px] font-mono text-content-muted uppercase block truncate">{kpi.label}</span>
            <div className={`text-2xl font-extrabold font-mono ${kpi.color}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-xl bg-card border border-brand-border flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
          <input
            type="text"
            placeholder="Search Case ID (e.g. INV-2026-0005) or athlete..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-background-secondary border border-brand-border/80 text-xs text-content-primary focus:border-brand-emerald outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          >
            <option value="all">All Case Statuses</option>
            <option value="new">New Review</option>
            <option value="under_review">Triage / Under Review</option>
            <option value="investigation">Active Investigation</option>
            <option value="additional_analysis">Evidence Review</option>
            <option value="closed">Closed Cases</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>
      </div>

      {/* Main Content (Kanban or Table) */}
      {isLoading ? (
        <div className="p-8 bg-card rounded-xl border border-brand-border text-center text-brand-mint font-mono text-xs animate-pulse">
          LOADING INVESTIGATION CASES...
        </div>
      ) : viewMode === 'kanban' ? (
        /* Kanban Board View */
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto">
          {KANBAN_STAGES.map((stage) => {
            const stageCases = cases?.filter((c) => c.status === stage.id) || [];
            return (
              <div key={stage.id} className="p-4 rounded-xl bg-card border border-brand-border flex flex-col min-h-[480px]">
                <div className={`border-b-2 ${stage.color} pb-2 mb-3 flex items-center justify-between font-mono text-xs font-bold text-content-primary`}>
                  <span>{stage.label}</span>
                  <span className="px-2 py-0.5 rounded bg-background-secondary text-brand-mint text-[11px]">
                    {stageCases.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto max-h-[550px] pr-1">
                  {stageCases.map((inv) => (
                    <motion.div
                      key={inv.id}
                      onClick={() => navigate(`/investigations/${inv.id}`)}
                      whileHover={{ scale: 1.02 }}
                      className="p-3.5 rounded-lg bg-background-secondary/90 hover:bg-card-hover border border-brand-border/70 cursor-pointer space-y-2.5 transition-all shadow-sm"
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="font-bold text-brand-mint">{inv.case_number}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                          inv.priority === 'high' ? 'bg-status-danger/20 text-status-danger' : 'bg-status-warning/20 text-status-warning'
                        }`}>
                          {inv.priority}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-content-primary">{inv.athlete_code}</div>
                        <div className="text-[11px] text-content-muted">{inv.athlete_sport} — {inv.athlete_country}</div>
                      </div>

                      <div className="p-2 rounded bg-background-primary border border-brand-border/40 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-content-muted">Risk Indicator:</span>
                        <span className="font-bold text-status-warning">{inv.risk_indicator_score.toFixed(1)} / 100</span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-content-muted pt-1 border-t border-brand-border/40">
                        <span className="truncate">{inv.assigned_investigator_name || 'Unassigned'}</span>
                        <span className="text-brand-bright font-semibold">VIEW WORKSPACE →</span>
                      </div>
                    </motion.div>
                  ))}
                  {stageCases.length === 0 && (
                    <div className="py-12 text-center text-[11px] font-mono text-content-muted border border-dashed border-brand-border/40 rounded-lg">
                      No cases in stage
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table List View */
        <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-brand-border/80 text-content-muted font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Case ID</th>
                  <th className="py-3 px-4">Athlete ID</th>
                  <th className="py-3 px-4">Sport</th>
                  <th className="py-3 px-4">Country</th>
                  <th className="py-3 px-4">Risk Indicator Score</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status Stage</th>
                  <th className="py-3 px-4">Assigned Investigator</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {cases?.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => navigate(`/investigations/${inv.id}`)}
                    className="hover:bg-card-hover/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-bright">{inv.case_number}</td>
                    <td className="py-3.5 px-4 font-mono text-content-primary">{inv.athlete_code}</td>
                    <td className="py-3.5 px-4 text-content-secondary">{inv.athlete_sport}</td>
                    <td className="py-3.5 px-4 font-mono text-content-muted">{inv.athlete_country}</td>
                    <td className="py-3.5 px-4 font-mono font-bold">
                      <span className="px-2 py-0.5 rounded bg-status-warning/20 text-status-warning border border-status-warning/40">
                        {inv.risk_indicator_score.toFixed(1)} / 100
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono capitalize text-status-warning">{inv.priority}</td>
                    <td className="py-3.5 px-4">
                      <span className="uppercase text-[10px] font-mono px-2 py-0.5 rounded bg-brand-emerald/15 text-brand-bright border border-brand-emerald/30">
                        {inv.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-content-muted">{inv.assigned_investigator_name || 'Unassigned'}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/investigations/${inv.id}`);
                        }}
                        className="px-3 py-1 rounded bg-brand-emerald/20 hover:bg-brand-emerald text-brand-mint hover:text-white text-[11px] font-semibold transition-all inline-flex items-center gap-1"
                      >
                        <span>WORKSPACE</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
