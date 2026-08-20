import React from 'react';
import { RiskLevel } from '../../types';

interface StatusBadgeProps {
  level: RiskLevel | string;
  score?: number;
  showLabel?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ level, score, showLabel = true }) => {
  const isHigh = level === 'HIGH';
  const isMedium = level === 'MEDIUM';

  const badgeStyle = isHigh
    ? 'bg-status-danger/20 text-status-danger border-status-danger/40'
    : isMedium
    ? 'bg-status-warning/20 text-status-warning border-status-warning/40'
    : 'bg-brand-emerald/20 text-brand-mint border-brand-emerald/40';

  return (
    <div className="inline-flex items-center gap-1.5 font-mono">
      <span className={`px-2.5 py-0.5 rounded border text-[11px] font-bold ${badgeStyle}`}>
        {score !== undefined ? `${score.toFixed(1)} / 100` : level}
      </span>
      {showLabel && (
        <span className="text-[10px] uppercase text-content-muted">
          INVESTIGATION RISK INDICATOR
        </span>
      )}
    </div>
  );
};
