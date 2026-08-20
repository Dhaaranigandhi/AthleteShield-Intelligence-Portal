import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ShieldCheck, Activity, Users, Briefcase, AlertTriangle, ArrowRight, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { DashboardSummary } from '../types';

const COLORS = ['#EF4444', '#F59E0B', '#16A34A'];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const { data: summary, isLoading, error } = useQuery<DashboardSummary>({
    queryKey: ['dashboardSummary'],
    queryFn: async () => {
      const res = await api.get<DashboardSummary>('/dashboard/summary');
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-44 bg-card rounded-2xl" />
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 bg-card rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="p-8 rounded-xl bg-card border border-status-danger/40 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-status-danger mx-auto" />
        <h3 className="text-lg font-bold text-content-primary">Dashboard Telemetry Offline</h3>
        <p className="text-xs text-content-muted">Unable to establish connection with FastAPI analytical engine.</p>
      </div>
    );
  }

  const priorityPieData = [
    { name: 'HIGH PRIORITY', value: summary?.risk_distribution?.High || 0 },
    { name: 'MEDIUM PRIORITY', value: summary?.risk_distribution?.Medium || 0 },
    { name: 'LOW PRIORITY', value: summary?.risk_distribution?.Low || 0 },
  ];

  const recentCases = summary?.priority_cases || [];
  const testingTrend = summary?.testing_pattern_overview || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Executive Command Hero Banner */}
      <div className="relative rounded-2xl bg-card border border-brand-border p-6 md:p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-card-subtle">
        <div 
          className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 opacity-25 bg-cover bg-right bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url('/images/ui/dashboard-hero.svg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card via-card/95 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-xs font-mono">
            <ShieldCheck className="w-4 h-4 text-brand-bright" />
            <span>INTELLIGENCE COMMAND CENTER</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-content-primary tracking-wide">
            ATHLETESHIELD OPERATIONAL OVERVIEW
          </h1>
          <p className="text-xs md:text-sm font-mono text-content-muted">
            Monitor analytical signals, investigation priorities, biological marker trends, and case activity across the sports integrity ecosystem.
          </p>
        </div>

        <div className="relative z-10 p-4 rounded-xl bg-background-secondary border border-brand-border text-right shrink-0 font-mono text-xs">
          <span className="text-brand-bright font-bold flex items-center gap-1.5 justify-end">
            <span className="w-2 h-2 rounded-full bg-brand-bright animate-pulse" />
            ANALYTICS ENGINE ONLINE
          </span>
          <span className="text-[10px] text-content-muted block mt-1">{summary?.athletes_monitored || 0} Athletes Monitored Continuously</span>
        </div>
      </div>

      {/* 6 Top KPI Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        {[
          { label: 'Athletes Monitored', value: summary?.athletes_monitored || 0, color: 'text-brand-mint' },
          { label: 'Active Cases', value: summary?.active_investigations || 0, color: 'text-brand-bright' },
          { label: 'High Priority', value: summary?.high_priority_cases || 0, color: 'text-status-danger' },
          { label: 'Analytical Signals', value: summary?.anomalies_identified || 0, color: 'text-status-warning' },
          { label: 'Tests Analyzed', value: summary?.tests_analyzed || 0, color: 'text-content-primary' },
          { label: 'Active ML Runs', value: summary?.active_analysis_runs || 0, color: 'text-status-info' },
        ].map((kpi) => (
          <div key={kpi.label} className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
            <span className="text-[10px] font-mono text-content-muted uppercase block truncate">{kpi.label}</span>
            <div className={`text-2xl font-extrabold font-mono ${kpi.color}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Indicator Trend (2 Cols) */}
        <div className="lg:col-span-2 p-6 rounded-xl bg-card border border-brand-border space-y-4">
          <div className="flex items-center justify-between border-b border-brand-border/60 pb-3">
            <h3 className="text-sm font-bold text-content-primary flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-emerald" />
              Investigation Risk Indicator Trend Line
            </h3>
            <span className="text-[10px] font-mono text-content-muted uppercase">REAL-TIME MONITORING</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={testingTrend}>
                <XAxis dataKey="month" stroke="#A7C4B0" fontSize={11} />
                <YAxis stroke="#A7C4B0" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0D2416', borderColor: '#1E4D2D', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="in_competition" name="In-Competition Tests" stroke="#16A34A" fill="#16A34A" fillOpacity={0.25} />
                <Area type="monotone" dataKey="out_of_competition" name="Out-of-Competition Tests" stroke="#22C55E" fill="#22C55E" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Distribution Donut (1 Col) */}
        <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4 flex flex-col justify-between">
          <div className="border-b border-brand-border/60 pb-3 font-mono text-xs font-bold text-content-primary">
            INVESTIGATION PRIORITY DISTRIBUTION
          </div>

          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={priorityPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4}>
                  {priorityPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0D2416', borderColor: '#1E4D2D', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-[11px] font-mono">
            {priorityPieData.map((item, idx) => (
              <div key={item.name} className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                  <span className="text-content-secondary">{item.name}:</span>
                </div>
                <span className="font-bold text-content-primary">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Priority Review Queue Table */}
      <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
        <div className="flex items-center justify-between border-b border-brand-border/60 pb-3">
          <h3 className="text-sm font-bold text-content-primary">Priority Investigation Case Queue</h3>
          <button
            onClick={() => navigate('/investigations')}
            className="text-xs font-mono text-brand-mint hover:text-brand-bright flex items-center gap-1"
          >
            <span>Open Investigation Command Center</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-brand-border/80 text-content-muted font-mono uppercase text-[11px]">
                <th className="py-3 px-4">Case ID</th>
                <th className="py-3 px-4">Athlete ID</th>
                <th className="py-3 px-4">Sport</th>
                <th className="py-3 px-4">Risk Indicator Score</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/40">
              {recentCases.map((inv) => (
                <tr
                  key={inv.id}
                  onClick={() => navigate(`/investigations/${inv.id}`)}
                  className="hover:bg-card-hover/80 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-mono font-bold text-brand-bright">{inv.case_number}</td>
                  <td className="py-3 px-4 font-mono text-content-primary">{inv.athlete_code}</td>
                  <td className="py-3 px-4 text-content-secondary">{inv.athlete_sport}</td>
                  <td className="py-3 px-4 font-mono font-bold text-status-warning">
                    {inv.risk_indicator_score.toFixed(1)} / 100
                  </td>
                  <td className="py-3 px-4 font-mono uppercase text-status-danger font-bold text-[10px]">
                    {inv.priority}
                  </td>
                  <td className="py-3 px-4 font-mono uppercase text-[10px] text-brand-mint">{inv.status.replace('_', ' ')}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/investigations/${inv.id}`);
                      }}
                      className="px-2.5 py-1 rounded bg-brand-emerald/20 hover:bg-brand-emerald text-brand-mint hover:text-white text-[11px] font-semibold transition-all inline-flex items-center gap-1"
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
    </div>
  );
};
