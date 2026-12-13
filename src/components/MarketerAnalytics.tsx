'use client';

import React from 'react';
import { useErp } from '@/lib/store';
import {
  TrendingUp,
  DollarSign,
  BarChart3,
  Target,
  ArrowUpRight,
  Sparkles,
  Zap,
} from 'lucide-react';

export const MarketerAnalytics: React.FC = () => {
  const { campaigns } = useErp();

  return (
    <div className="space-y-6 animate-in fade-in pb-12">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-neutral-900/90 border border-white/10 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Growth & Performance Marketing Hub</h2>
            <p className="text-xs text-neutral-400">
              Live Meta, Google & LinkedIn campaign telemetry, ROAS optimization, and ad-spend metrics.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-black/40 border border-emerald-500/30 text-right">
            <div className="text-[10px] uppercase font-mono text-neutral-400">Blended Daily Spend</div>
            <div className="text-sm font-bold text-white font-mono">₹38,500 / day</div>
          </div>
          <div className="px-4 py-2 rounded-xl bg-black/40 border border-emerald-500/30 text-right">
            <div className="text-[10px] uppercase font-mono text-neutral-400">Blended ROAS</div>
            <div className="text-sm font-bold text-emerald-400 font-mono">4.12x</div>
          </div>
        </div>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {campaigns.map((camp) => (
          <div
            key={camp.id}
            className="p-5 rounded-3xl bg-neutral-900/80 border border-white/10 hover:border-emerald-500/40 transition space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono font-bold">
                {camp.platform} Ads
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 uppercase font-mono">
                {camp.status}
              </span>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white">{camp.name}</h4>
              <div className="grid grid-cols-2 gap-2 mt-3 p-3 rounded-xl bg-black/50 border border-white/5 font-mono text-xs">
                <div>
                  <span className="text-[10px] text-neutral-500 uppercase block">Daily Spend</span>
                  <span className="text-white font-bold">{camp.dailySpend}</span>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-500 uppercase block">Current ROAS</span>
                  <span className="text-emerald-400 font-bold">{camp.roas}x</span>
                </div>
                <div className="pt-2">
                  <span className="text-[10px] text-neutral-500 uppercase block">Inbound Leads</span>
                  <span className="text-cyan-400 font-bold">{camp.conversions}</span>
                </div>
                <div className="pt-2">
                  <span className="text-[10px] text-neutral-500 uppercase block">Creative CTR</span>
                  <span className="text-neutral-300 font-bold">{camp.ctr}</span>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-neutral-400 font-mono flex items-center justify-between pt-1">
              <span>Lifetime Spend: {camp.totalSpend}</span>
              <span className="text-emerald-400 flex items-center gap-0.5">
                Target Exceeded <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
