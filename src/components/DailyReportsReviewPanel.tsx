'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  FileText,
  CheckCircle2,
  Clock,
  UserCheck,
  AlertTriangle,
  Sparkles,
  Users,
  Search,
  Filter,
  Check,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  Download,
  Printer,
  Table,
  CalendarRange,
  FileSpreadsheet,
} from 'lucide-react';

interface DailyReportsReviewPanelProps {
  reviewerName?: string;
  reviewerRole?: 'operations' | 'bdm' | 'founder';
}

export const DailyReportsReviewPanel: React.FC<DailyReportsReviewPanelProps> = ({
  reviewerName = 'Romy Roy',
  reviewerRole = 'operations',
}) => {
  const { dailyDrops, users, sendChatMessage } = useErp();

  const [selectedUserFilter, setSelectedUserFilter] = useState<string>('all');
  const [verifiedReportIds, setVerifiedReportIds] = useState<Record<string, { verifiedBy: string; verifiedAt: string }>>({
    'drop-1': { verifiedBy: 'Romy Roy (Operations)', verifiedAt: '04:22 PM' },
  });
  const [signedOffNotice, setSignedOffNotice] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'feed' | 'weekly_archive'>('feed');

  const handleExportCSV = () => {
    const headers = [
      'Date & Time',
      'Employee Name',
      'Department',
      'Deliverables Completed',
      'Blockers / Escalations',
      'Tomorrow Action Items',
      'Performance Metrics',
      'Sign-Off Status',
      'Verified By',
      'Tags',
    ];

    const rows = dailyDrops.map((d) => {
      const ver = verifiedReportIds[d.id];
      return [
        `"${d.timestamp}"`,
        `"${d.userName}"`,
        `"${d.department}"`,
        `"${(d.wins || '').replace(/"/g, '""')}"`,
        `"${(d.blockers || '').replace(/"/g, '""')}"`,
        `"${(d.planTomorrow || '').replace(/"/g, '""')}"`,
        `"${(d.metrics || '').replace(/"/g, '""')}"`,
        `"${ver ? 'Verified & Signed Off' : 'Pending Review'}"`,
        `"${ver ? ver.verifiedBy : 'Pending Sign-Off'}"`,
        `"${(d.tags || []).join('; ')}"`,
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `astrivix-weekly-work-reports-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSignedOffNotice('Weekly work reports archive exported to CSV successfully.');
    setTimeout(() => setSignedOffNotice(null), 3000);
  };

  const handlePrintWeekly = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  // Client Acquisition Team Members
  const TEAM_ROSTER = [
    { id: 'user-jithin', name: 'Jithin Raj V P', empId: '008', role: 'Digital Marketing Executive' },
    { id: 'user-binil', name: 'Binil Jayan', empId: '006', role: 'Lead Developer & Systems Architect' },
    { id: 'user-akshay', name: 'Akshay Kamal', empId: '003', role: 'Co-Founder & BDM' },
    { id: 'user-romy', name: 'Romy Roy', empId: '007', role: 'Co-Founder & Operations' },
  ];

  // Filter reports
  const filteredDrops = dailyDrops.filter((drop) => {
    if (selectedUserFilter === 'all') return true;
    return drop.userId === selectedUserFilter;
  });

  const handleVerify = (reportId: string, employeeName: string) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setVerifiedReportIds((prev) => ({
      ...prev,
      [reportId]: { verifiedBy: `${reviewerName}`, verifiedAt: timeStr },
    }));

    setSignedOffNotice(`Daily report for ${employeeName} verified & authorized by ${reviewerName}.`);
    setTimeout(() => setSignedOffNotice(null), 3000);

    sendChatMessage(
      `✓ Daily Work Report for ${employeeName} has been formally verified and signed off for EOD departure by ${reviewerName}.`,
      'general',
      undefined,
      { postType: 'standard' }
    );
  };

  return (
    <div className="space-y-6 font-sans animate-in fade-in">
      {/* Toast Notice */}
      {signedOffNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{signedOffNotice}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">
                Daily Work Reports Review Panel
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20">
                10:00 AM – 4:30 PM Shift
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Review 4-part end-of-day submissions from Client Acquisition Team members before clock-out sign-off.
            </p>
          </div>
        </div>

        {/* Shift Compliance Status */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] font-mono text-slate-500 uppercase">Shift Cutoff</div>
            <div className="text-xs font-bold font-mono text-white">04:30 PM Mandatory</div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-black/50 border border-white/10 flex items-center justify-center text-lime-400">
            <Clock className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Top Controls: View Switcher (Feed vs Weekly Archive) and 1-Click Export Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-[#14171f] border border-white/10 w-fit">
          <button
            onClick={() => setViewMode('feed')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              viewMode === 'feed'
                ? 'bg-sky-400 text-black shadow-md font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Daily Review Feed</span>
          </button>

          <button
            onClick={() => setViewMode('weekly_archive')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              viewMode === 'weekly_archive'
                ? 'bg-sky-400 text-black shadow-md font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Table className="w-4 h-4" />
            <span>Weekly Summary Archive</span>
          </button>
        </div>

        {/* 1-Click Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-slate-200 transition flex items-center gap-1.5 cursor-pointer"
            title="Download CSV Table for Company Records"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handlePrintWeekly}
            className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-slate-200 transition flex items-center gap-1.5 cursor-pointer"
            title="Print Official Signed-Off Weekly Summary"
          >
            <Printer className="w-3.5 h-3.5 text-lime-400" />
            <span>Print Records</span>
          </button>
        </div>
      </div>

      {viewMode === 'feed' ? (
        <>
          {/* Filter Tabs by Team Member */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setSelectedUserFilter('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                selectedUserFilter === 'all'
                  ? 'bg-sky-400 text-black font-bold shadow-md'
                  : 'bg-black/40 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>All Submissions ({dailyDrops.length})</span>
            </button>

            {TEAM_ROSTER.map((m) => {
              const hasReport = dailyDrops.some((d) => d.userId === m.id);
              const isSelected = selectedUserFilter === m.id;

              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedUserFilter(m.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                    isSelected
                      ? 'bg-sky-400 text-black font-bold shadow-md'
                      : 'bg-black/40 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${hasReport ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <span>{m.name} [{m.empId}]</span>
                </button>
              );
            })}
          </div>

          {/* Reports Feed */}
          <div className="space-y-4">
            {filteredDrops.length === 0 ? (
              <div className="p-12 rounded-[28px] bg-[#14171f] border border-white/5 text-center text-slate-500 space-y-2">
                <FileText className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <div className="text-sm font-semibold text-slate-300">No Daily Reports Submitted Under This Filter</div>
                <div className="text-xs text-slate-500">
                  Shift reports are logged between 10:00 AM and 4:30 PM.
                </div>
              </div>
            ) : (
              filteredDrops.map((drop) => {
                const verification = verifiedReportIds[drop.id];
                const isVerified = !!verification;

                return (
                  <div
                    key={drop.id}
                    className="p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-5 shadow-xl hover:border-white/20 transition"
                  >
                    {/* Report Header: Member Profile, Timestamp, Verification Badge */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-bold text-white text-sm">
                          {drop.userName.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">{drop.userName}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">
                              {drop.department}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 font-mono mt-0.5 flex items-center gap-2">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>Submitted: {drop.timestamp}</span>
                          </div>
                        </div>
                      </div>

                      {/* Verification Pill / Action */}
                      <div className="flex items-center gap-2.5">
                        {isVerified ? (
                          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span>Verified by {verification.verifiedBy} ({verification.verifiedAt})</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleVerify(drop.id, drop.userName)}
                            className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-black font-bold text-xs transition flex items-center gap-1.5 shadow-md shadow-sky-400/20"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Verify &amp; Sign Off</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 4-Part Report Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {/* Part 1: Wins & Deliverables */}
                      <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-sky-400 uppercase tracking-wider block">
                          1. Deliverables &amp; Wins Completed Today
                        </span>
                        <p className="text-slate-200 leading-relaxed font-sans">{drop.wins}</p>
                      </div>

                      {/* Part 2: Blockers / Escalations */}
                      <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider block">
                          2. Blockers / Escalations (if any)
                        </span>
                        <p className="text-slate-200 leading-relaxed font-sans">{drop.blockers}</p>
                      </div>

                      {/* Part 3: Action Items for Tomorrow */}
                      <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-lime-400 uppercase tracking-wider block">
                          3. Action Items Planned for Tomorrow
                        </span>
                        <p className="text-slate-200 leading-relaxed font-sans">{drop.planTomorrow}</p>
                      </div>

                      {/* Part 4: Metrics & Numbers */}
                      <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider block">
                          4. Daily Performance Metrics
                        </span>
                        <p className="text-slate-200 font-mono font-medium leading-relaxed">{drop.metrics}</p>
                      </div>
                    </div>

                    {/* Tags Footer */}
                    {drop.tags && drop.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/5">
                        {drop.tags.map((t, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/5"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        /* Weekly Summary Archive Table */
        <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/10 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-sky-400" />
                Weekly Performance Summary Archive
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Consolidated sign-off ledger across all 5 Client Acquisition Team members.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="px-3 py-1 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300">
                Total Logs: <strong className="text-white">{dailyDrops.length}</strong>
              </span>
              <span className="px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                Verified: <strong className="text-emerald-400">{Object.keys(verifiedReportIds).length}</strong>
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono text-[11px] uppercase tracking-wider bg-white/[0.02]">
                  <th className="py-3 px-4 font-semibold">Date &amp; Shift</th>
                  <th className="py-3 px-4 font-semibold">Employee</th>
                  <th className="py-3 px-4 font-semibold">Department</th>
                  <th className="py-3 px-4 font-semibold">Deliverables Completed</th>
                  <th className="py-3 px-4 font-semibold">Performance Metrics</th>
                  <th className="py-3 px-4 font-semibold">Executive Sign-Off</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {dailyDrops.map((drop) => {
                  const ver = verifiedReportIds[drop.id];
                  return (
                    <tr key={drop.id} className="hover:bg-white/[0.02] transition">
                      <td className="py-3.5 px-4 font-mono text-slate-300 whitespace-nowrap">
                        {drop.timestamp}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white whitespace-nowrap">
                        {drop.userName}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[10px] font-mono">
                          {drop.department}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-200 max-w-xs truncate" title={drop.wins}>
                        {drop.wins}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-emerald-300 max-w-[200px] truncate" title={drop.metrics}>
                        {drop.metrics}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {ver ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            {ver.verifiedBy}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 font-mono text-[11px]">
                            Pending Sign-Off
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
