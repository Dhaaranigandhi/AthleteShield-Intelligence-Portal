import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  FileCheck2, ShieldCheck, Search, Filter, AlertTriangle, Info, UserCheck, Eye, X
} from 'lucide-react';
import api from '../services/api';
import { AuditLog } from '../types';

export const AuditLogsPage: React.FC = () => {
  const [roleFilter, setRoleFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const { data: summary } = useQuery({
    queryKey: ['auditSummary'],
    queryFn: async () => {
      const res = await api.get('/audit/summary');
      return res.data;
    },
  });

  const { data: logs, isLoading } = useQuery<AuditLog[]>({
    queryKey: ['auditLogsList', roleFilter, actionFilter, severityFilter, searchTerm],
    queryFn: async () => {
      const res = await api.get<AuditLog[]>('/audit', {
        params: {
          role_filter: roleFilter !== 'all' ? roleFilter : undefined,
          action_filter: actionFilter !== 'all' ? actionFilter : undefined,
          severity_filter: severityFilter !== 'all' ? severityFilter : undefined,
          search: searchTerm || undefined,
        },
      });
      return res.data;
    },
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Hero */}
      <div className="relative rounded-2xl bg-card border border-brand-border p-6 md:p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-card-subtle">
        <div 
          className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 opacity-25 bg-cover bg-right bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url('/images/audit/audit-monitor.svg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card via-card/90 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-xs font-mono">
            <ShieldCheck className="w-4 h-4 text-brand-bright" />
            <span>IMMUTABLE SECURITY AUDIT TRAIL</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-content-primary tracking-wide">
            SECURITY AUDIT LOGS
          </h1>
          <p className="text-xs md:text-sm font-mono text-content-muted">
            Operational activity monitoring, authentication events, data modifications, and RBAC authorization telemetry.
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted uppercase block">Total Audit Events</span>
          <div className="text-2xl font-extrabold font-mono text-brand-mint">{summary?.total_events ?? 0}</div>
        </div>
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted uppercase block">Authentication Events</span>
          <div className="text-2xl font-extrabold font-mono text-brand-bright">{summary?.auth_events ?? 0}</div>
        </div>
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted uppercase block">Data Modifications</span>
          <div className="text-2xl font-extrabold font-mono text-status-warning">{summary?.data_changes ?? 0}</div>
        </div>
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted uppercase block">Security Telemetry</span>
          <div className="text-2xl font-extrabold font-mono text-status-info">{summary?.security_events ?? 0}</div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-xl bg-card border border-brand-border flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
          <input
            type="text"
            placeholder="Search username, action, or resource..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-background-secondary border border-brand-border/80 text-xs text-content-primary focus:border-brand-emerald outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          >
            <option value="all">All User Roles</option>
            <option value="administrator">Administrator</option>
            <option value="investigator">Investigator</option>
            <option value="intelligence_analyst">Intelligence Analyst</option>
          </select>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          >
            <option value="all">All Actions</option>
            <option value="LOGIN">LOGIN</option>
            <option value="RUN_ML_ANALYSIS">RUN ML ANALYSIS</option>
            <option value="CREATE_INVESTIGATION">CREATE INVESTIGATION</option>
            <option value="UPDATE_INVESTIGATION_STATUS">UPDATE STATUS</option>
            <option value="ADD_INVESTIGATION_NOTE">ADD NOTE</option>
            <option value="UPLOAD_EVIDENCE">UPLOAD EVIDENCE</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="p-6 rounded-xl bg-card border border-brand-border">
        {isLoading ? (
          <div className="py-12 text-center text-brand-mint font-mono text-xs animate-pulse">
            LOADING AUDIT LOG STREAM...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-brand-border/80 text-content-muted font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Resource</th>
                  <th className="py-3 px-4">Result</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {logs?.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-card-hover/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-content-muted">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="py-3.5 px-4 font-bold text-brand-bright">{log.username}</td>
                    <td className="py-3.5 px-4 font-mono uppercase text-[10px] text-content-secondary">{log.user_role}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-content-primary">{log.action}</td>
                    <td className="py-3.5 px-4 text-content-secondary truncate max-w-[150px]">{log.resource}</td>
                    <td className="py-3.5 px-4 font-mono text-[10px]">
                      <span className="px-2 py-0.5 rounded bg-brand-emerald/20 text-brand-mint font-bold border border-brand-emerald/40">
                        {log.result}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLog(log);
                        }}
                        className="px-2.5 py-1 rounded bg-background-secondary hover:bg-card border border-brand-border text-brand-mint text-[11px] font-mono"
                      >
                        INSPECT
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Audit Detail Drawer */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-background-deep/80 backdrop-blur-sm flex items-center justify-end">
          <div className="p-6 rounded-l-2xl bg-card border-l border-brand-border h-full max-w-md w-full space-y-4 shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between border-b border-brand-border/60 pb-3">
              <h3 className="text-base font-bold text-content-primary">Audit Event Inspection</h3>
              <button onClick={() => setSelectedLog(null)} className="text-content-muted hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="p-3 rounded bg-background-secondary border border-brand-border/60 space-y-1">
                <span className="text-content-muted block text-[10px]">EVENT ID:</span>
                <span className="font-bold text-brand-mint">{selectedLog.id}</span>
              </div>
              <div className="p-3 rounded bg-background-secondary border border-brand-border/60 space-y-1">
                <span className="text-content-muted block text-[10px]">TIMESTAMP:</span>
                <span className="text-content-primary">{new Date(selectedLog.timestamp).toLocaleString()}</span>
              </div>
              <div className="p-3 rounded bg-background-secondary border border-brand-border/60 space-y-1">
                <span className="text-content-muted block text-[10px]">ACTOR / USER:</span>
                <span className="text-brand-bright font-bold">{selectedLog.username} ({selectedLog.user_role})</span>
              </div>
              <div className="p-3 rounded bg-background-secondary border border-brand-border/60 space-y-1">
                <span className="text-content-muted block text-[10px]">ACTION EXECUTED:</span>
                <span className="text-content-primary font-bold">{selectedLog.action}</span>
              </div>
              <div className="p-3 rounded bg-background-secondary border border-brand-border/60 space-y-1">
                <span className="text-content-muted block text-[10px]">RESOURCE TARGET:</span>
                <span className="text-content-primary">{selectedLog.resource}</span>
              </div>
              <div className="p-3 rounded bg-background-secondary border border-brand-border/60 space-y-1">
                <span className="text-content-muted block text-[10px]">IP ADDRESS:</span>
                <span className="text-content-muted">{selectedLog.ip_address || '127.0.0.1'}</span>
              </div>
              <div className="p-3 rounded bg-background-secondary border border-brand-border/60 space-y-1">
                <span className="text-content-muted block text-[10px]">DETAILS / CONTEXT:</span>
                <span className="text-content-secondary leading-relaxed block">{selectedLog.details}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
