import React, { useState } from 'react';
import { ShieldCheck, Lock, User, Key, ArrowRight, CheckCircle2 } from 'lucide-react';
import { UserRole } from '../types';

interface LoginPageProps {
  onLoginSuccess: (user: { username: string; role: UserRole }) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      let role: UserRole = 'administrator';
      if (username === 'investigator') role = 'investigator';
      if (username === 'analyst') role = 'intelligence_analyst';

      await onLoginSuccess({ username, role });
    } catch (err: any) {
      setError(err.message || 'Invalid authentication credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSelect = (role: 'admin' | 'investigator' | 'analyst') => {
    if (role === 'admin') {
      setUsername('admin');
      setPassword('admin123');
    } else if (role === 'investigator') {
      setUsername('investigator');
      setPassword('investigator123');
    } else {
      setUsername('analyst');
      setPassword('analyst123');
    }
  };

  return (
    <div className="min-h-screen bg-background-deep flex flex-col justify-between selection:bg-brand-emerald selection:text-white">
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-screen">
        {/* Left 55% Cinematic Intelligence Graphic Composition */}
        <div className="lg:col-span-7 relative overflow-hidden bg-card hidden lg:flex flex-col justify-between p-12 border-r border-brand-border/60">
          <div 
            className="absolute inset-0 opacity-40 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url('/images/hero/sports-integrity.svg')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background-deep/90 via-background-deep/60 to-transparent pointer-events-none" />

          {/* Top Brand Tag */}
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/20 border border-brand-emerald/40 text-brand-mint text-xs font-mono shadow-emerald-glow">
              <ShieldCheck className="w-4 h-4 text-brand-bright" />
              <span>SPORTS INTEGRITY INTELLIGENCE PLATFORM</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-extrabold text-content-primary tracking-wide leading-tight">
              ATHLETESHIELD
              <span className="block text-brand-mint text-3xl font-mono mt-1 font-semibold">INTELLIGENCE PORTAL</span>
            </h1>
            <p className="text-xs font-mono text-content-muted max-w-md">
              Enterprise decision-support, investigation management, and biological marker anomaly detection.
            </p>
          </div>

          {/* Bottom Telemetry Status Indicators */}
          <div className="relative z-10 grid grid-cols-3 gap-3 font-mono text-[11px]">
            <div className="p-3 rounded-xl bg-background-primary/80 border border-brand-border/60 backdrop-blur space-y-1">
              <span className="text-brand-bright flex items-center gap-1.5 font-bold">
                <span className="w-2 h-2 rounded-full bg-brand-bright animate-pulse" />
                SECURE JWT AUTH
              </span>
              <span className="text-[10px] text-content-muted block">HS256 Encrypted Token Session</span>
            </div>
            <div className="p-3 rounded-xl bg-background-primary/80 border border-brand-border/60 backdrop-blur space-y-1">
              <span className="text-brand-mint flex items-center gap-1.5 font-bold">
                <span className="w-2 h-2 rounded-full bg-brand-mint animate-pulse" />
                ML ENGINE READY
              </span>
              <span className="text-[10px] text-content-muted block">Isolation Forest & LOF Pipeline</span>
            </div>
            <div className="p-3 rounded-xl bg-background-primary/80 border border-brand-border/60 backdrop-blur space-y-1">
              <span className="text-status-warning flex items-center gap-1.5 font-bold">
                <span className="w-2 h-2 rounded-full bg-status-warning animate-pulse" />
                ETHICAL COMPLIANCE
              </span>
              <span className="text-[10px] text-content-muted block">Decision Support System Only</span>
            </div>
          </div>
        </div>

        {/* Right 45% Premium Login Card Workspace */}
        <div className="lg:col-span-5 bg-background-deep flex flex-col justify-center p-8 md:p-12 space-y-8">
          <div className="space-y-2 max-w-md mx-auto w-full">
            <h2 className="text-2xl font-extrabold text-content-primary tracking-wide">AUTHENTICATE SESSION</h2>
            <p className="text-xs font-mono text-content-muted">
              Enter your credentials to access the AthleteShield Intelligence Portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto w-full">
            {error && (
              <div className="p-3 rounded-lg bg-status-danger/10 border border-status-danger/40 text-status-danger text-xs font-mono">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-mono text-content-muted block">Username ID</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary focus:border-brand-emerald outline-none font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono text-content-muted block">Password Key</label>
              <div className="relative">
                <Key className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-background-secondary border border-brand-border text-xs text-content-primary focus:border-brand-emerald outline-none font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-gradient-to-r from-brand-emerald to-brand-bright hover:from-brand-bright hover:to-brand-mint text-white text-xs font-bold font-mono tracking-wider shadow-emerald-glow flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <span>{loading ? 'AUTHENTICATING...' : 'SIGN IN TO PORTAL'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Role Switcher */}
          <div className="p-4 rounded-xl bg-card border border-brand-border space-y-3 max-w-md mx-auto w-full">
            <span className="text-[11px] font-mono text-content-muted uppercase block font-bold">Demo Quick Access Accounts:</span>
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <button
                onClick={() => handleDemoSelect('admin')}
                className={`py-1.5 rounded border text-[11px] font-bold transition-all ${
                  username === 'admin' ? 'bg-brand-emerald/20 text-brand-mint border-brand-emerald/50' : 'bg-background-secondary text-content-muted border-brand-border/60'
                }`}
              >
                Administrator
              </button>
              <button
                onClick={() => handleDemoSelect('investigator')}
                className={`py-1.5 rounded border text-[11px] font-bold transition-all ${
                  username === 'investigator' ? 'bg-brand-emerald/20 text-brand-mint border-brand-emerald/50' : 'bg-background-secondary text-content-muted border-brand-border/60'
                }`}
              >
                Investigator
              </button>
              <button
                onClick={() => handleDemoSelect('analyst')}
                className={`py-1.5 rounded border text-[11px] font-bold transition-all ${
                  username === 'analyst' ? 'bg-brand-emerald/20 text-brand-mint border-brand-emerald/50' : 'bg-background-secondary text-content-muted border-brand-border/60'
                }`}
              >
                Analyst
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
