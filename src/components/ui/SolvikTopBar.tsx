'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useErp } from '@/lib/store';
import { AstrivixMark } from '@/components/brand/AstrivixMark';
import { Bell, Calendar, Lock, LogOut, Search } from 'lucide-react';

interface SolvikTopBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSearch?: () => void;
}

export const SolvikTopBar: React.FC<SolvikTopBarProps> = ({
  activeTab,
  setActiveTab,
  onOpenSearch,
}) => {
  const { currentUser, isFounder, dailyDrops, logout } = useErp();
  const [showSessionMenu, setShowSessionMenu] = useState(false);

  const pendingReportsCount = dailyDrops.filter((d) => d.reviewStatus !== 'approved').length;

  const navTabs = isFounder
    ? [
        { id: 'overview', label: 'Management' },
        { id: 'pipeline', label: 'Deal Pipeline' },
        { id: 'customers', label: 'Customers' },
        { id: 'finance', label: 'Invoices' },
        { id: 'schedule', label: 'Schedule' },
        { id: 'supervision', label: 'Team & Interns' },
        { id: 'chat', label: 'Team Chat', hasDot: pendingReportsCount > 0 },
      ]
    : [{ id: 'supervision', label: 'Staff Workspace' }];

  const currentTabNormalized = !isFounder
    ? 'supervision'
    : activeTab === 'leads'
    ? 'pipeline'
    : activeTab === 'invoices'
    ? 'finance'
    : activeTab === 'kanban'
    ? 'projects'
    : activeTab === 'interns'
    ? 'supervision'
    : activeTab;

  const initials = (currentUser.name || 'AX')
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="relative z-30 w-full flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-900/[0.08]">
      <div className="flex items-center gap-3.5 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#0f172a] flex items-center justify-center shadow-sm shrink-0">
            <AstrivixMark variant="mark" tone="obsidian" size={20} />
          </div>
          <div>
            <span className="font-extrabold text-lg sm:text-xl text-[#0f172a] tracking-tight block leading-none">
              {isFounder ? 'Management' : 'Staff Workspace'}
            </span>
            <span className="text-[10px] font-mono text-[#64748b] uppercase tracking-wider">
              Astrivix Corp. · {currentUser.employeeId}
            </span>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ffffff] border border-slate-900/[0.08] text-xs text-[#475569] shadow-sm font-medium">
          <Calendar className="w-3.5 h-3.5 text-[#64748b]" />
          <span className="font-mono text-[11px]">
            {new Date().toISOString().slice(0, 10)} UTC
          </span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav className="flex items-center bg-[#f1f5f9] border border-slate-900/[0.08] p-1 rounded-full relative overflow-x-auto no-scrollbar">
        {navTabs.map((tab) => {
          const isActive = currentTabNormalized === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-tight transition-all duration-200 cursor-pointer z-10 select-none flex items-center gap-1.5 shrink-0 ${
                isActive ? 'text-white font-bold' : 'text-[#475569] hover:text-[#0f172a]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-ceramic-tab-pill"
                  transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                  className="absolute inset-0 bg-[#0f172a] rounded-full shadow-sm z-[-1]"
                />
              )}
              <span>{tab.label}</span>
              {'hasDot' in tab && tab.hasDot && !isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#92400e] shrink-0" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right Utilities & Session Menu */}
      <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto">
        {isFounder && onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-9 h-9 rounded-full bg-[#ffffff] hover:bg-[#f1f5f9] border border-slate-900/[0.08] flex items-center justify-center text-[#64748b] hover:text-[#0f172a] transition cursor-pointer shadow-sm"
            title="Open Deal Pipeline"
            aria-label="Search Pipeline"
          >
            <Search className="w-4 h-4" />
          </button>
        )}

        {isFounder && (
          <button
            type="button"
            onClick={() => setActiveTab('announcements')}
            className="relative w-9 h-9 rounded-full bg-[#ffffff] hover:bg-[#f1f5f9] border border-slate-900/[0.08] flex items-center justify-center text-[#64748b] hover:text-[#0f172a] transition cursor-pointer shadow-sm"
            title="Directives & Alerts"
            aria-label="Directives"
          >
            <Bell className="w-4 h-4" />
            {pendingReportsCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#92400e] absolute top-1.5 right-1.5 ring-2 ring-white" />
            )}
          </button>
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowSessionMenu((prev) => !prev)}
            className="w-9 h-9 rounded-full bg-[#0f172a] text-white flex items-center justify-center font-bold text-xs shadow-sm hover:scale-105 active:scale-95 transition cursor-pointer select-none font-mono"
            title={`${currentUser.name} (${currentUser.employeeId})`}
            aria-label="Session Menu"
          >
            {initials || 'AX'}
          </button>

          <AnimatePresence>
            {showSessionMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="absolute right-0 top-12 w-64 bg-[#ffffff] border border-slate-900/[0.1] p-3 rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.12)] z-[100] space-y-2 text-left"
              >
                <div className="px-1 pb-2 border-b border-slate-900/[0.06] space-y-0.5">
                  <div className="text-[10px] font-mono text-[#64748b] uppercase font-bold tracking-wider flex items-center justify-between">
                    <span>Active Session</span>
                    <Lock className="w-3 h-3 text-[#065f46]" />
                  </div>
                  <div className="text-xs font-bold text-[#0f172a] truncate pt-1">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] font-mono text-[#64748b] truncate">
                    {currentUser.employeeId} · {currentUser.designation}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowSessionMenu(false);
                    void logout();
                  }}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-xs text-[#9f1239] hover:bg-[#fff1f2] transition cursor-pointer font-semibold"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
