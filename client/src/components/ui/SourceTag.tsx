/**
 * SourceTag — visual provenance labels used throughout the app.
 *
 * Three variants:
 *   firecrawl  → teal  "🔍 FIRECRAWL · Live data"
 *   memento    → amber "✓ MEMENTO · Approved"
 *   ai         → purple "✦ AI DRAFT"
 *
 * Usage:
 *   <SourceTag source="firecrawl" />
 *   <SourceTag source="memento" label="Approved content" />
 *   <SourceTag source="ai" label="Gemini 3.5 Flash" />
 */
import React from 'react';
import { Globe, CheckCircle2, Sparkles } from 'lucide-react';

export type SourceType = 'firecrawl' | 'memento' | 'ai' | 'verified';

export interface SourceTagProps {
  source: SourceType;
  label?: string;
  size?: 'xs' | 'sm';
  className?: string;
}

const CONFIG: Record<
  SourceType,
  {
    icon: React.ReactNode;
    defaultLabel: string;
    classes: string;
    dotColor: string;
  }
> = {
  firecrawl: {
    icon: <Globe className="w-3 h-3" />,
    defaultLabel: 'Firecrawl · Live data',
    classes:
      'bg-teal-50 text-teal-700 border-teal-200/80',
    dotColor: 'bg-teal-500',
  },
  memento: {
    icon: <CheckCircle2 className="w-3 h-3" />,
    defaultLabel: 'Memento · Approved',
    classes:
      'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    dotColor: 'bg-indigo-500',
  },
  ai: {
    icon: <Sparkles className="w-3 h-3" />,
    defaultLabel: 'AI Draft',
    classes:
      'bg-violet-50 text-violet-700 border-violet-200/80',
    dotColor: 'bg-violet-500',
  },
  verified: {
    icon: <CheckCircle2 className="w-3 h-3" />,
    defaultLabel: 'Verified',
    classes:
      'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dotColor: 'bg-emerald-500',
  },
};

export const SourceTag: React.FC<SourceTagProps> = ({
  source,
  label,
  size = 'xs',
  className = '',
}) => {
  const cfg = CONFIG[source];
  const text = label ?? cfg.defaultLabel;

  const sizeClasses =
    size === 'xs'
      ? 'text-[10px] px-2 py-0.5 gap-1 font-bold tracking-wide'
      : 'text-xs px-2.5 py-1 gap-1.5 font-semibold';

  return (
    <span
      className={`inline-flex items-center uppercase rounded-full border ${cfg.classes} ${sizeClasses} ${className}`}
    >
      {cfg.icon}
      {text}
    </span>
  );
};

/**
 * SourceBorder — a coloured left-border accent to wrap any card/panel.
 * Use as: <SourceBorder source="firecrawl"> … </SourceBorder>
 */
export interface SourceBorderProps {
  source: SourceType;
  children: React.ReactNode;
  className?: string;
}

const BORDER_COLORS: Record<SourceType, string> = {
  firecrawl: 'border-l-4 border-l-teal-500',
  memento:   'border-l-4 border-l-indigo-500',
  ai:        'border-l-4 border-l-violet-400',
  verified:  'border-l-4 border-l-emerald-500',
};

export const SourceBorder: React.FC<SourceBorderProps> = ({
  source,
  children,
  className = '',
}) => (
  <div className={`${BORDER_COLORS[source]} ${className}`}>{children}</div>
);

export default SourceTag;
