import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Printer, ArrowLeft, ShieldCheck, Info, FileText, Calendar } from 'lucide-react';
import { reportService } from '../services/reportService';

export const ReportViewerPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const reportId = parseInt(id || '0', 10);

  const { data: report, isLoading, error } = useQuery({
    queryKey: ['reportDetail', reportId],
    queryFn: () => reportService.getReportById(reportId),
    enabled: reportId > 0,
  });

  if (isLoading) {
    return (
      <div className="p-8 text-center text-brand-mint font-mono text-xs animate-pulse">
        LOADING INTELLIGENCE BRIEFING DOCUMENT...
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-8 text-center text-status-danger font-mono text-xs">
        Intelligence report not found.
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const parsedContent = report.content_json ? JSON.parse(report.content_json) : null;

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Top Header Action Controls */}
      <div className="flex items-center justify-between no-print border-b border-brand-border/60 pb-4">
        <button
          onClick={() => navigate('/reports')}
          className="px-3 py-1.5 rounded-lg bg-card hover:bg-card-hover border border-brand-border text-xs text-content-secondary hover:text-brand-mint flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Intelligence Reports</span>
        </button>

        <button
          onClick={handlePrint}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-brand-emerald to-brand-bright hover:from-brand-bright hover:to-brand-mint text-white text-xs font-semibold flex items-center gap-2 shadow-emerald-glow"
        >
          <Printer className="w-4 h-4" />
          <span>PRINT / EXPORT REPORT</span>
        </button>
      </div>

      {/* Report Document Box */}
      <div className="p-8 rounded-2xl bg-card border border-brand-border space-y-6 text-content-primary shadow-card-subtle print:bg-white print:text-black print:border-none print:shadow-none">
        {/* Header */}
        <div className="border-b-2 border-brand-emerald pb-4 flex justify-between items-start">
          <div>
            <h1 className="text-xl font-extrabold text-brand-mint tracking-wider print:text-black">
              ATHLETESHIELD INTELLIGENCE PORTAL
            </h1>
            <h2 className="text-sm font-mono text-content-muted uppercase font-semibold print:text-gray-600">
              {report.title}
            </h2>
          </div>
          <div className="text-right font-mono text-xs">
            <div className="px-2.5 py-0.5 rounded bg-status-warning/20 text-status-warning font-bold border border-status-warning/40 print:border-gray-400 print:text-black">
              {report.confidentiality}
            </div>
            <div className="text-[10px] text-content-muted mt-1">Code: {report.report_code}</div>
          </div>
        </div>

        {/* Report Metadata */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-background-secondary border border-brand-border print:bg-gray-100 print:border-gray-300 text-xs font-mono">
          <div>
            <span className="text-content-muted block text-[10px]">REPORT TYPE:</span>
            <span className="font-bold text-brand-mint print:text-black uppercase">{report.report_type.replace('_', ' ')}</span>
          </div>
          <div>
            <span className="text-content-muted block text-[10px]">STATUS:</span>
            <span className="font-bold text-content-primary print:text-black uppercase">{report.status}</span>
          </div>
          <div>
            <span className="text-content-muted block text-[10px]">AUTHOR:</span>
            <span className="font-bold text-content-primary print:text-black">{report.created_by_name}</span>
          </div>
          <div>
            <span className="text-content-muted block text-[10px]">DATE GENERATED:</span>
            <span className="font-bold text-content-primary print:text-black">{new Date(report.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="space-y-4 text-xs leading-relaxed text-content-secondary print:text-gray-800">
          <h3 className="font-mono font-bold text-brand-mint uppercase border-b border-brand-border/60 pb-1 print:text-black">
            Executive Summary & Analytical Context
          </h3>
          <p>{parsedContent?.summary || 'Analytical intelligence briefing document for authorized review.'}</p>
        </div>

        {/* Mandatory Ethical Notice */}
        <div className="p-4 rounded-xl bg-background-primary border border-brand-border text-xs text-content-muted flex items-start gap-3 print:bg-gray-100 print:border-gray-400 print:text-black">
          <Info className="w-5 h-5 text-brand-bright shrink-0 mt-0.5 print:text-black" />
          <div>
            <div className="font-mono font-bold text-status-warning print:text-black mb-0.5">
              ETHICAL COMPLIANCE DISCLAIMER
            </div>
            INVESTIGATION RISK INDICATOR — NOT A FINDING OF VIOLATION. Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation.
          </div>
        </div>
      </div>
    </div>
  );
};
