'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useErp } from '@/lib/store';
import {
  Lock,
  Bell,
  Search,
  LogOut,
  Sparkles,
  MessageSquare,
  Video,
  Sun,
  Calendar,
} from 'lucide-react';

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
  const { currentUser, users, switchUser, logout } = useErp();
  const [showPersonaMenu, setShowPersonaMenu] = useState(false);
  const [timeframe, setTimeframe] = useState<'Day' | 'Week' | 'Month' | 'Year'>('Month');

  const isRestrictedStaff =
    currentUser.role === 'intern' ||
    currentUser.role === 'marketing_exec' ||
    currentUser.role === 'marketer';

  const navTabs = isRestrictedStaff
    ? [{ id: 'supervision', label: 'Staff Workspace' }]
    : [
        { id: 'overview', label: 'Management' },
        { id: 'pipeline', label: 'Deal Pipeline' },
        { id: 'customers', label: 'Customers' },
        { id: 'finance', label: 'Invoices' },
        { id: 'schedule', label: 'Schedule' },
        { id: 'supervision', label: 'Interns & Team' },
        { id: 'chat', label: 'Team Chat', badge: 3 },
      ];

  const currentTabNormalized =
    activeTab === 'god-mode' || activeTab === 'dashboard'
      ? 'overview'
      : activeTab === 'leads'
      ? 'pipeline'
      : activeTab === 'invoices'
      ? 'finance'
      : activeTab === 'kanban'
      ? 'projects'
      : activeTab === 'memedeck'
      ? 'astrodeck'
      : activeTab === 'interns'
      ? 'supervision'
      : activeTab;

  const initials = currentUser.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="relative z-30 w-full flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-200/80">
      
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center p-2 shadow-sm">
            <img
              src="/astrivix-logo.png"
              alt="Astrixx"
              className="w-full h-full object-contain filter drop-shadow"
            />
          </div>
          <span className="font-extrabold text-xl text-slate-900 tracking-tight">
            Management
          </span>
        </div>

        
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs text-slate-700 shadow-sm font-medium">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>

        
        <div className="hidden lg:flex items-center p-0.5 rounded-full bg-slate-100 border border-slate-200">
          {(['Day', 'Week', 'Month', 'Year'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                timeframe === tf
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      
      <nav className="flex items-center bg-slate-100 border border-slate-200 p-1 rounded-full relative overflow-x-auto no-scrollbar shadow-inner">
        {navTabs.map((tab) => {
          const isActive = currentTabNormalized === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-tight transition-all duration-200 cursor-pointer z-10 select-none flex items-center gap-1.5 shrink-0 ${
                isActive ? 'text-white font-bold' : 'text-slate-600 hover:text-slate-900'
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
              {tab.badge && !isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: Search, Weather/Time, Notifications & User Avatar */}
      <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto">
        {/* Quick Search */}
        <button
          onClick={onOpenSearch}
          className="w-9 h-9 rounded-full bg-white hover:bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 transition cursor-pointer shadow-sm"
          title="Search (⌘K)"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setActiveTab('announcements')}
            className="w-9 h-9 rounded-full bg-white hover:bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 transition cursor-pointer shadow-sm"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>
          <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5 ring-2 ring-white" />
        </div>

        {/* User Avatar & Persona Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowPersonaMenu(!showPersonaMenu)}
            className="w-9 h-9 rounded-full bg-[#0f172a] text-white flex items-center justify-center font-bold text-xs shadow-sm hover:scale-105 active:scale-95 transition cursor-pointer select-none"
            title={`${currentUser.name} (${currentUser.designation})`}
          >
            {initials}
          </button>

          {/* Persona Switcher Dropdown */}
          <AnimatePresence>
            {showPersonaMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                className="absolute right-0 top-12 w-64 bg-white border border-slate-200 p-2.5 rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.18)] z-[100] space-y-1.5 text-left"
              >
                <div className="px-2 py-1 text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <span>{isRestrictedStaff ? 'Active Session' : 'Switch Team Persona'}</span>
                  <span className="text-[9px] text-slate-700 font-semibold">Astrixx ERP</span>
                </div>

                {!isRestrictedStaff && users.map((u) => {
                  const isActive = u.id === currentUser.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        switchUser(u.id);
                        setShowPersonaMenu(false);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-xs transition cursor-pointer text-left ${
                        isActive
                          ? 'bg-slate-900 text-white font-bold'
                          : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isActive ? 'bg-emerald-400' : 'bg-slate-300'
                          }`}
                        />
                        <div className="truncate">
                          <div className="font-semibold">{u.name}</div>
                          <div className={`text-[10px] font-mono ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                            {u.designation}
                          </div>
                        </div>
                      </div>
                      {isActive && (
                        <span className="text-[9px] font-mono bg-white/20 text-white px-1.5 py-0.5 rounded">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}

                <div className="h-px bg-slate-100 my-1.5" />

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-xs text-rose-600 hover:bg-rose-50 transition cursor-pointer font-semibold"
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
