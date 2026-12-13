'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Users,
  Trophy,
  Clock,
  Download,
  ArrowUpRight,
  Sparkles,
  PieChart,
  BarChart2,
} from 'lucide-react';

export const SalesGrowthView: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'3M' | '6M' | '12M'>('6M');
  const [metricUnit, setMetricUnit] = useState<'$' | '%'>('$');

  const leadSources = [
    { name: 'Website', count: 12, pct: '21%', color: '#0f172a' },
    { name: 'WhatsApp', count: 10, pct: '17%', color: '#10b981' },
    { name: 'Slack', count: 10, pct: '17%', color: '#f59e0b' },
    { name: 'Discord', count: 10, pct: '17%', color: '#6366f1' },
    { name: 'LinkedIn', count: 8, pct: '14%', color: '#0284c7' },
    { name: 'Email', count: 8, pct: '14%', color: '#f43f5e' },
  ];

  const monthlySegments = [
    { month: 'May', enterprise: 35, midmarket: 12, smb: 8 },
    { month: 'Jun', enterprise: 68, midmarket: 22, smb: 14 },
    { month: 'Jul', enterprise: 85, midmarket: 34, smb: 18 },
    { month: 'Aug', enterprise: 52, midmarket: 18, smb: 12 },
    { month: 'Sep', enterprise: 74, midmarket: 26, smb: 15 },
    { month: 'Oct', enterprise: 92, midmarket: 38, smb: 20 },
  ];

  return (
    <div className="space-y-6 text-slate-900 font-sans">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Growth Reports
          </h1>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Channel acquisition velocity, deal conversion &amp; segment attribution
          </p>
        </div>

        {/* 3 Metric Pills */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-900">
              <Users className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 tracking-tight">15</div>
              <div className="text-[10px] text-slate-400 leading-none">New Customers</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="w-7 h-7 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
              <Trophy className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 tracking-tight">64%</div>
              <div className="text-[10px] text-slate-400 leading-none">Win Rate</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Clock className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 tracking-tight">12 Days</div>
              <div className="text-[10px] text-slate-400 leading-none">Avg Close Time</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Segments Stacked Chart + Acquisition Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left 8 Cols: Segment Breakdown Stacked Bar Chart */}
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-[0_10px_35px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Acquisition Velocity</span>
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight mt-0.5">
                  Deal Volume by Tier
                </h3>
              </div>

              {/* Time Range & Unit Filters */}
              <div className="flex items-center gap-2">
                <div className="flex items-center p-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-mono">
                  {(['3M', '6M', '12M'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setTimeRange(r)}
                      className={`px-3 py-1 rounded-full transition cursor-pointer ${
                        timeRange === r
                          ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                <div className="flex items-center p-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-mono">
                  <button
                    onClick={() => setMetricUnit('$')}
                    className={`w-7 h-6 rounded-full flex items-center justify-center transition cursor-pointer ${
                      metricUnit === '$' ? 'bg-[#0f172a] text-white font-bold' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    $
                  </button>
                  <button
                    onClick={() => setMetricUnit('%')}
                    className={`w-7 h-6 rounded-full flex items-center justify-center transition cursor-pointer ${
                      metricUnit === '%' ? 'bg-[#0f172a] text-white font-bold' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    %
                  </button>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-5 pt-4 text-xs font-sans">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0f172a]" />
                <span className="text-slate-600">Enterprise ($100K+)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span className="text-slate-600">Mid-market ($50K+)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <span className="text-slate-600">SMB ($20K+)</span>
              </div>
            </div>

            {/* Stacked Bars Graph */}
            <div className="h-64 flex items-end justify-between gap-3 pt-6 pb-2 px-2">
              {monthlySegments.map((seg, idx) => {
                const total = seg.enterprise + seg.midmarket + seg.smb;
                const entHeight = (seg.enterprise / total) * 100;
                const midHeight = (seg.midmarket / total) * 100;
                const smbHeight = (seg.smb / total) * 100;

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                    <div className="w-full max-w-[48px] flex flex-col justify-end h-[85%] rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 p-0.5">
                      <div
                        style={{ height: `${smbHeight}%` }}
                        className="w-full bg-slate-300 hover:brightness-95 transition rounded-t-sm"
                        title={`SMB: ${seg.smb}`}
                      />
                      <div
                        style={{ height: `${midHeight}%` }}
                        className="w-full bg-blue-500 hover:brightness-110 transition"
                        title={`Mid-Market: ${seg.midmarket}`}
                      />
                      <div
                        style={{ height: `${entHeight}%` }}
                        className="w-full bg-[#0f172a] hover:brightness-125 transition rounded-b-sm"
                        title={`Enterprise: ${seg.enterprise}`}
                      />
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 mt-2 font-medium">
                      {seg.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Enterprise deals contributing 68% of gross revenue</span>
            <span className="text-emerald-600 font-mono font-bold">+28.4% YoY</span>
          </div>
        </div>

        {/* Right 4 Cols: Acquisition Channels */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-[0_10px_35px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Sourcing</span>
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight mt-0.5">
                  Lead Attribution
                </h3>
              </div>
              <PieChart className="w-4 h-4 text-slate-400" />
            </div>

            {/* Donut Chart Visualizer */}
            <div className="my-5 flex items-center justify-center relative">
              <svg className="w-36 h-36 transform -rotate-90">
                <circle cx="72" cy="72" r="54" fill="none" stroke="#f1f5f9" strokeWidth="12" />
                <circle cx="72" cy="72" r="54" fill="none" stroke="#0f172a" strokeWidth="12" strokeDasharray="75 340" strokeDashoffset="0" />
                <circle cx="72" cy="72" r="54" fill="none" stroke="#10b981" strokeWidth="12" strokeDasharray="60 340" strokeDashoffset="-75" />
                <circle cx="72" cy="72" r="54" fill="none" stroke="#f59e0b" strokeWidth="12" strokeDasharray="50 340" strokeDashoffset="-135" />
                <circle cx="72" cy="72" r="54" fill="none" stroke="#6366f1" strokeWidth="12" strokeDasharray="45 340" strokeDashoffset="-185" />
                <circle cx="72" cy="72" r="54" fill="none" stroke="#0284c7" strokeWidth="12" strokeDasharray="40 340" strokeDashoffset="-230" />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight">58</span>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Leads</span>
              </div>
            </div>

            {/* Channel List */}
            <div className="space-y-2 mt-2">
              {leadSources.map((s, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 transition text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="font-semibold text-slate-800">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-500">{s.count} deals</span>
                    <span className="font-mono font-bold text-slate-900 w-8 text-right">{s.pct}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4">
            <span className="text-[11px] text-slate-500 block">Outbound Conversion Velocity</span>
            <div className="text-xl font-extrabold text-slate-900 mt-0.5">+3.2 clients / mo avg</div>
          </div>
        </div>

      </div>
    </div>
  );
};
