import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface HeroSectionProps {
  title: string;
  subtitle: string;
  badgeText?: string;
  imagePath?: string;
  children?: React.ReactNode;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  title,
  subtitle,
  badgeText = "INTELLIGENCE COMMAND CENTER",
  imagePath = "/images/hero/intelligence-command-center.svg",
  children
}) => {
  return (
    <div className="relative rounded-2xl bg-card border border-brand-border overflow-hidden p-6 md:p-8 min-h-[200px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-card-subtle">
      {/* Visual Background Overlay */}
      <div 
        className="absolute right-0 top-0 bottom-0 w-full md:w-2/3 opacity-20 bg-cover bg-right bg-no-repeat pointer-events-none"
        style={{ backgroundImage: `url('${imagePath}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-card via-card/90 to-transparent pointer-events-none" />

      {/* Left Content */}
      <div className="relative z-10 space-y-3 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-xs font-mono">
          <ShieldCheck className="w-4 h-4 text-brand-bright" />
          <span>{badgeText}</span>
        </div>
        <h1 className="text-2xl md:text-4xl font-extrabold text-content-primary tracking-wide leading-tight">
          {title}
        </h1>
        <p className="text-xs md:text-sm font-mono text-content-muted leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Optional Right Action Controls */}
      {children && (
        <div className="relative z-10 flex items-center gap-3 shrink-0">
          {children}
        </div>
      )}
    </div>
  );
};
