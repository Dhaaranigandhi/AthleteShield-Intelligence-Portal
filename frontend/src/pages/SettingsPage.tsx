import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Settings, ShieldCheck, Sliders, Server, Lock, Save, CheckCircle2, AlertTriangle, RefreshCw
} from 'lucide-react';
import { settingsService } from '../services/settingsService';
import { useAuth } from '../context/AuthContext';

export const SettingsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const isAdmin = hasRole(['administrator']);

  const [activeTab, setActiveTab] = useState<'general' | 'security' | 'ml_weights' | 'thresholds' | 'telemetry'>('ml_weights');

  // Weight State
  const [weightBio, setWeightBio] = useState(30);
  const [weightPerf, setWeightPerf] = useState(20);
  const [weightTest, setWeightTest] = useState(15);
  const [weightHist, setWeightHist] = useState(15);
  const [weightNet, setWeightNet] = useState(20);

  const { data: settings } = useQuery({
    queryKey: ['systemSettings'],
    queryFn: () => settingsService.getSettings(),
  });

  const { data: sysInfo } = useQuery({
    queryKey: ['systemInfo'],
    queryFn: () => settingsService.getSystemInfo(),
  });

  useEffect(() => {
    if (settings) {
      settings.forEach((s) => {
        if (s.key === 'weight_biological') setWeightBio(Math.round(parseFloat(s.value) * 100));
        if (s.key === 'weight_performance') setWeightPerf(Math.round(parseFloat(s.value) * 100));
        if (s.key === 'weight_testing') setWeightTest(Math.round(parseFloat(s.value) * 100));
        if (s.key === 'weight_historical') setWeightHist(Math.round(parseFloat(s.value) * 100));
        if (s.key === 'weight_network') setWeightNet(Math.round(parseFloat(s.value) * 100));
      });
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: (dict: Record<string, string>) => settingsService.updateSettings(dict),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemSettings'] });
    },
  });

  const totalWeight = weightBio + weightPerf + weightTest + weightHist + weightNet;

  const handleSaveWeights = () => {
    if (totalWeight !== 100) return;
    updateMutation.mutate({
      weight_biological: (weightBio / 100).toFixed(2),
      weight_performance: (weightPerf / 100).toFixed(2),
      weight_testing: (weightTest / 100).toFixed(2),
      weight_historical: (weightHist / 100).toFixed(2),
      weight_network: (weightNet / 100).toFixed(2),
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Hero */}
      <div className="relative rounded-2xl bg-card border border-brand-border p-6 md:p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-card-subtle">
        <div 
          className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 opacity-25 bg-cover bg-right bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url('/images/settings/system-settings.svg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card via-card/90 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-xs font-mono">
            <ShieldCheck className="w-4 h-4 text-brand-bright" />
            <span>SYSTEM CONFIGURATION CENTER</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-content-primary tracking-wide">
            PORTAL CONFIGURATION & ML TUNING
          </h1>
          <p className="text-xs md:text-sm font-mono text-content-muted">
            Configure Scikit-Learn risk score weights, security parameters, system telemetry, and platform behavior.
          </p>
        </div>
      </div>

      {/* Main Settings Layout (Left Nav + Right Panel) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Left Nav */}
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1 h-fit">
          {[
            { id: 'ml_weights', label: 'ML RISK WEIGHTS', icon: Sliders },
            { id: 'thresholds', label: 'RISK THRESHOLDS', icon: ShieldCheck },
            { id: 'security', label: 'SECURITY PARAMETERS', icon: Lock },
            { id: 'general', label: 'GENERAL PLATFORM', icon: Settings },
            { id: 'telemetry', label: 'SYSTEM TELEMETRY', icon: Server },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full p-3 rounded-lg flex items-center gap-3 text-xs font-mono font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-brand-emerald/20 border border-brand-emerald/40 text-brand-mint shadow-emerald-glow'
                    : 'text-content-muted hover:text-content-primary hover:bg-background-secondary'
                }`}
              >
                <Icon className="w-4 h-4 text-brand-bright shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Settings Panel */}
        <div className="md:col-span-3 p-6 rounded-xl bg-card border border-brand-border space-y-6">
          {activeTab === 'ml_weights' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-brand-border/60 pb-3">
                <div>
                  <h3 className="text-base font-bold text-content-primary">Scikit-Learn ML Risk Score Weight Configuration</h3>
                  <p className="text-xs text-content-muted">Adjust factor weights used in composite investigation risk indicator calculation.</p>
                </div>
                <div className={`px-3 py-1 rounded font-mono text-xs font-bold ${
                  totalWeight === 100 ? 'bg-brand-emerald/20 text-brand-mint border border-brand-emerald/40' : 'bg-status-danger/20 text-status-danger'
                }`}>
                  TOTAL WEIGHT: {totalWeight}% {totalWeight !== 100 && '(MUST EQUAL 100%)'}
                </div>
              </div>

              {/* Sliders */}
              <div className="space-y-4 text-xs font-mono">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-content-primary">Biological Pattern Weight:</span>
                    <span className="text-brand-mint font-bold">{weightBio}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={weightBio}
                    onChange={(e) => setWeightBio(parseInt(e.target.value, 10))}
                    className="w-full accent-brand-emerald cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-content-primary">Performance Pattern Weight:</span>
                    <span className="text-brand-mint font-bold">{weightPerf}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={weightPerf}
                    onChange={(e) => setWeightPerf(parseInt(e.target.value, 10))}
                    className="w-full accent-brand-emerald cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-content-primary">Testing Gap Pattern Weight:</span>
                    <span className="text-brand-mint font-bold">{weightTest}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={weightTest}
                    onChange={(e) => setWeightTest(parseInt(e.target.value, 10))}
                    className="w-full accent-brand-emerald cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-content-primary">Historical Indicator Weight:</span>
                    <span className="text-brand-mint font-bold">{weightHist}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={weightHist}
                    onChange={(e) => setWeightHist(parseInt(e.target.value, 10))}
                    className="w-full accent-brand-emerald cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-content-primary">Network Relationship Weight:</span>
                    <span className="text-brand-mint font-bold">{weightNet}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={weightNet}
                    onChange={(e) => setWeightNet(parseInt(e.target.value, 10))}
                    className="w-full accent-brand-emerald cursor-pointer"
                  />
                </div>
              </div>

              {/* Save Button */}
              {isAdmin && (
                <button
                  disabled={totalWeight !== 100 || updateMutation.isPending}
                  onClick={handleSaveWeights}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-brand-emerald to-brand-bright hover:from-brand-bright hover:to-brand-mint text-white text-xs font-semibold flex items-center gap-2 shadow-emerald-glow disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>SAVE WEIGHT CONFIGURATION</span>
                </button>
              )}
            </div>
          )}

          {activeTab === 'telemetry' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-content-primary border-b border-brand-border/60 pb-2">Real Backend System Telemetry</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded bg-background-secondary border border-brand-border/60">
                  <span className="text-content-muted block text-[10px]">PLATFORM:</span>
                  <span className="text-brand-bright font-bold">{sysInfo?.platform_name} ({sysInfo?.platform_version})</span>
                </div>
                <div className="p-3 rounded bg-background-secondary border border-brand-border/60">
                  <span className="text-content-muted block text-[10px]">PYTHON ENGINE:</span>
                  <span className="text-content-primary">{sysInfo?.python_version}</span>
                </div>
                <div className="p-3 rounded bg-background-secondary border border-brand-border/60">
                  <span className="text-content-muted block text-[10px]">DATABASE ENGINE:</span>
                  <span className="text-brand-mint font-bold">{sysInfo?.database_status}</span>
                </div>
                <div className="p-3 rounded bg-background-secondary border border-brand-border/60">
                  <span className="text-content-muted block text-[10px]">ML PIPELINE STATUS:</span>
                  <span className="text-brand-mint font-bold">{sysInfo?.ml_engine_status}</span>
                </div>
                <div className="p-3 rounded bg-background-secondary border border-brand-border/60">
                  <span className="text-content-muted block text-[10px]">SYSTEM UPTIME:</span>
                  <span className="text-brand-bright font-bold">{sysInfo?.system_uptime}</span>
                </div>
                <div className="p-3 rounded bg-background-secondary border border-brand-border/60">
                  <span className="text-content-muted block text-[10px]">ENVIRONMENT:</span>
                  <span className="text-status-warning uppercase font-bold">{sysInfo?.environment}</span>
                </div>
              </div>
            </div>
          )}

          {(activeTab === 'general' || activeTab === 'security' || activeTab === 'thresholds') && (
            <div className="p-6 rounded-lg bg-background-secondary border border-brand-border text-xs font-mono space-y-2">
              <span className="text-brand-mint font-bold">SYSTEM PARAMETER LOCKED</span>
              <p className="text-content-muted">Security and General Platform parameters active under enterprise configuration policy.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
