'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useErp } from '@/lib/store';
import { SalesOverviewView } from './SalesOverviewView';
import { SalesPipelineKanban } from './SalesPipelineKanban';
import { SalesCustomersView } from './SalesCustomersView';
import { SalesScheduleView } from './SalesScheduleView';
import { CodeXRFinanceView } from './CodeXRFinanceView';
import { SalesGrowthView } from './SalesGrowthView';
import { GlassDirectivesBoard } from './GlassDirectivesBoard';
import { CollaborationFloor } from '../CollaborationFloor';
import {
  Users,
  DollarSign,
  FileText,
  Clock,
  Sparkles,
  ArrowUpRight,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  MessageSquare,
  Building2,
  Calendar,
  Layers,
  Flame,
  Plus,
  Shield,
  Phone,
  Mail,
  ChevronRight,
  Check,
  CheckCheck,
  Eye,
  SlidersHorizontal,
  Bookmark,
  Share2,
} from 'lucide-react';

interface AdminDashboardV2Props {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const AdminDashboardV2: React.FC<AdminDashboardV2Props> = ({
  currentTab,
  setCurrentTab,
}) => {
  const {
    currentUser,
    leads,
    addLead,
    updateLeadStatus,
    dailyDrops,
    submitDailyDrop,
    reviewDailyDrop,
  } = useErp();

  // Role permissions: Jithin can view and upload leads, but CANNOT approve or undo deals
  const isRestrictedStaff = currentUser.id === 'user-jithin' || currentUser.role === 'marketer';
  const canManageDealApproval = !isRestrictedStaff;

  // Jithin daily report form state
  const [reportWins, setReportWins] = useState('');
  const [reportHours, setReportHours] = useState('10:00 AM – 4:30 PM');
  const [reportLeadsCount, setReportLeadsCount] = useState<number>(0);
  const [reportBlockers, setReportBlockers] = useState('');
  const [reportSuccessNotice, setReportSuccessNotice] = useState<string | null>(null);

  const handleSubmitDailyReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportWins.trim()) return;

    submitDailyDrop({
      department: 'Digital Marketing & Client Acquisition',
      wins: reportWins,
      workingHours: reportHours,
      leadCount: Number(reportLeadsCount) || 0,
      blockers: reportBlockers || 'None reported.',
      planTomorrow: 'Follow up on active client sprints.',
      metrics: `${reportLeadsCount} Leads Acquired | Shift: ${reportHours}`,
      tags: ['Marketing', 'Client Acquisition'],
    });

    setReportWins('');
    setReportBlockers('');
    setReportLeadsCount(0);
    setReportSuccessNotice('Daily Report submitted successfully to Operations & BDM!');
    setTimeout(() => setReportSuccessNotice(null), 4000);
  };

  return (
    <div className="space-y-6 text-white font-sans pb-16">
      {/* =========================================================================
          VIEW 1: OVERVIEW / DASHBOARD (Matching Instagram Reel & Lumin Exactly)
         ========================================================================= */}
      {(currentTab === 'overview' || currentTab === 'god-mode' || currentTab === 'dashboard') && (
        <SalesOverviewView
          onNavigateTab={setCurrentTab}
          onOpenRecordDeal={() => setCurrentTab('pipeline')}
        />
      )}

      {/* =========================================================================
          VIEW 2: DEAL PIPELINE / KANBAN (Matching Instagram Reel Frame 0354)
         ========================================================================= */}
      {(currentTab === 'pipeline' || currentTab === 'leads') && (
        <SalesPipelineKanban
          onOpenRecordDeal={() => setCurrentTab('pipeline')}
        />
      )}

      {/* =========================================================================
          VIEW 3: CUSTOMERS CRM (Matching Instagram Reel Frame 0590)
         ========================================================================= */}
      {currentTab === 'customers' && (
        <SalesCustomersView />
      )}

      {/* =========================================================================
          VIEW 4: SCHEDULE & UPCOMING MEETINGS (Matching OxeliaMetrix Image 2)
         ========================================================================= */}
      {currentTab === 'schedule' && (
        <SalesScheduleView />
      )}

      {/* =========================================================================
          VIEW 5: FINANCE & COMMISSIONS (Matching Dark Lumin & CodeXR)
         ========================================================================= */}
      {currentTab === 'finance' && (
        <CodeXRFinanceView />
      )}

      {/* =========================================================================
          VIEW 6: GROWTH REPORTS (Matching Instagram Reel Frame 09162)
         ========================================================================= */}
      {currentTab === 'growth' && (
        <SalesGrowthView />
      )}

      {/* =========================================================================
          VIEW 7: REPORTS / DAILY DROPS
         ========================================================================= */}
      {(currentTab === 'reports' || currentTab === 'daily-drop') && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Daily Operations &amp; Marketing Reports
              </h2>
              <p className="text-xs text-slate-500 font-sans mt-0.5">
                Common Daily Report Format → Head of Growth (Akshay Kamal) &amp; Head of Operations (Romy Roy)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-800 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 font-bold">
                Daily Shift SLA: 09:30 AM – 04:00 PM
              </span>
            </div>
          </div>

          {reportSuccessNotice && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{reportSuccessNotice}</span>
            </div>
          )}

          {/* Form */}
          <div className="bg-white p-6 rounded-[28px] border border-slate-200/80 shadow-sm text-slate-900">
            <h3 className="font-extrabold text-base text-slate-900 mb-1">
              File Daily Drop (Digital Marketing / Acquisition)
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              Logged-in Executive: <strong className="text-slate-900">{currentUser.name}</strong> ({currentUser.designation})
            </p>

            <form onSubmit={handleSubmitDailyReport} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-600 font-mono block mb-1">Logged Shift Hours</label>
                  <input
                    type="text"
                    value={reportHours}
                    onChange={(e) => setReportHours(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400"
                  />
                </div>
                <div>
                  <label className="text-slate-600 font-mono block mb-1">New Leads Acquired Today</label>
                  <input
                    type="number"
                    min={0}
                    value={reportLeadsCount}
                    onChange={(e) => setReportLeadsCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-600 font-mono block mb-1">Today's Key Wins &amp; Deliverables *</label>
                <textarea
                  required
                  rows={3}
                  value={reportWins}
                  onChange={(e) => setReportWins(e.target.value)}
                  placeholder="Outline client accounts engaged, outreach dispatched, and content published..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="text-slate-600 font-mono block mb-1">Blockers / Operations Support Needed</label>
                <input
                  type="text"
                  value={reportBlockers}
                  onChange={(e) => setReportBlockers(e.target.value)}
                  placeholder="None or specify bottlenecks..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn-black-pill px-6 py-2.5 font-bold text-xs cursor-pointer"
                >
                  Submit Daily Report
                </button>
              </div>
            </form>
          </div>

          {/* Submissions Archive */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-slate-700 font-mono uppercase tracking-wider">
              Submissions Archive ({dailyDrops.length})
            </h3>
            {dailyDrops.map((drop) => (
              <div
                key={drop.id}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4 text-slate-900 shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{drop.userName}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      {drop.timestamp}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        drop.reviewStatus === 'approved'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {drop.reviewStatus === 'approved' ? 'Approved' : 'Pending Review'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">{drop.wins}</p>
                </div>

                {canManageDealApproval && drop.reviewStatus !== 'approved' && (
                  <button
                    onClick={() => reviewDailyDrop(drop.id, 'approved', 'Approved by Operations.')}
                    className="px-4 py-2 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-xs font-bold transition text-white shrink-0 cursor-pointer shadow-sm"
                  >
                    Approve Report
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 8: ANNOUNCEMENTS / DIRECTIVES
         ========================================================================= */}
      {currentTab === 'announcements' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">
                Executive Directives &amp; SOPs
              </h2>
              <p className="text-xs text-zinc-400 font-sans mt-0.5">
                Official signed operational guidelines for Astrixx Client Acquisition.
              </p>
            </div>
            <div className="text-xs font-mono text-zinc-400 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10">
              3 Directives Active
            </div>
          </div>

          <GlassDirectivesBoard />
        </div>
      )}

      {/* =========================================================================
          VIEW 9: TEAM CHAT FLOOR
         ========================================================================= */}
      {(currentTab === 'chat' || currentTab === 'floor') && (
        <div className="glass-card p-5 rounded-3xl">
          <CollaborationFloor onOpenMemo={() => setCurrentTab('memo')} />
        </div>
      )}
    </div>
  );
};
