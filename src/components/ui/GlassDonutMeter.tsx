'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface GlassDonutMeterProps {
  title: string;
  percentage: number;
  label: string;
  sublabel?: string;
  breakdown?: { name: string; value: string; color: string }[];
}

export const GlassDonutMeter: React.FC<GlassDonutMeterProps> = ({
  title,
  percentage,
  label,
  sublabel,
  breakdown = [
    { name: 'High-Ticket Sprints', value: '45.2%', color: 'bg-emerald-700' },
    { name: 'Retainer Clients', value: '38.8%', color: 'bg-blue-700' },
    { name: 'Discovery Audits', value: '16.0%', color: 'bg-slate-400' },
  ],
}) => {
  const clampedPercentage = Math.max(0, Math.min(100, percentage));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedPercentage / 100) * circumference;

  return (
    <div className="bg-white border border-slate-900/[0.08] shadow-[0_10px_30px_rgba(15,23,42,0.04)] p-5 rounded-3xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-2.5">
        <h4 className="text-xs font-mono font-bold text-[#475569] uppercase tracking-wider">
          {title}
        </h4>
        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#ecfdf5] text-[#065f46] border border-emerald-900/10 font-bold">
          Verified SLA
        </span>
      </div>

      <div className="flex items-center justify-around gap-4 pt-1">
        {/* SVG Circular Donut Ring */}
        <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            {/* Background ring */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="rgba(15, 23, 42, 0.08)"
              strokeWidth="9"
              fill="transparent"
            />
            {/* Progress ring */}
            <motion.circle
              cx="50"
              cy="50"
              r={radius}
              stroke="#0f172a"
              strokeWidth="9"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.0, ease: 'easeOut' }}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Centered percentage number */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xl font-extrabold text-[#0f172a] font-mono tracking-tight tabular-nums">
              {percentage}%
            </span>
            <span className="text-[9px] text-[#64748b] font-mono leading-none">
              {label}
            </span>
          </div>
        </div>

        {/* Legend Breakdown items */}
        <div className="space-y-2 flex-1">
          {breakdown.map((item, i) => (
            <div key={i} className="flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${item.color}`} />
                <span className="text-[#475569] truncate max-w-[110px]">{item.name}</span>
              </div>
              <span className="text-[#0f172a] font-bold tabular-nums">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {sublabel && (
        <div className="text-[10px] text-[#64748b] font-mono text-center pt-2 border-t border-slate-900/[0.06]">
          {sublabel}
        </div>
      )}
    </div>
  );
};
