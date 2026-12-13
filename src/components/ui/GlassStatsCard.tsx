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
  gradient = 'from-emerald-500/10 to-teal-500/5',
  onClick,
}) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      onClick={onClick}
      className={`glass-card p-5 rounded-3xl relative overflow-hidden group cursor-pointer ${
        onClick ? 'hover:border-white/25' : ''
      }`}
    >
      {/* Soft Ambient Radial Glow */}
      <div className={`absolute -right-8 -top-8 w-32 h-32 rounded-full bg-gradient-to-br ${gradient} blur-2xl opacity-60 group-hover:opacity-100 transition duration-500 pointer-events-none`} />

      <div className="relative z-10 space-y-3">
        {/* Top row: Title + Icon */}
        <div className="flex items-center justify-between">
          <p className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
            {title}
          </p>
          <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 group-hover:text-emerald-400 group-hover:scale-110 transition duration-300 shrink-0">
            <Icon className="w-4 h-4" />
          </div>
        </div>

        {/* Middle row: Big Value */}
        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-sans">
            {value}
          </h2>
        </div>

        {/* Bottom row: Change percentage & Subtitle */}
        <div className="flex items-center justify-between text-xs font-mono pt-1 border-t border-white/[0.04]">
          {change !== undefined ? (
            <p
              className={`flex items-center gap-1 font-bold ${
                isPositive ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              <span>{change}</span>
            </p>
          ) : (
            <span className="text-zinc-500">Live Metric</span>
          )}

          {subtitle && (
            <span className="text-[11px] text-zinc-400 truncate max-w-[150px]">
              {subtitle}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};
