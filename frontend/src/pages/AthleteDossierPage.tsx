import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area
} from 'recharts';
import {
  Users, Activity, ShieldCheck, AlertTriangle, ArrowLeft, Calendar, FileText, Share2, Info, ChevronRight, Briefcase
} from 'lucide-react';
import { athleteService } from '../services/athleteService';
import { anomalyService } from '../services/anomalyService';

const SPORT_IMAGE_MAP: Record<string, string> = {
  Athletics: '/images/athletes/athlete-running.svg',
  Swimming: '/images/athletes/athlete-swimming.svg',
  Cycling: '/images/athletes/athlete-cycling.svg',
  Weightlifting: '/images/athletes/athlete-weightlifting.svg',
  Boxing: '/images/athletes/athlete-boxing.svg',
  Football: '/images/athletes/athlete-football.svg',
  Tennis: '/images/athletes/athlete-tennis.svg',
  Rowing: '/images/athletes/athlete-rowing.svg',
};

export const AthleteDossierPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const athleteId = parseInt(id || '0', 10);
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'biological' | 'testing' | 'timeline'>('overview');

  const { data: athlete, isLoading, error } = useQuery({
    queryKey: ['athleteDetail', athleteId],
    queryFn: () => athleteService.getAthleteById(athleteId),
    enabled: athleteId > 0,
  });

  const { data: explainability } = useQuery({
    queryKey: ['athleteExplainability', athleteId],
    queryFn: () => anomalyService.getExplainability(athleteId),
    enabled: athleteId > 0,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-card rounded-lg w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-64 bg-card rounded-xl" />
          <div className="md:col-span-2 h-64 bg-card rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !athlete) {
    return (
      <div className="p-8 rounded-xl bg-background-secondary border border-status-danger/40 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-status-danger mx-auto" />
        <h3 className="text-lg font-bold text-content-primary">Athlete Dossier Not Found</h3>
        <button
          onClick={() => navigate('/athletes')}
          className="px-4 py-2 rounded bg-brand-emerald text-white text-xs font-semibold"
        >
          Return to Athlete Directory
        </button>
      </div>
    );
  }

  const sportVisual = SPORT_IMAGE_MAP[athlete.sport] || '/images/athletes/athlete-running.svg';

  // Chart data formatting
  const performanceData = (athlete.performance_records || []).map((p) => ({
    date: new Date(p.event_date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    performance: p.performance_value,
    variance: p.baseline_variance_pct
  })).reverse();

  const biologicalData = (athlete.tests || []).map((t) => ({
    date: new Date(t.test_date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    variance_score: t.biological_variance_score,
    interval_days: t.interval_days
  })).reverse();

  const factorBreakdown = explainability?.factor_breakdown || {
    biological_pattern: { score: (athlete.risk_score * 0.3).toFixed(1), max: 30 },
    performance_pattern: { score: (athlete.risk_score * 0.2).toFixed(1), max: 20 },
    testing_pattern: { score: (athlete.risk_score * 0.15).toFixed(1), max: 15 },
    historical_indicator: { score: (athlete.risk_score * 0.15).toFixed(1), max: 15 },
    network_indicator: { score: (athlete.risk_score * 0.2).toFixed(1), max: 20 },
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between border-b border-brand-border/60 pb-4">
        <button
          onClick={() => navigate('/athletes')}
          className="px-3 py-1.5 rounded-lg bg-card hover:bg-card-hover border border-brand-border text-xs text-content-secondary hover:text-brand-mint flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Athlete Directory</span>
        </button>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-xs font-mono">
          <ShieldCheck className="w-4 h-4 text-brand-bright" />
          <span>INTELLIGENCE DOSSIER VERIFIED</span>
        </div>
      </div>

      {/* Main Dossier Visual Banner Header */}
      <div className="relative rounded-2xl bg-card border border-brand-border p-6 md:p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-card-subtle">
        <div 
          className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 opacity-25 bg-cover bg-right bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url('${sportVisual}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card via-card/95 to-transparent pointer-events-none" />

        <div className="relative z-10 flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-background-secondary border-2 border-brand-emerald/60 flex items-center justify-center text-brand-bright font-mono font-extrabold text-2xl shadow-emerald-glow shrink-0">
            {athlete.athlete_code.substring(4)}
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-brand-emerald/20 text-brand-mint text-[11px] font-mono">
              {athlete.sport} — {athlete.country}
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-content-primary tracking-wider">{athlete.athlete_code}</h1>
            <p className="text-xs text-content-muted">{athlete.primary_discipline} | Team: {athlete.team ? athlete.team.name : 'Independent'}</p>
          </div>
        </div>

        {/* Risk Score Indicator Box */}
        <div className="relative z-10 p-4 rounded-xl bg-background-secondary/90 border border-brand-border space-y-2 text-right shrink-0">
          <span className="text-[11px] font-mono text-content-muted block">INVESTIGATION RISK INDICATOR</span>
          <div className={`text-3xl font-extrabold font-mono ${
            athlete.risk_level === 'HIGH' ? 'text-status-danger' :
            athlete.risk_level === 'MEDIUM' ? 'text-status-warning' : 'text-brand-bright'
          }`}>
            {athlete.risk_score.toFixed(1)} <span className="text-xs text-content-muted">/ 100</span>
          </div>
          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase inline-block ${
            athlete.risk_level === 'HIGH' ? 'bg-status-danger/20 text-status-danger' :
            athlete.risk_level === 'MEDIUM' ? 'bg-status-warning/20 text-status-warning' : 'bg-brand-emerald/20 text-brand-mint'
          }`}>
            {athlete.risk_level} PRIORITY REVIEW
          </span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-brand-border/60 text-xs font-mono gap-4 overflow-x-auto">
        {[
          { id: 'overview', label: 'EXECUTIVE OVERVIEW' },
          { id: 'performance', label: 'PERFORMANCE ANALYTICS' },
          { id: 'biological', label: 'BIOLOGICAL TRENDS' },
          { id: 'testing', label: 'TESTING INTERVALS' },
          { id: 'timeline', label: 'INTELLIGENCE TIMELINE' },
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

      {/* Overview Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Explainability Panel */}
            <div className="lg:col-span-2 p-6 rounded-xl bg-card border border-brand-border space-y-4">
              <div className="flex items-center gap-2 text-status-warning font-mono text-xs font-semibold border-b border-brand-border/60 pb-3">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>WHY THIS ATHLETE IS PRIORITIZED FOR REVIEW</span>
              </div>

              <div className="space-y-2 text-xs text-content-primary">
                {explainability?.explanations?.map((explanation: string, idx: number) => (
                  <div key={idx} className="p-3 rounded-lg bg-background-secondary border border-brand-border/60 flex items-start gap-2.5">
                    <span className="text-brand-bright font-bold">•</span>
                    <span>{explanation}</span>
                  </div>
                )) || (
                  <div className="p-3 rounded-lg bg-background-secondary border border-brand-border/60">
                    Multiple analytical indicators contributed to the elevated investigation priority score.
                  </div>
                )}
              </div>

              {/* Mandatory Ethical Notice */}
              <div className="p-3 rounded-lg bg-background-primary border border-brand-border/80 text-[11px] text-content-muted flex items-center gap-2">
                <Info className="w-4 h-4 text-brand-bright shrink-0" />
                <span>Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation.</span>
              </div>
            </div>

            {/* Score Weight Breakdown */}
            <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
              <div className="border-b border-brand-border/60 pb-3 font-mono text-xs font-bold text-content-primary">
                FACTOR WEIGHT BREAKDOWN
              </div>
              <div className="space-y-3 text-xs font-mono">
                {Object.entries(factorBreakdown).map(([key, val]: [string, any]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="capitalize text-content-secondary">{key.replace('_', ' ')}:</span>
                      <span className="text-brand-mint">{val.score ?? val} / {val.max ?? 20}</span>
                    </div>
                    <div className="w-full bg-background-primary h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-brand-emerald h-full"
                        style={{ width: `${((val.score ?? val) / (val.max ?? 20)) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Performance & Bio Snapshot Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
              <h3 className="text-sm font-bold text-content-primary flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-emerald" />
                Performance Variance Snapshot
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData}>
                    <XAxis dataKey="date" stroke="#A7C4B0" fontSize={10} />
                    <YAxis stroke="#A7C4B0" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0D2416', borderColor: '#1E4D2D', borderRadius: '8px', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="variance" name="Variance %" stroke="#16A34A" fill="#16A34A" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
              <h3 className="text-sm font-bold text-content-primary flex items-center gap-2">
                <Activity className="w-4 h-4 text-status-warning" />
                Biological Variance Snapshot
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={biologicalData}>
                    <XAxis dataKey="date" stroke="#A7C4B0" fontSize={10} />
                    <YAxis stroke="#A7C4B0" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0D2416', borderColor: '#1E4D2D', borderRadius: '8px', fontSize: '12px' }} />
                    <Line type="monotone" dataKey="variance_score" name="Bio Variance" stroke="#F59E0B" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Performance Analytics Tab */}
      {activeTab === 'performance' && (
        <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
          <h3 className="text-base font-bold text-content-primary">Detailed Performance Records Timeline</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData}>
                <XAxis dataKey="date" stroke="#A7C4B0" fontSize={11} />
                <YAxis stroke="#A7C4B0" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0D2416', borderColor: '#1E4D2D', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="performance" name="Performance Result" stroke="#22C55E" fill="#22C55E" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Biological Trends Tab */}
      {activeTab === 'biological' && (
        <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
          <h3 className="text-base font-bold text-content-primary">Biological Marker Variance Timeline</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={biologicalData}>
                <XAxis dataKey="date" stroke="#A7C4B0" fontSize={11} />
                <YAxis stroke="#A7C4B0" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0D2416', borderColor: '#1E4D2D', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="variance_score" name="Biological Variance Score" stroke="#F59E0B" strokeWidth={2} dot={{ fill: '#F59E0B' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Testing Intervals Tab */}
      {activeTab === 'testing' && (
        <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
          <h3 className="text-base font-bold text-content-primary">Testing Interval Days Between Samples</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={biologicalData}>
                <XAxis dataKey="date" stroke="#A7C4B0" fontSize={11} />
                <YAxis stroke="#A7C4B0" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0D2416', borderColor: '#1E4D2D', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="interval_days" name="Interval (Days)" fill="#16A34A" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Timeline Tab */}
      {activeTab === 'timeline' && (
        <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
          <h3 className="text-base font-bold text-content-primary">Historical Dossier Event Log</h3>
          <div className="space-y-3">
            {athlete.intelligence_indicators.map((ind) => (
              <div key={ind.id} className="p-3.5 rounded-lg bg-background-secondary border border-brand-border/60 flex items-start gap-4">
                <div className="p-2 rounded bg-brand-emerald/20 text-brand-mint font-mono text-xs">
                  INDICATOR
                </div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-content-primary">{ind.title}</span>
                    <span className="font-mono text-content-muted">{new Date(ind.date_detected).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-content-secondary">{ind.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
