'use client';

import React, { useState } from 'react';
import { Plus, Calendar, Clock } from 'lucide-react';

interface GlassHeaderBannerProps {
  userName: string;
  roleTitle?: string;
  onAddNewLead?: () => void;
  onOpenReport?: () => void;
  activeFilter?: 'all' | 'today' | 'month';
  onFilterChange?: (filter: 'all' | 'today' | 'month') => void;
}

export const GlassHeaderBanner: React.FC<GlassHeaderBannerProps> = ({
  userName,
  roleTitle = 'Client Acquisition Team',
  onAddNewLead,
  onOpenReport,
  activeFilter = 'today',
  onFilterChange,
}) => {
  const [filter, setFilter] = useState<'all' | 'today' | 'month'>(activeFilter);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  const handleSelectFilter = (val: 'all' | 'today' | 'month') => {
    setFilter(val);
    if (onFilterChange) onFilterChange(val);
  };

  const firstName = userName.split(' ')[0] || 'Team';

  return (
    <div className="bg-white border border-slate-900/[0.08] shadow-[0_10px_30px_rgba(15,23,42,0.04)] p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-5">
      {/* Subtle Ceramic Studio Sheen */}
      <div className="absolute left-1/4 -top-12 w-96 h-32 rounded-full bg-slate-200/40 blur-3xl pointer-events-none" />

      {/* Left: Greeting + Role & Date */}
      <div className="space-y-1.5 relative z-10">
        <div className="flex items-center gap-2.5">
          <span className="text-xl sm:text-2xl font-extrabold text-[#0f172a] tracking-tight">
            {getGreeting()}, {firstName}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#ecfdf5] text-[#065f46] border border-emerald-900/10 text-[10px] font-mono font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#065f46]" />
            Active
          </span>
        </div>
        <div className="flex items-center gap-2.5 text-xs font-mono text-[#64748b]">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#64748b]" />
            <span>{todayFormatted}</span>
          </span>
          <span>•</span>
          <span className="text-[#475569] font-medium">{roleTitle}</span>
        </div>
      </div>

      {/* Right: Time Filters + Primary Action Button */}
      <div className="flex flex-wrap items-center gap-3 relative z-10">
        <div className="flex items-center bg-[#f1f5f9] p-1 rounded-2xl border border-slate-900/[0.08] text-xs font-mono">
          {(['all', 'today', 'month'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleSelectFilter(t)}
              className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer capitalize ${
                filter === t
                  ? 'bg-white text-[#0f172a] shadow-sm border border-slate-900/[0.06]'
                  : 'text-[#64748b] hover:text-[#0f172a]'
              }`}
            >
              {t === 'all' ? 'All Time' : t === 'today' ? 'Today' : 'This Month'}
            </button>
          ))}
        </div>

        {/* Primary Action Button */}
        {onAddNewLead && (
          <button
            type="button"
            onClick={onAddNewLead}
            className="px-4 py-2 rounded-full bg-[#0f172a] hover:bg-slate-800 text-white font-bold text-xs font-mono transition flex items-center gap-1.5 shadow-[0_4px_14px_rgba(15,23,42,0.16)] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        )}

        {onOpenReport && (
          <button
            type="button"
            onClick={onOpenReport}
            className="px-4 py-2 rounded-full bg-[#f8fafc] hover:bg-[#f1f5f9] text-[#0f172a] font-bold text-xs font-mono transition flex items-center gap-1.5 border border-slate-900/10 cursor-pointer"
          >
            <Clock className="w-4 h-4 text-[#0f172a]" />
            <span>Submit Report</span>
          </button>
        )}
      </div>
    </div>
  );
};
