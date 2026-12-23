'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useErp } from '@/lib/store';
import { AstrivixMark } from '@/components/brand/AstrivixMark';
import {
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CreditCard,
  DollarSign,
  FileText,
  FolderKanban,
  History,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Search,
  Shield,
  TrendingUp,
  Users,
  Vault,
} from 'lucide-react';

interface GlassySidebarV5Props {
  activeView: string;
  setActiveView: (view: string) => void;
}

export const GlassySidebarV5: React.FC<GlassySidebarV5Props> = ({
  activeView,
  setActiveView,
}) => {
  const {
    currentUser,
    isFounder,
    leads,
    customers,
    dailyDrops,
    users,
    auditLogs,
    logout,
  } = useErp();

  const [isExpanded, setIsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const pendingReportsCount = dailyDrops.filter((d) => d.reviewStatus !== 'approved').length;

  const handleSelect = (id: string) => {
    setActiveView(id);
  };

  const isItemActive = (id: string) => {
    if (id === 'overview') return activeView === 'overview';
    if (id === 'pipeline') return activeView === 'pipeline' || activeView === 'leads';
    if (id === 'finance') return activeView === 'finance' || activeView === 'invoices';
    if (id === 'projects') return activeView === 'projects' || activeView === 'kanban';
    if (id === 'reports') return activeView === 'reports';
    if (id === 'chat') return activeView === 'chat' || activeView === 'floor';
    if (id === 'supervision') return activeView === 'supervision' || activeView === 'interns';
    return activeView === id;
  };

  const mainNavItems = isFounder
    ? [
        {
          id: 'overview',
          label: 'Management',
          icon: LayoutDashboard,
          badge: null as number | null,
          badgeColor: '',
        },
        {
          id: 'pipeline',
          label: 'Deal Pipeline',
          icon: DollarSign,
          badge: leads.length > 0 ? leads.length : null,
          badgeColor: 'bg-[#f1f5f9] text-[#0f172a] border border-slate-900/[0.08]',
        },
        {
          id: 'customers',
          label: 'Customers',
          icon: Users,
          badge: customers.length > 0 ? customers.length : null,
          badgeColor: 'bg-[#f1f5f9] text-[#0f172a] border border-slate-900/[0.08]',
        },
        {
          id: 'finance',
          label: 'Invoices & Balance',
          icon: CreditCard,
          badge: null as number | null,
          badgeColor: '',
        },
        {
          id: 'growth',
          label: 'Growth & Campaigns',
          icon: TrendingUp,
          badge: null as number | null,
          badgeColor: '',
        },
        {
          id: 'schedule',
          label: 'Schedule',
          icon: Calendar,
          badge: null as number | null,
          badgeColor: '',
        },
      ]
    : [];

  const workspaceNavItems = isFounder
    ? [
        {
          id: 'supervision',
          label: 'Team & Supervision',
          icon: Shield,
          badge: users.length > 0 ? users.length : null,
          badgeColor: 'bg-[#f1f5f9] text-[#0f172a] border border-slate-900/[0.08]',
          dot: false,
        },
        {
          id: 'reports',
          label: 'Daily Reports',
          icon: FileText,
          badge: pendingReportsCount > 0 ? pendingReportsCount : null,
          badgeColor: 'badge-amber',
          dot: pendingReportsCount > 0,
        },
        {
          id: 'chat',
          label: 'Team Chat',
          icon: MessageSquare,
          badge: null as number | null,
          badgeColor: '',
          dot: false,
        },
        {
          id: 'projects',
          label: 'Projects Kanban',
          icon: FolderKanban,
          badge: null as number | null,
          badgeColor: '',
          dot: false,
        },
        {
          id: 'vault',
          label: 'Asset Vault',
          icon: Vault,
          badge: null as number | null,
          badgeColor: '',
          dot: false,
        },
        {
          id: 'announcements',
          label: 'Directives',
          icon: Bell,
          badge: null as number | null,
          badgeColor: '',
          dot: false,
        },
        {
          id: 'audit',
          label: 'Audit Log',
          icon: History,
          badge: auditLogs.length > 0 ? auditLogs.length : null,
          badgeColor: 'bg-[#f1f5f9] text-[#0f172a] border border-slate-900/[0.08]',
          dot: false,
        },
      ]
    : [
        {
          id: 'supervision',
          label: 'Staff Workspace',
          icon: Shield,
          badge: null as number | null,
          badgeColor: '',
          dot: false,
        },
      ];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredMain = normalizedQuery
    ? mainNavItems.filter((i) => i.label.toLowerCase().includes(normalizedQuery))
    : mainNavItems;
  const filteredWorkspace = normalizedQuery
    ? workspaceNavItems.filter((i) => i.label.toLowerCase().includes(normalizedQuery))
    : workspaceNavItems;

  const sprintColors = ['bg-[#065f46]', 'bg-[#92400e]', 'bg-[#1e40af]', 'bg-[#0f172a]'];
  const clientSprints = isFounder
    ? customers.map((c, idx) => ({
        name: c.company || c.name,
        dotColor: sprintColors[idx % sprintColors.length],
      }))
    : [];

  const initials = (currentUser.name || 'AX')
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.aside
      initial={false}
      animate={{ width: isExpanded ? 276 : 76 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      className="fixed left-3 sm:left-4 top-4 bottom-4 z-50 flex flex-col justify-between p-3.5 select-none text-[#0f172a] rounded-[28px] bg-[#ffffff] border border-slate-900/[0.08] shadow-[0_15px_45px_rgba(15,23,42,0.06)]"
    >
      {/* Collapse/Expand Toggle */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-6 h-6 rounded-full bg-[#0f172a] text-white shadow-md flex items-center justify-center font-bold absolute -right-3 top-6 hover:scale-110 active:scale-95 transition cursor-pointer z-20 border border-white"
        aria-label={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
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
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="w-full flex items-center gap-3 px-0.5 py-1 cursor-pointer group text-left"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#0f172a] flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition">
            <AstrivixMark variant="mark" tone="obsidian" size={22} />
          </div>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden"
              >
                <AstrivixMark
                  variant="wordmark"
                  tone="ceramic"
                  size={28}
                  descriptor={isFounder ? 'EXECUTIVE ERP' : 'STAFF WORKSPACE'}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </button>

        {/* Nav Filter (Founder) */}
        {isFounder && (
          <div className="px-0.5">
            {isExpanded ? (
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter modules..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] text-xs text-[#0f172a] placeholder-[#64748b] focus:outline-none focus:border-[#0f172a]"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsExpanded(true)}
                className="w-11 h-11 mx-auto rounded-2xl bg-[#f8fafc] hover:bg-[#f1f5f9] border border-slate-900/[0.08] flex items-center justify-center text-[#64748b] hover:text-[#0f172a] transition cursor-pointer"
                title="Expand & Filter"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <div className="h-px w-full bg-slate-900/[0.06]" />

        {/* Management Nav (Founder Only) */}
        {isFounder && filteredMain.length > 0 && (
          <>
            <div className="space-y-1">
              {isExpanded && (
                <div className="text-[10px] font-mono font-bold text-[#64748b] px-3 tracking-wider uppercase mb-1">
                  Management
                </div>
              )}

              {filteredMain.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item.id);
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center ${
                      isExpanded ? 'justify-between px-3 py-2.5' : 'justify-center py-2'
                    } rounded-2xl text-xs transition group cursor-pointer relative ${
                      active
                        ? 'bg-[#0f172a] text-white font-semibold shadow-sm'
                        : 'text-[#475569] hover:text-[#0f172a] hover:bg-[#f1f5f9]'
                    }`}
                    title={!isExpanded ? item.label : undefined}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      {isExpanded && (
                        <span className="truncate text-xs font-semibold tracking-tight">
                          {item.label}
                        </span>
                      )}
                    </div>

                    {isExpanded && item.badge !== null && (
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

            <div className="h-px w-full bg-slate-900/[0.06]" />
          </>
        )}

        {/* Workspace & Team Nav */}
        <div className="space-y-1">
          {isExpanded && (
            <div className="text-[10px] font-mono font-bold text-[#64748b] px-3 tracking-wider uppercase mb-1">
              Workspace &amp; Team
            </div>
          )}

          {filteredWorkspace.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.id);
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center ${
                  isExpanded ? 'justify-between px-3 py-2.5' : 'justify-center py-2'
                } rounded-2xl text-xs transition group cursor-pointer relative ${
                  active
                    ? 'bg-[#0f172a] text-white font-semibold shadow-sm'
                    : 'text-[#475569] hover:text-[#0f172a] hover:bg-[#f1f5f9]'
                }`}
                title={!isExpanded ? item.label : undefined}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0">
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
                    {item.dot && <span className="w-2 h-2 rounded-full bg-[#92400e]" />}
                    {item.badge !== null && (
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

        {/* Active Client Sprints (Founder Only) */}
        {isExpanded && isFounder && clientSprints.length > 0 && (
          <div className="pt-2">
            <div className="text-[10px] font-mono font-bold text-[#64748b] px-3 tracking-wider uppercase mb-1.5">
              Active Retainers
            </div>
            <div className="space-y-1">
              {clientSprints.map((s, idx) => (
                <button
                  type="button"
                  key={`${s.name}-${idx}`}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs text-[#475569] hover:text-[#0f172a] hover:bg-[#f8fafc] transition cursor-pointer text-left"
                  onClick={() => handleSelect('customers')}
                >
                  <span className={`w-2 h-2 rounded-full ${s.dotColor}`} />
                  <span className="truncate text-xs font-medium">{s.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Authenticated Session Card (NO passwordless persona switcher) */}
      <div className="pt-3 border-t border-slate-900/[0.06]">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowUserDropdown((prev) => !prev)}
            className={`w-full flex items-center ${
              isExpanded ? 'justify-between p-2' : 'justify-center p-1'
            } rounded-2xl bg-[#f8fafc] hover:bg-[#f1f5f9] border border-slate-900/[0.08] transition cursor-pointer`}
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-full bg-[#0f172a] text-white flex items-center justify-center font-mono font-bold text-xs">
                  {initials || 'AX'}
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-[#065f46] border-2 border-white absolute bottom-0 right-0" />
              </div>

              {isExpanded && (
                <div className="overflow-hidden text-left">
                  <div className="text-xs font-bold text-[#0f172a] truncate leading-tight">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-[#64748b] font-mono truncate leading-tight mt-0.5">
                    {currentUser.employeeId} · {currentUser.designation}
                  </div>
                </div>
              )}
            </div>

            {isExpanded && <ChevronsUpDown className="w-3.5 h-3.5 text-[#64748b] shrink-0" />}
          </button>

          <AnimatePresence>
            {showUserDropdown && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className={`absolute ${
                  isExpanded ? 'left-0 right-0' : 'left-20 w-64'
                } bottom-14 z-[100] bg-[#ffffff] border border-slate-900/[0.1] p-3 rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.12)] space-y-2`}
              >
                <div className="px-1 pb-2 border-b border-slate-900/[0.06] space-y-0.5">
                  <div className="text-[10px] font-mono text-[#64748b] uppercase font-bold tracking-wider flex items-center justify-between">
                    <span>Authenticated Session</span>
                    <Lock className="w-3 h-3 text-[#065f46]" />
                  </div>
                  <div className="text-xs font-bold text-[#0f172a] truncate pt-1">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] font-mono text-[#64748b] truncate">
                    {currentUser.employeeId} · {currentUser.email || currentUser.department}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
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
    </motion.aside>
  );
};
