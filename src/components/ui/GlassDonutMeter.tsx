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
    { name: 'High-Ticket Sprints', value: '45.2%', color: 'bg-emerald-400' },
    { name: 'Retainer Clients', value: '38.8%', color: 'bg-sky-400' },
    { name: 'Discovery Audits', value: '16.0%', color: 'bg-zinc-500' },
  ],
}) => {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="glass-card p-5 rounded-3xl space-y-4">
      <div className="flex items-center justify-between border-b border-white/5 pb-2">
        <h4 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider">
          {title}
        </h4>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold">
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
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="9"
              fill="transparent"
            />
            {/* Progress ring */}
            <motion.circle
              cx="50"
              cy="50"
              r={radius}
              stroke="#34d399"
              strokeWidth="9"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Centered percentage number */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xl font-extrabold text-white font-mono tracking-tight">
              {percentage}%
            </span>
            <span className="text-[9px] text-zinc-400 font-mono leading-none">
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
                <span className="text-zinc-400 truncate max-w-[110px]">{item.name}</span>
              </div>
              <span className="text-white font-bold">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {sublabel && (
        <div className="text-[10px] text-zinc-500 font-mono text-center pt-1 border-t border-white/[0.04]">
          {sublabel}
        </div>
      )}
    </div>
  );
};
