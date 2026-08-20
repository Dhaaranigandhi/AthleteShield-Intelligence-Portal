import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Cpu, Play, CheckCircle2, AlertTriangle, ShieldCheck, RefreshCw, ChevronRight, Search, Info
} from 'lucide-react';
import { anomalyService } from '../services/anomalyService';
import { useAuth } from '../context/AuthContext';

const WORKFLOW_STEPS = [
  "DATA INGESTION",
  "FEATURE ENGINEERING",
  "ISOLATION FOREST",
  "LOF COMPARISON",
  "RISK INDICATOR CALCULATION",
  "EXPLAINABILITY GENERATION",
  "COMPLETE"
];

export const RiskAnomaliesPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { hasRole, user } = useAuth();

  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');

  const canRunML = hasRole(['administrator', 'intelligence_analyst']);

  const { data: anomalies, isLoading, error, refetch } = useQuery({
    queryKey: ['anomaliesList'],
    queryFn: anomalyService.getAnomalies,
  });

  const runMutation = useMutation({
    mutationFn: anomalyService.runAnalysis,
    onMutate: () => {
      setActiveStep(0);
      const interval = setInterval(() => {
        setActiveStep((prev) => {
          if (prev === null || prev >= WORKFLOW_STEPS.length - 1) {
            clearInterval(interval);
            return WORKFLOW_STEPS.length - 1;
          }
          return prev + 1;
        });
      }, 400);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anomaliesList'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      setTimeout(() => setActiveStep(null), 2500);
    },
    onError: () => {
      setActiveStep(null);
    }
  });

  const handleRunAnalysis = () => {
    if (!canRunML) return;
    runMutation.mutate();
  };

  const filteredAnomalies = anomalies?.filter((item) => {
    const matchesSearch = item.athlete_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.sport.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.country.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = riskFilter === 'all' || item.risk_level === riskFilter;
    return matchesSearch && matchesRisk;
  }) || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-border/60 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-[11px] font-mono mb-2">
            <Activity className="w-3.5 h-3.5 text-brand-bright animate-pulse" />
            <span>ANOMALY & INTELLIGENCE EXECUTION ENGINE</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-content-primary tracking-wide">
            RISK & ANOMALY ANALYTICS
          </h1>
          <p className="text-xs font-mono text-content-muted">
            Machine-assisted identification of analytical patterns requiring authorized investigative review.
          </p>
        </div>

        {/* Primary Run ML Button */}
        <div className="flex items-center gap-3">
          {!canRunML && (
            <div className="text-[11px] font-mono text-status-warning bg-status-warning/10 border border-status-warning/30 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>Investigator role: ML execution restricted to Administrators & Analysts</span>
            </div>
          )}
          <button
            onClick={handleRunAnalysis}
            disabled={!canRunML || runMutation.isPending}
            className={`px-5 py-2.5 rounded-lg font-semibold text-xs flex items-center gap-2 shadow-emerald-glow transition-all ${
              canRunML && !runMutation.isPending
                ? 'bg-gradient-to-r from-brand-emerald to-brand-bright hover:from-brand-bright hover:to-brand-mint text-white cursor-pointer'
                : 'bg-card border border-brand-border text-content-muted cursor-not-allowed opacity-60'
            }`}
          >
            <Play className={`w-4 h-4 ${runMutation.isPending ? 'animate-spin' : ''}`} />
            <span>{runMutation.isPending ? 'EXECUTING ML ENGINE...' : 'RUN ANOMALY ANALYSIS'}</span>
          </button>
        </div>
      </div>

      {/* Execution Progress Animation */}
      <AnimatePresence>
        {activeStep !== null && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-6 rounded-xl bg-background-secondary border border-brand-emerald/50 space-y-4 shadow-emerald-glow"
          >
            <div className="flex items-center justify-between font-mono text-xs text-brand-mint border-b border-brand-border/60 pb-3">
              <span className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-brand-bright animate-spin" />
                ML PIPELINE PROCESSING IN PROGRESS...
              </span>
              <span>STEP {activeStep + 1} OF {WORKFLOW_STEPS.length}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-7 gap-2 text-[10px] font-mono">
              {WORKFLOW_STEPS.map((step, idx) => (
                <div
                  key={step}
                  className={`p-2 rounded border text-center transition-all ${
                    idx <= (activeStep ?? 0)
                      ? 'bg-brand-emerald/20 border-brand-bright text-brand-mint font-bold'
                      : 'bg-card border-brand-border text-content-muted'
                  }`}
                >
                  <div className="mb-1">{idx < (activeStep ?? 0) ? '✓' : idx === activeStep ? '●' : '○'}</div>
                  <div className="truncate">{step}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analytics Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted">ALGORITHM PIPELINE</span>
          <div className="text-base font-bold text-brand-mint">Isolation Forest + LOF</div>
          <span className="text-[10px] text-content-secondary">Multi-dimensional feature scoring</span>
        </div>
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted">OUTLIERS FLAGGED</span>
          <div className="text-2xl font-bold text-status-warning font-mono">
            {anomalies ? anomalies.length : 0} Athletes
          </div>
          <span className="text-[10px] text-content-secondary">Elevated priority review signals</span>
        </div>
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted">WEIGHT CONFIGURATION</span>
          <div className="text-xs font-mono text-content-primary">Bio 30% | Perf 20% | Test 15% | Hist 15% | Net 20%</div>
          <span className="text-[10px] text-brand-soft">100% Normalized composite</span>
        </div>
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted">ETHICAL STATUS</span>
          <div className="text-xs font-mono text-brand-bright flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" />
            <span>NON-FINDING OF VIOLATION</span>
          </div>
          <span className="text-[10px] text-content-muted">Decision-support decision framework</span>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="p-4 rounded-xl bg-card border border-brand-border flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
          <input
            type="text"
            placeholder="Search athlete code, sport, country..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-background-secondary border border-brand-border/80 text-xs text-content-primary focus:border-brand-emerald outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs font-mono text-content-muted">Filter Risk Level:</label>
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          >
            <option value="all">All Risk Indicators</option>
            <option value="HIGH">High Priority Only</option>
            <option value="MEDIUM">Medium Priority Only</option>
          </select>
        </div>
      </div>

      {/* Results Table */}
      <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
        {isLoading ? (
          <div className="space-y-3 animate-pulse py-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-12 bg-background-secondary rounded-lg" />
            ))}
          </div>
        ) : filteredAnomalies.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <Activity className="w-10 h-10 text-content-muted mx-auto" />
            <h3 className="text-base font-bold text-content-primary">No Analytical Outliers Identified</h3>
            <p className="text-xs text-content-muted max-w-sm mx-auto">
              No athlete indicators match the selected filter criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-brand-border/80 text-content-muted font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Athlete ID</th>
                  <th className="py-3 px-4">Sport</th>
                  <th className="py-3 px-4">Country</th>
                  <th className="py-3 px-4">Investigation Risk Indicator</th>
                  <th className="py-3 px-4">Isolation Forest Signal</th>
                  <th className="py-3 px-4">LOF Signal</th>
                  <th className="py-3 px-4">Primary Explainability Factor</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {filteredAnomalies.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => navigate(`/athletes/${item.athlete_id}`)}
                    className="hover:bg-card-hover/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-bright">
                      {item.athlete_code}
                    </td>
                    <td className="py-3.5 px-4 text-content-primary font-medium">{item.sport}</td>
                    <td className="py-3.5 px-4 font-mono text-content-muted">{item.country}</td>
                    <td className="py-3.5 px-4 font-mono font-bold">
                      <span className={`px-2.5 py-1 rounded text-xs ${
                        item.risk_level === 'HIGH' ? 'bg-status-danger/20 text-status-danger border border-status-danger/40' : 'bg-status-warning/20 text-status-warning border border-status-warning/40'
                      }`}>
                        {item.risk_score.toFixed(1)} / 100
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-content-secondary">
                      {item.isolation_forest_signal.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-content-secondary">
                      {item.lof_signal.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-4 text-content-secondary text-[11px] truncate max-w-[280px]">
                      {item.primary_explanation}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/athletes/${item.athlete_id}`);
                        }}
                        className="px-3 py-1 rounded bg-brand-emerald/20 hover:bg-brand-emerald text-brand-mint hover:text-white text-[11px] font-semibold transition-all inline-flex items-center gap-1"
                      >
                        <span>DOSSIER</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
