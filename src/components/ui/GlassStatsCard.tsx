'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, type LucideIcon } from 'lucide-react';

interface GlassStatsCardProps {
  title: string;
  value: string | number;
  change?: string | number;
  isPositive?: boolean;
  icon: LucideIcon;
  subtitle?: string;
  gradient?: string;
  onClick?: () => void;
}

export const GlassStatsCard: React.FC<GlassStatsCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon: Icon,
  subtitle,
  gradient = 'from-slate-200/50 to-slate-100/20',
  onClick,
}) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      onClick={onClick}
      className={`bg-white border border-slate-900/[0.08] shadow-[0_10px_30px_rgba(15,23,42,0.04)] p-5 rounded-3xl relative overflow-hidden group transition-shadow ${
        onClick ? 'cursor-pointer hover:border-slate-900/15 hover:shadow-[0_16px_40px_rgba(15,23,42,0.07)]' : ''
      }`}
    >
      {/* Subtle Ceramic Ambient Sheen */}
      <div
        className={`absolute -right-8 -top-8 w-32 h-32 rounded-full bg-gradient-to-br ${gradient} blur-2xl opacity-60 group-hover:opacity-90 transition duration-500 pointer-events-none`}
      />

      <div className="relative z-10 space-y-3">
        {/* Top row: Title + Icon */}
        <div className="flex items-center justify-between">
          <p className="text-xs font-mono font-semibold text-[#64748b] uppercase tracking-wider">
            {title}
          </p>
          <div className="w-8 h-8 rounded-xl bg-[#f1f5f9] border border-slate-900/[0.08] flex items-center justify-center text-[#0f172a] group-hover:bg-[#0f172a] group-hover:text-white transition duration-300 shrink-0">
            <Icon className="w-4 h-4" />
          </div>
        </div>

        {/* Middle row: Big Value */}
        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight font-sans tabular-nums">
            {value}
          </h2>
        </div>

        {/* Bottom row: Change percentage & Subtitle */}
        <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-slate-900/[0.06]">
          {change !== undefined ? (
            <p
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold tabular-nums ${
                isPositive
                  ? 'bg-[#ecfdf5] text-[#065f46]'
                  : 'bg-[#fff1f2] text-[#9f1239]'
              }`}
            >
              {isPositive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
              <span>{change}</span>
            </p>
          ) : (
            <span className="text-[#64748b]">Live Metric</span>
          )}

          {subtitle && (
            <span className="text-[11px] text-[#475569] truncate max-w-[150px]">
              {subtitle}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};
