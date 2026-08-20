import React from 'react';

export const SkeletonCard: React.FC = () => (
  <div className="p-4 rounded-xl bg-card border border-brand-border space-y-3 animate-pulse">
    <div className="h-4 bg-background-secondary rounded w-1/3" />
    <div className="h-8 bg-background-secondary rounded w-1/2" />
    <div className="h-3 bg-background-secondary rounded w-2/3" />
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="p-6 rounded-xl bg-card border border-brand-border space-y-3 animate-pulse">
    <div className="h-6 bg-background-secondary rounded w-full" />
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-10 bg-background-secondary/60 rounded w-full" />
    ))}
  </div>
);

export const SkeletonChart: React.FC = () => (
  <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4 animate-pulse">
    <div className="h-5 bg-background-secondary rounded w-1/4" />
    <div className="h-56 bg-background-secondary/50 rounded w-full" />
  </div>
);

export const SkeletonHero: React.FC = () => (
  <div className="p-8 rounded-2xl bg-card border border-brand-border space-y-4 animate-pulse">
    <div className="h-6 bg-background-secondary rounded w-1/4" />
    <div className="h-10 bg-background-secondary rounded w-2/3" />
    <div className="h-4 bg-background-secondary rounded w-1/2" />
  </div>
);
