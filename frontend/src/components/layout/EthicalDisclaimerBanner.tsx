import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';

export const EthicalDisclaimerBanner: React.FC = () => {
  return (
    <div className="bg-background-secondary/90 border-b border-brand-border px-4 py-2 text-xs flex flex-col md:flex-row items-center justify-between gap-2 shadow-inner">
      <div className="flex items-center gap-2 font-mono text-status-warning font-semibold tracking-wide">
        <AlertTriangle className="w-4 h-4 text-status-warning animate-pulse shrink-0" />
        <span>INVESTIGATION RISK INDICATOR — NOT A FINDING OF VIOLATION</span>
      </div>
      <div className="flex items-center gap-1.5 text-content-muted text-[11px]">
        <Info className="w-3.5 h-3.5 text-brand-emerald shrink-0" />
        <span>Analytical indicators are intended to support authorized investigative review and do not constitute a finding of an anti-doping rule violation.</span>
      </div>
    </div>
  );
};
