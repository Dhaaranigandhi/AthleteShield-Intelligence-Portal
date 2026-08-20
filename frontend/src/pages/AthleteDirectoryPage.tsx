import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, Search, Filter, ShieldCheck, LayoutGrid, List, ChevronRight, AlertTriangle
} from 'lucide-react';
import { athleteService } from '../services/athleteService';
import { Athlete } from '../types';

export const AthleteDirectoryPage: React.FC = () => {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sportFilter, setSportFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

  const { data, isLoading } = useQuery({
    queryKey: ['athletesList', page, searchTerm, sportFilter, riskFilter],
    queryFn: () => athleteService.getAthletes({
      page,
      limit: 12,
      search: searchTerm || undefined,
      sport: sportFilter !== 'all' ? sportFilter : undefined,
      risk_level: riskFilter !== 'all' ? riskFilter : undefined,
    }),
  });

  const athletes = data?.items || [];
  const totalPages = data ? Math.ceil(data.total / 12) : 1;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Hero Banner */}
      <div className="relative rounded-2xl bg-card border border-brand-border p-6 md:p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-card-subtle">
        <div 
          className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 opacity-25 bg-cover bg-right bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url('/images/hero/athlete-analysis.svg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card via-card/95 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-xs font-mono">
            <ShieldCheck className="w-4 h-4 text-brand-bright" />
            <span>ATHLETE INTELLIGENCE REGISTRY</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-content-primary tracking-wide">
            ATHLETE INTELLIGENCE DIRECTORY
          </h1>
          <p className="text-xs md:text-sm font-mono text-content-muted">
            Search, filter and prioritize athletes for authorized analytical review across 8 international sports federations.
          </p>
        </div>

        {/* View Switcher */}
        <div className="relative z-10 flex items-center gap-3 shrink-0">
          <div className="flex bg-background-secondary p-1 rounded-lg border border-brand-border text-xs font-mono">
            <button
              onClick={() => setViewMode('card')}
              className={`px-3 py-1.5 rounded flex items-center gap-1.5 transition-all ${
                viewMode === 'card' ? 'bg-brand-emerald text-white font-bold' : 'text-content-muted hover:text-content-primary'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>CARDS</span>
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

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-xl bg-card border border-brand-border flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
          <input
            type="text"
            placeholder="Search athlete code (e.g. ATH-00045) or country..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-background-secondary border border-brand-border/80 text-xs text-content-primary focus:border-brand-emerald outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          >
            <option value="all">All Sports Federations</option>
            <option value="Athletics">Athletics</option>
            <option value="Swimming">Swimming</option>
            <option value="Cycling">Cycling</option>
            <option value="Weightlifting">Weightlifting</option>
            <option value="Boxing">Boxing</option>
            <option value="Football">Football</option>
            <option value="Tennis">Tennis</option>
            <option value="Rowing">Rowing</option>
          </select>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          >
            <option value="all">All Risk Indicators</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>
        </div>
      </div>

      {/* Main Content View (Cards or Table) */}
      {isLoading ? (
        <div className="p-8 bg-card rounded-xl border border-brand-border text-center text-brand-mint font-mono text-xs animate-pulse">
          LOADING ATHLETE DOSSIER RECORDS...
        </div>
      ) : viewMode === 'card' ? (
        /* Card Grid View */
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {athletes.map((ath) => (
            <motion.div
              key={ath.id}
              onClick={() => navigate(`/athletes/${ath.id}`)}
              whileHover={{ scale: 1.02 }}
              className="p-5 rounded-xl bg-card hover:bg-card-hover border border-brand-border/80 cursor-pointer space-y-4 transition-all shadow-card-subtle flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-brand-mint">{ath.athlete_code}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    ath.risk_level === 'HIGH' ? 'bg-status-danger/20 text-status-danger border border-status-danger/40' :
                    ath.risk_level === 'MEDIUM' ? 'bg-status-warning/20 text-status-warning border border-status-warning/40' :
                    'bg-brand-emerald/20 text-brand-mint border border-brand-emerald/40'
                  }`}>
                    {ath.risk_level}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-content-primary">{ath.primary_discipline}</h3>
                  <p className="text-xs text-content-muted">{ath.sport} — {ath.country}</p>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-brand-border/40">
                <div className="p-2.5 rounded-lg bg-background-secondary border border-brand-border/50 flex justify-between items-center text-xs font-mono">
                  <span className="text-content-muted text-[11px]">Risk Indicator:</span>
                  <span className="font-bold text-status-warning">{ath.risk_score.toFixed(1)} / 100</span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/athletes/${ath.id}`);
                  }}
                  className="w-full py-2 rounded-lg bg-background-secondary hover:bg-brand-emerald text-brand-mint hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <span>INSPECT DOSSIER</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="p-6 rounded-xl bg-card border border-brand-border">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-brand-border/80 text-content-muted font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Athlete Code</th>
                  <th className="py-3 px-4">Sport</th>
                  <th className="py-3 px-4">Discipline</th>
                  <th className="py-3 px-4">Country</th>
                  <th className="py-3 px-4">Risk Indicator Score</th>
                  <th className="py-3 px-4">Priority Level</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {athletes.map((ath) => (
                  <tr
                    key={ath.id}
                    onClick={() => navigate(`/athletes/${ath.id}`)}
                    className="hover:bg-card-hover/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-bright">{ath.athlete_code}</td>
                    <td className="py-3.5 px-4 text-content-primary">{ath.sport}</td>
                    <td className="py-3.5 px-4 text-content-secondary">{ath.primary_discipline}</td>
                    <td className="py-3.5 px-4 font-mono text-content-muted">{ath.country}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-status-warning">
                      {ath.risk_score.toFixed(1)} / 100
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[10px] uppercase font-bold">
                      <span className={`px-2 py-0.5 rounded ${ath.risk_level === 'HIGH' ? 'text-status-danger bg-status-danger/20' : 'text-status-warning bg-status-warning/20'}`}>
                        {ath.risk_level}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/athletes/${ath.id}`);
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
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex items-center justify-between border-t border-brand-border/60 pt-4 font-mono text-xs text-content-muted">
        <span>SHOWING PAGE {page} OF {totalPages} ({data?.total || 0} ATHLETES)</span>
        <div className="flex items-center gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1.5 rounded bg-card hover:bg-card-hover border border-brand-border disabled:opacity-40"
          >
            PREVIOUS
          </button>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1.5 rounded bg-card hover:bg-card-hover border border-brand-border disabled:opacity-40"
          >
            NEXT
          </button>
        </div>
      </div>
    </div>
  );
};
