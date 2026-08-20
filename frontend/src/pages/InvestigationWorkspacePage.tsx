import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Briefcase, ArrowLeft, ShieldCheck, AlertTriangle, UserCheck, RefreshCw, FileText, Paperclip, Plus, CheckCircle2, Info, ChevronRight, Activity, Calendar, Share2
} from 'lucide-react';
import { investigationService } from '../services/investigationService';
import { anomalyService } from '../services/anomalyService';
import { useAuth } from '../context/AuthContext';

export const InvestigationWorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { hasRole, user } = useAuth();
  const caseId = parseInt(id || '0', 10);

  const [activeTab, setActiveTab] = useState<'overview' | 'signals' | 'timeline' | 'notes' | 'evidence' | 'activity'>('overview');
  const [newNoteText, setNewNoteText] = useState('');
  const [isConfidential, setIsConfidential] = useState(false);
  const [newFilename, setNewFilename] = useState('');
  const [newFileType, setNewFileType] = useState('document');
  const [newDescription, setNewDescription] = useState('');

  const canEditCase = hasRole(['administrator', 'investigator']);

  const { data: caseDetail, isLoading, error, refetch } = useQuery({
    queryKey: ['investigationDetail', caseId],
    queryFn: () => investigationService.getInvestigationById(caseId),
    enabled: caseId > 0,
  });

  const { data: explainability } = useQuery({
    queryKey: ['athleteExplainability', caseDetail?.athlete_id],
    queryFn: () => anomalyService.getExplainability(caseDetail!.athlete_id),
    enabled: !!caseDetail?.athlete_id,
  });

  // Note Mutation
  const noteMutation = useMutation({
    mutationFn: (data: { text: string; confidential: boolean }) =>
      investigationService.addNote(caseId, data.text, data.confidential),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investigationDetail', caseId] });
      setNewNoteText('');
    },
  });

  // Evidence Mutation
  const evidenceMutation = useMutation({
    mutationFn: (data: { filename: string; type: string; desc: string }) =>
      investigationService.addEvidence(caseId, data.filename, data.type, 240000, data.desc),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investigationDetail', caseId] });
      setNewFilename('');
      setNewDescription('');
    },
  });

  // Status Update Mutation
  const statusMutation = useMutation({
    mutationFn: (newStatus: string) => investigationService.updateStatus(caseId, newStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investigationDetail', caseId] });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-card rounded-lg w-1/3" />
        <div className="h-64 bg-card rounded-xl" />
      </div>
    );
  }

  if (error || !caseDetail) {
    return (
      <div className="p-8 rounded-xl bg-background-secondary border border-status-danger/40 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-status-danger mx-auto" />
        <h3 className="text-lg font-bold text-content-primary">Investigation Case Not Found</h3>
        <button
          onClick={() => navigate('/investigations')}
          className="px-4 py-2 rounded bg-brand-emerald text-white text-xs font-semibold"
        >
          Return to Command Center
        </button>
      </div>
    );
  }

  const factorBreakdown = explainability?.factor_breakdown || {
    biological_pattern: { score: (caseDetail.risk_indicator_score * 0.3).toFixed(1), max: 30 },
    performance_pattern: { score: (caseDetail.risk_indicator_score * 0.2).toFixed(1), max: 20 },
    testing_pattern: { score: (caseDetail.risk_indicator_score * 0.15).toFixed(1), max: 15 },
    historical_indicator: { score: (caseDetail.risk_indicator_score * 0.15).toFixed(1), max: 15 },
    network_indicator: { score: (caseDetail.risk_indicator_score * 0.2).toFixed(1), max: 20 },
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-border/60 pb-4">
        <button
          onClick={() => navigate('/investigations')}
          className="px-3 py-1.5 rounded-lg bg-card hover:bg-card-hover border border-brand-border text-xs text-content-secondary hover:text-brand-mint flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Command Center</span>
        </button>

        <div className="flex items-center gap-3">
          {/* Status Dropdown */}
          <select
            value={caseDetail.status}
            disabled={!canEditCase || statusMutation.isPending}
            onChange={(e) => statusMutation.mutate(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-brand-emerald/20 border border-brand-emerald/40 text-brand-mint font-mono text-xs uppercase outline-none font-bold cursor-pointer"
          >
            <option value="new">NEW REVIEW</option>
            <option value="under_review">TRIAGE & REVIEW</option>
            <option value="investigation">ACTIVE INVESTIGATION</option>
            <option value="additional_analysis">EVIDENCE REVIEW</option>
            <option value="closed">CLOSED</option>
          </select>

          <button
            onClick={() => navigate(`/reports/investigation/${caseDetail.id}`)}
            className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-brand-emerald to-brand-bright hover:from-brand-bright hover:to-brand-mint text-white text-xs font-semibold flex items-center gap-2 shadow-emerald-glow transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Generate Official Brief</span>
          </button>
        </div>
      </div>

      {/* Case Header Hero Banner */}
      <div className="relative rounded-2xl bg-card border border-brand-border p-6 md:p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-card-subtle">
        <div 
          className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 opacity-20 bg-cover bg-right bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url('/images/investigations/case-workspace.svg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card via-card/95 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="font-mono font-extrabold text-xl text-brand-bright">{caseDetail.case_number}</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
              caseDetail.priority === 'high' ? 'bg-status-danger/20 text-status-danger' : 'bg-status-warning/20 text-status-warning'
            }`}>
              {caseDetail.priority} PRIORITY
            </span>
          </div>
          <h2 className="text-xl font-bold text-content-primary">
            Athlete Review Dossier — {caseDetail.athlete_code} ({caseDetail.athlete_sport})
          </h2>
          <p className="text-xs text-content-muted leading-relaxed max-w-xl">{caseDetail.summary}</p>
        </div>

        <div className="relative z-10 p-4 rounded-xl bg-background-secondary border border-brand-border text-right shrink-0">
          <span className="text-[11px] font-mono text-content-muted block">INVESTIGATION RISK INDICATOR</span>
          <div className="text-3xl font-extrabold font-mono text-status-warning">
            {caseDetail.risk_indicator_score.toFixed(1)} <span className="text-xs text-content-muted">/ 100</span>
          </div>
          <span className="text-[10px] font-mono text-content-muted uppercase block mt-1">
            ASSIGNED: {caseDetail.assigned_investigator_name}
          </span>
        </div>
      </div>

      {/* Case Navigation Tabs */}
      <div className="flex border-b border-brand-border/60 text-xs font-mono gap-4 overflow-x-auto">
        {[
          { id: 'overview', label: 'CASE OVERVIEW' },
          { id: 'signals', label: 'ANALYTICAL SIGNALS' },
          { id: 'timeline', label: 'CASE TIMELINE' },
          { id: 'notes', label: `INVESTIGATOR NOTES (${caseDetail.notes.length})` },
          { id: 'evidence', label: `EVIDENCE REGISTER (${caseDetail.evidence.length})` },
          { id: 'activity', label: 'AUDIT LOG' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-3 px-1 border-b-2 font-semibold transition-all ${
              activeTab === tab.id
                ? 'border-brand-emerald text-brand-mint'
                : 'border-transparent text-content-muted hover:text-content-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-xl bg-card border border-brand-border space-y-4">
            <div className="flex items-center gap-2 text-status-warning font-mono text-xs font-semibold border-b border-brand-border/60 pb-3">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>WHY THIS CASE IS PRIORITIZED FOR REVIEW</span>
            </div>

            <div className="space-y-2 text-xs text-content-primary">
              {explainability?.explanations?.map((exp: string, idx: number) => (
                <div key={idx} className="p-3 rounded-lg bg-background-secondary border border-brand-border/60 flex items-start gap-2.5">
                  <span className="text-brand-bright font-bold">•</span>
                  <span>{exp}</span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-background-secondary border border-brand-border/80 space-y-3 pt-3">
              <span className="text-xs font-mono text-content-muted uppercase">Factor Contribution Breakdown:</span>
              {Object.entries(factorBreakdown).map(([key, val]: [string, any]) => (
                <div key={key} className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between text-[11px]">
                    <span className="capitalize text-content-secondary">{key.replace('_', ' ')}:</span>
                    <span className="text-brand-mint">{val.score ?? val} / {val.max ?? 20}</span>
                  </div>
                  <div className="w-full bg-background-primary h-2 rounded-full overflow-hidden">
                    <div className="bg-brand-emerald h-full" style={{ width: `${((val.score ?? val) / (val.max ?? 20)) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Athlete Identity Snapshot */}
          <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
            <h3 className="text-sm font-bold text-content-primary border-b border-brand-border/60 pb-2">Athlete Identity Snapshot</h3>
            <div className="space-y-2 text-xs font-mono text-content-muted">
              <div className="flex justify-between">
                <span>Athlete Code:</span>
                <span className="text-brand-mint font-bold">{caseDetail.athlete_code}</span>
              </div>
              <div className="flex justify-between">
                <span>Sport:</span>
                <span className="text-content-primary">{caseDetail.athlete_sport}</span>
              </div>
              <div className="flex justify-between">
                <span>Country:</span>
                <span className="text-content-primary">{caseDetail.athlete_country}</span>
              </div>
              <div className="flex justify-between">
                <span>Assigned Investigator:</span>
                <span className="text-content-primary">{caseDetail.assigned_investigator_name}</span>
              </div>
            </div>

            <button
              onClick={() => navigate(`/athletes/${caseDetail.athlete_id}`)}
              className="w-full py-2 rounded bg-background-secondary hover:bg-card-hover border border-brand-border text-xs text-brand-mint font-semibold flex items-center justify-center gap-1 transition-all"
            >
              <span>Explore Full Athlete Dossier</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="p-3 rounded-lg bg-background-primary border border-brand-border/60 text-[11px] text-content-muted flex items-center gap-2">
              <Info className="w-4 h-4 text-brand-bright shrink-0" />
              <span>Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation.</span>
            </div>
          </div>
        </div>
      )}

      {/* Notes Tab */}
      {activeTab === 'notes' && (
        <div className="space-y-6">
          {/* Add Note Form */}
          {canEditCase && (
            <div className="p-6 rounded-xl bg-card border border-brand-border space-y-3">
              <h3 className="text-xs font-mono font-bold text-content-primary uppercase">Add Investigator Case Note</h3>
              <textarea
                rows={3}
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Enter confidential investigative notes, analytical observations, or team directions..."
                className="w-full p-3 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary focus:border-brand-emerald outline-none"
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-content-muted font-mono">
                  <input
                    type="checkbox"
                    checked={isConfidential}
                    onChange={(e) => setIsConfidential(e.target.checked)}
                    className="rounded border-brand-border bg-card text-brand-emerald"
                  />
                  <span>Mark as Confidential Investigator Note</span>
                </label>

                <button
                  disabled={!newNoteText.trim() || noteMutation.isPending}
                  onClick={() => noteMutation.mutate({ text: newNoteText, confidential: isConfidential })}
                  className="px-4 py-2 rounded bg-brand-emerald text-white text-xs font-semibold shadow-emerald-glow disabled:opacity-50"
                >
                  Submit Note
                </button>
              </div>
            </div>
          )}

          {/* Notes List */}
          <div className="space-y-3">
            {caseDetail.notes.map((note) => (
              <div key={note.id} className="p-4 rounded-xl bg-card border border-brand-border space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-brand-mint">{note.author_name}</span>
                  <span className="text-[10px] text-content-muted">{new Date(note.created_at).toLocaleString()}</span>
                </div>
                <p className="text-xs text-content-primary leading-relaxed">{note.note_text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Evidence Tab */}
      {activeTab === 'evidence' && (
        <div className="space-y-6">
          {/* Evidence Upload Form */}
          {canEditCase && (
            <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
              <h3 className="text-xs font-mono font-bold text-content-primary uppercase">Register Evidence Metadata</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Filename (e.g. lab_dossier_matrix.pdf)"
                  value={newFilename}
                  onChange={(e) => setNewFilename(e.target.value)}
                  className="px-3 py-2 rounded bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
                />
                <select
                  value={newFileType}
                  onChange={(e) => setNewFileType(e.target.value)}
                  className="px-3 py-2 rounded bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
                >
                  <option value="document">Laboratory Document</option>
                  <option value="testing_record">Testing Record</option>
                  <option value="performance_record">Performance Analysis</option>
                </select>
                <input
                  type="text"
                  placeholder="Evidence Description..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="px-3 py-2 rounded bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
                />
              </div>
              <button
                disabled={!newFilename.trim() || evidenceMutation.isPending}
                onClick={() => evidenceMutation.mutate({ filename: newFilename, type: newFileType, desc: newDescription })}
                className="px-4 py-2 rounded bg-brand-emerald text-white text-xs font-semibold shadow-emerald-glow disabled:opacity-50"
              >
                Register Evidence File
              </button>
            </div>
          )}

          {/* Evidence Register Table */}
          <div className="p-6 rounded-xl bg-card border border-brand-border">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-brand-border/80 text-content-muted font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Filename</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Uploaded By</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {caseDetail.evidence.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-3 px-4 font-mono text-brand-mint font-bold">{ev.filename}</td>
                    <td className="py-3 px-4 capitalize font-mono text-content-secondary">{ev.file_type}</td>
                    <td className="py-3 px-4 text-content-primary">{ev.uploader_name}</td>
                    <td className="py-3 px-4 font-mono text-content-muted">{new Date(ev.uploaded_at).toLocaleDateString()}</td>
                    <td className="py-3 px-4 text-content-secondary truncate max-w-[200px]">{ev.description}</td>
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
