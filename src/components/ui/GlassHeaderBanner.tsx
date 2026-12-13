'use client';

import React, { useState } from 'react';
import { Plus, Calendar, Clock, Sparkles } from 'lucide-react';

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

  // Time-of-day greeting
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
    <div className="glass-card p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-5">
      {/* Ambient background blur */}
      <div className="absolute left-1/4 -top-12 w-96 h-32 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

      {/* Left: Greeting + Role & Date */}
      <div className="space-y-1.5 relative z-10">
        <div className="flex items-center gap-2">
          <span className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {getGreeting()}, {firstName}
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>
        <div className="flex items-center gap-2.5 text-xs font-mono text-zinc-400">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
            <span>{todayFormatted}</span>
          </span>
          <span>•</span>
          <span className="text-zinc-300">{roleTitle}</span>
        </div>
      </div>

      {/* Right: Time Filters + Primary Action Button */}
      <div className="flex flex-wrap items-center gap-3 relative z-10">
        
        <div className="flex items-center bg-black/60 p-1 rounded-2xl border border-white/10 text-xs font-mono">
          {(['all', 'today', 'month'] as const).map((t) => (
            <button
              key={t}
              onClick={() => handleSelectFilter(t)}
              className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer capitalize ${
                filter === t
                  ? 'bg-white text-black shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t === 'all' ? 'All Time' : t === 'today' ? 'Today' : 'This Month'}
            </button>
          ))}
        </div>

        {/* Primary Action Button */}
        {onAddNewLead && (
          <button
            onClick={onAddNewLead}
            className="px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs font-mono transition flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        )}

        {onOpenReport && (
          <button
            onClick={onOpenReport}
            className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs font-mono transition flex items-center gap-1.5 border border-white/10 cursor-pointer"
          >
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Submit Report</span>
          </button>
        )}
      </div>
    </div>
  );
};
