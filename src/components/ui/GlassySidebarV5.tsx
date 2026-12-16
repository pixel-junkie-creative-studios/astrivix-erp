'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useErp } from '@/lib/store';
import {
  LayoutDashboard,
  Users,
  FileText,
  MessageSquare,
  Bot,
  Megaphone,
  ChevronLeft,
  ChevronRight,
  Search,
  CheckCircle2,
  Clock,
  LogOut,
  Sparkles,
  Shield,
  Layers,
  Flame,
  Zap,
  DollarSign,
  ChevronDown,
  ChevronsUpDown,
  Calendar,
  BarChart3,
  TrendingUp,
  FolderKanban,
  CreditCard,
  Presentation,
  History,
} from 'lucide-react';

interface GlassySidebarV5Props {
  activeView: string;
  setActiveView: (view: string) => void;
  onOpenCredentials?: () => void;
}

export const GlassySidebarV5: React.FC<GlassySidebarV5Props> = ({
  activeView,
  setActiveView,
  onOpenCredentials,
}) => {
  const { currentUser, isCoFounder, leads, customers, dailyDrops, users, auditLogs, switchUser, logout } = useErp();
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const isFounder = isCoFounder || currentUser.role === 'founder' || currentUser.id === 'user-romy' || currentUser.id === 'user-akshay';
  const isRestrictedStaff =
    currentUser.role === 'intern' ||
    currentUser.role === 'marketing_exec' ||
    currentUser.role === 'marketer';
  const pendingReportsCount = dailyDrops.filter((d) => d.reviewStatus !== 'approved').length;

  const handleSelect = (id: string) => {
    setActiveView(id);
  };

  const isItemActive = (id: string) => {
    if (id === 'overview') return ['overview', 'god-mode', 'akshay-bdm', 'romy-ops', 'dashboard'].includes(activeView);
    if (id === 'pipeline') return activeView === 'pipeline' || activeView === 'leads';
    if (id === 'customers') return activeView === 'customers';
    if (id === 'schedule') return activeView === 'schedule';
    if (id === 'finance') return activeView === 'finance' || activeView === 'invoices';
    if (id === 'growth') return activeView === 'growth';
    if (id === 'projects') return activeView === 'projects' || activeView === 'kanban';
    if (id === 'astrodeck') return activeView === 'astrodeck' || activeView === 'memedeck';
    if (id === 'reports') return activeView === 'reports' || activeView === 'daily-drop';
    if (id === 'chat') return activeView === 'chat' || activeView === 'floor';
    if (id === 'astrixx') return activeView === 'astrixx' || activeView === 'content-lab' || activeView === 'jithin-marketing';
    if (id === 'announcements') return activeView === 'announcements';
    if (id === 'supervision') return activeView === 'supervision' || activeView === 'interns';
    if (id === 'audit') return activeView === 'audit';
    return activeView === id;
  };

  const mainNavItems = [
    {
      id: 'overview',
      label: 'Management',
      icon: LayoutDashboard,
      badge: null,
      dot: false,
    },
    {
      id: 'pipeline',
      label: 'Deal Pipeline',
      icon: DollarSign,
      badge: leads.length,
      badgeColor: 'bg-slate-100 text-slate-800 border border-slate-200',
      dot: false,
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: Users,
      badge: null,
      dot: false,
    },
    {
      id: 'finance',
      label: 'Invoices & Balance',
      icon: CreditCard,
      badge: null,
      dot: false,
    },
    {
      id: 'schedule',
      label: 'Schedule',
      icon: Calendar,
      badge: null,
      dot: false,
    },
  ];

  const workspaceNavItems = [
    {
      id: 'chat',
      label: 'Team Chat',
      icon: MessageSquare,
      badge: 3,
      badgeColor: 'bg-rose-50 text-rose-600 border border-rose-200',
      dot: true,
      dotColor: 'bg-rose-500',
    },
    {
      id: 'supervision',
      label: 'Interns & Supervision',
      icon: Shield,
      badge: users.length,
      badgeColor: 'bg-slate-100 text-slate-800 border border-slate-200',
      dot: false,
    },
    {
      id: 'reports',
      label: isFounder ? "Daily Reports" : "Submit Daily Report",
      icon: FileText,
      badge: pendingReportsCount > 0 ? pendingReportsCount : null,
      badgeColor: 'bg-amber-50 text-amber-700 border border-amber-200',
      dot: pendingReportsCount > 0,
      dotColor: 'bg-amber-500',
    },
    ...(isFounder && !isRestrictedStaff
      ? [
          {
            id: 'audit',
            label: 'Audit Log',
            icon: History,
            badge: auditLogs.length > 0 ? auditLogs.length : null,
            badgeColor: 'bg-slate-100 text-slate-800 border border-slate-200',
            dot: false,
          },
        ]
      : []),
  ];

  const sprintColors = ['bg-emerald-500', 'bg-amber-500', 'bg-blue-500', 'bg-indigo-500'];
  const clientSprints = customers.map((c, idx) => ({
    name: c.company || c.name,
    dotColor: sprintColors[idx % sprintColors.length],
  }));

  return (
    <motion.aside
      initial={false}
      animate={{ width: isExpanded ? 280 : 76 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      className="fixed left-3 sm:left-4 top-4 bottom-4 z-50 flex flex-col justify-between p-3.5 select-none text-slate-900 rounded-[32px] bg-white border border-slate-200/80 shadow-[0_15px_45px_rgba(15,23,42,0.06)]"
    >
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-6 h-6 rounded-full bg-[#0f172a] text-white shadow-md flex items-center justify-center font-bold absolute -right-3 top-6 hover:scale-110 active:scale-95 transition cursor-pointer z-20 border border-white"
        title={isExpanded ? 'Collapse' : 'Expand'}
      >
        {isExpanded ? (
          <ChevronLeft className="w-3.5 h-3.5 text-white stroke-[2.5]" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-white stroke-[2.5]" />
        )}
      </button>

      {/* Top Section */}
      <div className="space-y-4 overflow-y-auto no-scrollbar">
        {/* Brand Header */}
        <div
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-3 px-1 py-1 cursor-pointer group"
        >
          
          <div className="w-10 h-10 rounded-2xl bg-[#0f172a] flex items-center justify-center p-2 shrink-0 shadow-sm group-hover:scale-105 transition">
            <img
              src="/astrivix-logo.png"
              alt="Astrixx"
              className="w-full h-full object-contain filter drop-shadow"
            />
          </div>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="whitespace-nowrap overflow-hidden"
              >
                <div className="font-extrabold text-base text-slate-900 tracking-tight leading-none flex items-center gap-1.5">
                  Astrixx
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono font-bold border border-slate-200">
                    CRM
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 font-sans mt-0.5 leading-none">
                  Sales &amp; Growth Studio
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        
        <div className="px-0.5">
          {isExpanded ? (
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-11 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 font-sans shadow-inner"
              />
              <span className="absolute right-2.5 text-[9px] font-mono text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                ⌘K
              </span>
            </div>
          ) : (
            <button
              onClick={() => setIsExpanded(true)}
              className="w-11 h-11 mx-auto rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 transition cursor-pointer"
              title="Search (⌘K)"
            >
              <Search className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="h-px w-full bg-slate-100" />

        {!isRestrictedStaff && (
          <div className="space-y-1">
            {isExpanded && (
              <div className="text-[10px] font-mono font-bold text-slate-400 px-3 tracking-wider uppercase mb-1">
                Management
              </div>
            )}

            {mainNavItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.id);

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center ${
                  isExpanded ? 'justify-between px-3 py-2.5' : 'justify-center py-2'
                } rounded-2xl text-xs transition group cursor-pointer relative ${
                  active
                    ? 'bg-[#0f172a] text-white font-semibold shadow-md'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
                title={!isExpanded ? item.label : undefined}
              >
                {/* Icon & Label */}
                <div className="flex items-center gap-3 overflow-hidden">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${
                      active && !isExpanded
                        ? 'bg-white/20 text-white'
                        : active
                        ? 'text-white'
                        : 'text-slate-500 group-hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  {isExpanded && (
                    <span className="truncate text-xs font-semibold tracking-tight">
                      {item.label}
                    </span>
                  )}
                </div>

                {/* Badges */}
                {isExpanded && item.badge && (
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      active ? 'bg-white/20 text-white' : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
          </div>
        )}

        <div className="h-px w-full bg-slate-100" />

        {/* Category: WORKSPACE & TEAM */}
        <div className="space-y-1">
          {isExpanded && (
            <div className="text-[10px] font-mono font-bold text-slate-400 px-3 tracking-wider uppercase mb-1">
              Workspace &amp; Team
            </div>
          )}

          {(isRestrictedStaff
            ? workspaceNavItems.filter((item) => item.id === 'supervision')
            : workspaceNavItems
          ).map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.id);

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center ${
                  isExpanded ? 'justify-between px-3 py-2.5' : 'justify-center py-2'
                } rounded-2xl text-xs transition group cursor-pointer relative ${
                  active
                    ? 'bg-[#0f172a] text-white font-semibold shadow-md'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
                title={!isExpanded ? item.label : undefined}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${
                      active && !isExpanded
                        ? 'bg-white/20 text-white'
                        : active
                        ? 'text-white'
                        : 'text-slate-500 group-hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  {isExpanded && (
                    <span className="truncate text-xs font-semibold tracking-tight">
                      {item.label}
                    </span>
                  )}
                </div>

                {isExpanded && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.dot && (
                      <span className={`w-2 h-2 rounded-full ${item.dotColor || 'bg-rose-500'}`} />
                    )}
                    {item.badge && (
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                          active ? 'bg-white/20 text-white' : item.badgeColor
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Client Sprints */}
        {isExpanded && !isRestrictedStaff && (
          <div className="pt-2">
            <div className="text-[10px] font-mono font-bold text-slate-400 px-3 tracking-wider uppercase mb-1.5">
              Active Sprints
            </div>
            <div className="space-y-1">
              {clientSprints.map((s, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition cursor-pointer"
                  onClick={() => handleSelect('pipeline')}
                >
                  <span className={`w-2 h-2 rounded-full ${s.dotColor}`} />
                  <span className="truncate text-xs font-medium">{s.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom User Card & 100% Solid Persona Dropdown */}
      <div className="pt-3 border-t border-slate-100">
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className={`w-full flex items-center ${
              isExpanded ? 'justify-between p-2' : 'justify-center p-1'
            } rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition cursor-pointer shadow-sm`}
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-full bg-[#0f172a] text-white flex items-center justify-center font-mono font-bold text-xs">
                  {currentUser.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white absolute bottom-0 right-0 shadow-sm" />
              </div>

              {isExpanded && (
                <div className="overflow-hidden text-left">
                  <div className="text-xs font-bold text-slate-900 truncate leading-tight">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate leading-tight mt-0.5">
                    {currentUser.designation}
                  </div>
                </div>
              )}
            </div>

            {isExpanded && (
              <ChevronsUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
          </button>

          {/* User Persona Switcher Dropdown */}
          <AnimatePresence>
            {showUserDropdown && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className={`absolute ${
                  isExpanded ? 'left-0 right-0' : 'left-20 w-64'
                } bottom-14 z-[100] bg-white border border-slate-200 p-2.5 rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.18)] space-y-1.5`}
              >
                <div className="px-2 py-1 text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <span>{isRestrictedStaff ? 'Active Session' : 'Switch Active Persona'}</span>
                  <span className="text-[9px] text-slate-700 font-semibold">Astrixx Core</span>
                </div>

                {!isRestrictedStaff && users.map((u) => {
                  const isActive = u.id === currentUser.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        switchUser(u.id);
                        setShowUserDropdown(false);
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
    </motion.aside>
  );
};
