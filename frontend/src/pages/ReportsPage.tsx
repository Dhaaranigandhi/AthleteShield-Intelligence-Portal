import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  FileText, ShieldCheck, Search, Filter, Plus, ChevronRight, FileCheck2, AlertCircle, Eye, Printer
} from 'lucide-react';
import { reportService } from '../services/reportService';
import { Report } from '../types';

export const ReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [reportTypeFilter, setReportTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newReportType, setNewReportType] = useState('executive_summary');
  const [newConfidentiality, setNewConfidentiality] = useState('CONFIDENTIAL');

  const { data: reports, isLoading } = useQuery({
    queryKey: ['reportsList', reportTypeFilter, statusFilter],
    queryFn: () => reportService.getReports({
      report_type: reportTypeFilter !== 'all' ? reportTypeFilter : undefined,
      status_filter: statusFilter !== 'all' ? statusFilter : undefined,
    }),
  });

  const createMutation = useMutation({
    mutationFn: (data: { title: string; report_type: string; confidentiality: string }) =>
      reportService.createReport(data),
    onSuccess: (newReport) => {
      queryClient.invalidateQueries({ queryKey: ['reportsList'] });
      setIsModalOpen(false);
      setNewTitle('');
      navigate(`/reports/${newReport.id}`);
    },
  });

  const filteredReports = reports?.filter((r) =>
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.report_code.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Hero */}
      <div className="relative rounded-2xl bg-card border border-brand-border p-6 md:p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-card-subtle">
        <div 
          className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 opacity-25 bg-cover bg-right bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url('/images/reports/intelligence-report.svg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card via-card/90 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-xs font-mono">
            <ShieldCheck className="w-4 h-4 text-brand-bright" />
            <span>INTELLIGENCE REPORTING SUITE</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-content-primary tracking-wide">
            INTELLIGENCE BRIEFINGS & REPORTS
          </h1>
          <p className="text-xs md:text-sm font-mono text-content-muted">
            Analytical reporting workspace for authorized intelligence and investigation teams.
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-brand-emerald to-brand-bright hover:from-brand-bright hover:to-brand-mint text-white text-xs font-semibold flex items-center gap-2 shadow-emerald-glow transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>GENERATE NEW REPORT</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Reports', value: reports?.length ?? 0, color: 'text-brand-mint' },
          { label: 'Approved Briefs', value: reports?.filter((r) => r.status === 'APPROVED').length ?? 0, color: 'text-brand-bright' },
          { label: 'Generated Reports', value: reports?.filter((r) => r.status === 'GENERATED').length ?? 0, color: 'text-status-warning' },
          { label: 'Confidential Records', value: reports?.filter((r) => r.confidentiality === 'CONFIDENTIAL' || r.confidentiality === 'RESTRICTED').length ?? 0, color: 'text-status-info' },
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
            placeholder="Search report title or code (e.g. RPT-2026)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-background-secondary border border-brand-border/80 text-xs text-content-primary focus:border-brand-emerald outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={reportTypeFilter}
            onChange={(e) => setReportTypeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          >
            <option value="all">All Report Types</option>
            <option value="executive_summary">Executive Intelligence Summary</option>
            <option value="biological_trend">Biological Trend Analysis</option>
            <option value="investigation_brief">Investigation Case Brief</option>
            <option value="risk_summary">Risk Indicator Summary</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="GENERATED">Generated</option>
            <option value="APPROVED">Approved</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>
      </div>

      {/* Reports Table */}
      <div className="p-6 rounded-xl bg-card border border-brand-border">
        {isLoading ? (
          <div className="py-12 text-center text-brand-mint font-mono text-xs animate-pulse">
            LOADING INTELLIGENCE REPORTS...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-brand-border/80 text-content-muted font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Report Code</th>
                  <th className="py-3 px-4">Report Title</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Confidentiality</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created By</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {filteredReports.map((report) => (
                  <tr
                    key={report.id}
                    onClick={() => navigate(`/reports/${report.id}`)}
                    className="hover:bg-card-hover/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-bright">{report.report_code}</td>
                    <td className="py-3.5 px-4 font-bold text-content-primary">{report.title}</td>
                    <td className="py-3.5 px-4 font-mono capitalize text-content-secondary">{report.report_type.replace('_', ' ')}</td>
                    <td className="py-3.5 px-4 font-mono">
                      <span className="px-2 py-0.5 rounded bg-status-warning/20 text-status-warning text-[10px] font-bold">
                        {report.confidentiality}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono uppercase text-[10px]">
                      <span className="px-2 py-0.5 rounded bg-brand-emerald/20 text-brand-mint font-bold border border-brand-emerald/40">
                        {report.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-content-muted">{report.created_by_name || 'System User'}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/reports/${report.id}`);
                        }}
                        className="px-3 py-1 rounded bg-brand-emerald/20 hover:bg-brand-emerald text-brand-mint hover:text-white text-[11px] font-semibold transition-all inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>VIEW REPORT</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Generate New Report */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-background-deep/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="p-6 rounded-2xl bg-card border border-brand-border space-y-4 max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-content-primary border-b border-brand-border/60 pb-2">
              Generate Intelligence Report
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-mono text-content-muted block mb-1">Report Title:</label>
                <input
                  type="text"
                  placeholder="e.g. Monthly Intelligence Brief — March 2026"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-background-secondary border border-brand-border text-content-primary outline-none"
                />
              </div>

              <div>
                <label className="font-mono text-content-muted block mb-1">Report Type:</label>
                <select
                  value={newReportType}
                  onChange={(e) => setNewReportType(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-background-secondary border border-brand-border text-content-primary outline-none"
                >
                  <option value="executive_summary">Executive Intelligence Summary</option>
                  <option value="biological_trend">Biological Trend Analysis</option>
                  <option value="investigation_brief">Investigation Case Brief</option>
                  <option value="risk_summary">Risk Indicator Summary</option>
                </select>
              </div>

              <div>
                <label className="font-mono text-content-muted block mb-1">Confidentiality Classification:</label>
                <select
                  value={newConfidentiality}
                  onChange={(e) => setNewConfidentiality(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-background-secondary border border-brand-border text-content-primary outline-none"
                >
                  <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                  <option value="RESTRICTED">RESTRICTED</option>
                  <option value="INTERNAL">INTERNAL USE ONLY</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-brand-border/60">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-3 py-1.5 rounded bg-background-secondary text-content-muted hover:text-content-primary text-xs font-mono"
              >
                Cancel
              </button>
              <button
                disabled={!newTitle.trim() || createMutation.isPending}
                onClick={() => createMutation.mutate({ title: newTitle, report_type: newReportType, confidentiality: newConfidentiality })}
                className="px-4 py-1.5 rounded bg-brand-emerald hover:bg-brand-bright text-white text-xs font-semibold shadow-emerald-glow disabled:opacity-50"
              >
                Generate Brief
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
