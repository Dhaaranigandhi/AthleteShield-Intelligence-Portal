import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Printer, ArrowLeft, ShieldCheck, Info } from 'lucide-react';
import api from '../services/api';

export const InvestigationBriefReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const caseId = parseInt(id || '0', 10);

  const { data: report, isLoading, error } = useQuery({
    queryKey: ['investigationReport', caseId],
    queryFn: async () => {
      const res = await api.get(`/reports/investigation/${caseId}`);
      return res.data;
    },
    enabled: caseId > 0,
  });

  if (isLoading) {
    return (
      <div className="p-8 text-center text-brand-mint font-mono text-xs animate-pulse">
        GENERATING OFFICIAL INVESTIGATION BRIEF...
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-8 text-center text-status-danger font-mono text-xs">
        Report generation failed. Case record not found.
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Top Header Action Controls (Hidden during print) */}
      <div className="flex items-center justify-between no-print border-b border-brand-border/60 pb-4">
        <button
          onClick={() => navigate(`/investigations/${caseId}`)}
          className="px-3 py-1.5 rounded-lg bg-card hover:bg-card-hover border border-brand-border text-xs text-content-secondary hover:text-brand-mint flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Case Workspace</span>
        </button>

        <button
          onClick={handlePrint}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-brand-emerald to-brand-bright hover:from-brand-bright hover:to-brand-mint text-white text-xs font-semibold flex items-center gap-2 shadow-emerald-glow"
        >
          <Printer className="w-4 h-4" />
          <span>PRINT / EXPORT OFFICIAL BRIEF</span>
        </button>
      </div>

      {/* Printable Briefing Document Container */}
      <div className="p-8 rounded-2xl bg-card border border-brand-border space-y-6 text-content-primary shadow-card-subtle print:bg-white print:text-black print:border-none print:shadow-none">
        {/* Document Header */}
        <div className="border-b-2 border-brand-emerald pb-4 flex justify-between items-start">
          <div>
            <h1 className="text-xl font-extrabold text-brand-mint tracking-wider print:text-black">
              ATHLETESHIELD INTELLIGENCE PORTAL
            </h1>
            <h2 className="text-sm font-mono text-content-muted uppercase font-semibold print:text-gray-600">
              OFFICIAL INVESTIGATION CASE BRIEFING
            </h2>
          </div>
          <div className="text-right font-mono text-xs">
            <div className="px-2 py-0.5 rounded bg-status-warning/20 text-status-warning font-bold border border-status-warning/40 print:border-gray-400 print:text-black">
              {report.confidentiality}
            </div>
            <div className="text-[10px] text-content-muted mt-1">Generated: {report.generated_at}</div>
          </div>
        </div>

        {/* Case Metadata */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-background-secondary border border-brand-border print:bg-gray-100 print:border-gray-300 text-xs font-mono">
          <div>
            <span className="text-content-muted block text-[10px]">CASE ID:</span>
            <span className="font-bold text-brand-mint print:text-black">{report.case_info.case_number}</span>
          </div>
          <div>
            <span className="text-content-muted block text-[10px]">STATUS:</span>
            <span className="font-bold text-content-primary print:text-black uppercase">{report.case_info.status}</span>
          </div>
          <div>
            <span className="text-content-muted block text-[10px]">PRIORITY:</span>
            <span className="font-bold text-status-warning uppercase">{report.case_info.priority}</span>
          </div>
          <div>
            <span className="text-content-muted block text-[10px]">RISK INDICATOR SCORE:</span>
            <span className="font-bold text-brand-bright print:text-black">{report.case_info.risk_indicator_score.toFixed(1)} / 100</span>
          </div>
        </div>

        {/* Athlete Metadata */}
        <div className="space-y-2 text-xs">
          <h3 className="font-mono font-bold text-brand-mint uppercase border-b border-brand-border/60 pb-1 print:text-black">
            Subject Athlete Dossier Metadata
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 font-mono">
            <div><span className="text-content-muted">Code:</span> {report.athlete_info.athlete_code}</div>
            <div><span className="text-content-muted">Sport:</span> {report.athlete_info.sport}</div>
            <div><span className="text-content-muted">Country:</span> {report.athlete_info.country}</div>
            <div><span className="text-content-muted">Discipline:</span> {report.athlete_info.primary_discipline}</div>
          </div>
        </div>

        {/* Case Summary */}
        <div className="space-y-2 text-xs">
          <h3 className="font-mono font-bold text-brand-mint uppercase border-b border-brand-border/60 pb-1 print:text-black">
            Executive Investigation Summary
          </h3>
          <p className="text-content-secondary leading-relaxed print:text-gray-800">{report.case_info.summary}</p>
        </div>

        {/* Analytical Indicators */}
        <div className="space-y-3 text-xs">
          <h3 className="font-mono font-bold text-brand-mint uppercase border-b border-brand-border/60 pb-1 print:text-black">
            Flagged Analytical Signals
          </h3>
          <div className="space-y-2">
            {report.analytical_indicators.map((ind: any, idx: number) => (
              <div key={idx} className="p-3 rounded bg-background-secondary border border-brand-border/60 print:bg-gray-50 print:border-gray-300">
                <div className="font-bold text-content-primary print:text-black">{ind.title}</div>
                <div className="text-content-muted text-[11px] mt-0.5">{ind.description}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Mandatory Ethical Compliance Notice */}
        <div className="p-4 rounded-xl bg-background-primary border border-brand-border text-xs text-content-muted flex items-start gap-3 print:bg-gray-100 print:border-gray-400 print:text-black">
          <Info className="w-5 h-5 text-brand-bright shrink-0 mt-0.5 print:text-black" />
          <div>
            <div className="font-mono font-bold text-status-warning print:text-black mb-0.5">
              ETHICAL COMPLIANCE DISCLAIMER
            </div>
            {report.mandatory_disclaimer}
          </div>
        </div>
      </div>
    </div>
  );
};
