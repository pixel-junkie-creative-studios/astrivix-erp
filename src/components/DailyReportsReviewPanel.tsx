'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  FileText,
  CheckCircle2,
  Clock,
  Users,
  ShieldCheck,
  Download,
  Printer,
  Table,
  FileSpreadsheet,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';

interface DailyReportsReviewPanelProps {
  reviewerName?: string;
  reviewerRole?: 'operations' | 'bdm' | 'founder';
}

export const DailyReportsReviewPanel: React.FC<DailyReportsReviewPanelProps> = ({
  reviewerName = 'Romy Roy',
}) => {
  const { dailyDrops, users, reviewDailyDrop, sendChatMessage, isFounder } = useErp();

  const [selectedUserFilter, setSelectedUserFilter] = useState<string>('all');
  const [signedOffNotice, setSignedOffNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'feed' | 'weekly_archive'>('feed');
  const [reviewingId, setReviewingId] = useState<string | null>(null);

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
      const isApproved = d.reviewStatus === 'approved';
      return [
        `"${d.timestamp}"`,
        `"${d.userName}"`,
        `"${d.department}"`,
        `"${(d.wins || '').replace(/"/g, '""')}"`,
        `"${(d.blockers || '').replace(/"/g, '""')}"`,
        `"${(d.planTomorrow || '').replace(/"/g, '""')}"`,
        `"${(d.metrics || '').replace(/"/g, '""')}"`,
        `"${isApproved ? 'Verified & Signed Off' : d.reviewStatus === 'revision_needed' ? 'Revision Needed' : 'Pending Review'}"`,
        `"${d.reviewedBy || 'Pending Sign-Off'}"`,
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

  const filteredDrops = dailyDrops.filter((drop) => {
    if (selectedUserFilter === 'all') return true;
    return drop.userId === selectedUserFilter;
  });

  const handleVerify = async (
    reportId: string,
    employeeName: string,
    status: 'approved' | 'revision_needed'
  ) => {
    setErrorMsg(null);
    setReviewingId(reportId);
    try {
      const res = await reviewDailyDrop(
        reportId,
        status,
        status === 'approved' ? `Verified by ${reviewerName}` : `Revision requested by ${reviewerName}`
      );
      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to update daily report review.');
        return;
      }

      if (status === 'approved') {
        await sendChatMessage(
          `Daily Work Report for ${employeeName} has been verified and signed off by ${reviewerName}.`,
          'general-strategy',
          { postType: 'standard' }
        );
        setSignedOffNotice(`Daily report for ${employeeName} verified & authorized by ${reviewerName}.`);
      } else {
        setSignedOffNotice(`Revision requested on daily report for ${employeeName}.`);
      }
      setTimeout(() => setSignedOffNotice(null), 3000);
    } finally {
      setReviewingId(null);
    }
  };

  const approvedCount = dailyDrops.filter((d) => d.reviewStatus === 'approved').length;

  return (
    <div className="space-y-6 font-sans text-[#0f172a]">
      {/* Toast Notice */}
      {signedOffNotice && (
        <div className="p-3.5 rounded-2xl bg-[#ecfdf5] border border-emerald-200 text-[#065f46] text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{signedOffNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="p-6 rounded-[28px] bg-[#ffffff] border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center font-bold">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-extrabold text-[#0f172a] tracking-tight">
                Daily Work Reports Review Panel
              </h2>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#eff6ff] text-[#1e40af] border border-blue-200 font-semibold">
                09:30 AM – 04:00 PM Shift
              </span>
            </div>
            <p className="text-xs text-[#64748b] mt-0.5">
              Review 4-part end-of-day submissions from team members before clock-out sign-off.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] font-mono text-[#64748b] uppercase">Shift Cutoff</div>
            <div className="text-xs font-bold font-mono text-[#0f172a]">04:00 PM Mandatory</div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#f8fafc] border border-slate-200 flex items-center justify-center text-[#0f172a]">
            <Clock className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* View Switcher & Export Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-[#ffffff] border border-slate-200/80 w-fit shadow-sm">
          <button
            type="button"
            onClick={() => setViewMode('feed')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 cursor-pointer ${
              viewMode === 'feed'
                ? 'bg-[#0f172a] text-white shadow-sm font-bold'
                : 'text-[#475569] hover:text-[#0f172a]'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Daily Review Feed</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('weekly_archive')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 cursor-pointer ${
              viewMode === 'weekly_archive'
                ? 'bg-[#0f172a] text-white shadow-sm font-bold'
                : 'text-[#475569] hover:text-[#0f172a]'
            }`}
          >
            <Table className="w-4 h-4" />
            <span>Weekly Summary Archive</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-[#ffffff] hover:bg-[#f1f5f9] border border-slate-200 text-xs font-semibold text-[#0f172a] transition flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-[#1e40af]" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handlePrintWeekly}
            className="px-3.5 py-2 rounded-xl bg-[#ffffff] hover:bg-[#f1f5f9] border border-slate-200 text-xs font-semibold text-[#0f172a] transition flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-[#065f46]" />
            <span>Print Records</span>
          </button>
        </div>
      </div>

      {viewMode === 'feed' ? (
        <>
          {/* Filter Tabs by Dynamic Team Roster */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedUserFilter('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                selectedUserFilter === 'all'
                  ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                  : 'bg-[#ffffff] text-[#475569] hover:text-[#0f172a] border border-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>All Submissions ({dailyDrops.length})</span>
            </button>

            {users.map((m) => {
              const hasReport = dailyDrops.some((d) => d.userId === m.id);
              const isSelected = selectedUserFilter === m.id;

              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setSelectedUserFilter(m.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                      : 'bg-[#ffffff] text-[#475569] hover:text-[#0f172a] border border-slate-200'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${hasReport ? 'bg-emerald-600' : 'bg-amber-600'}`} />
                  <span>{m.name} [{m.employeeId}]</span>
                </button>
              );
            })}
          </div>

          {/* Reports Feed */}
          <div className="space-y-4">
            {filteredDrops.length === 0 ? (
              <div className="p-12 rounded-[28px] bg-[#ffffff] border border-slate-200/80 text-center text-[#64748b] space-y-2 shadow-sm">
                <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <div className="text-sm font-semibold text-[#0f172a]">No Daily Reports Submitted Under This Filter</div>
                <div className="text-xs text-[#64748b]">
                  Shift reports are logged between 09:30 AM and 04:00 PM.
                </div>
              </div>
            ) : (
              filteredDrops.map((drop) => {
                const isVerified = drop.reviewStatus === 'approved';
                const isRevision = drop.reviewStatus === 'revision_needed';

                return (
                  <div
                    key={drop.id}
                    className="p-6 rounded-[28px] bg-[#ffffff] border border-slate-200/80 space-y-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] hover:border-slate-300 transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#0f172a] flex items-center justify-center font-bold text-white text-sm">
                          {drop.userName.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#0f172a] text-sm">{drop.userName}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#f1f5f9] text-[#475569] border border-slate-200">
                              {drop.department}
                            </span>
                          </div>
                          <div className="text-xs text-[#64748b] font-mono mt-0.5 flex items-center gap-2">
                            <Clock className="w-3 h-3 text-[#64748b]" />
                            <span>Submitted: {drop.timestamp}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 flex-wrap">
                        {isVerified ? (
                          <div className="px-3 py-1.5 rounded-xl bg-[#ecfdf5] border border-emerald-200 text-[#065f46] text-xs font-mono flex items-center gap-1.5 font-semibold">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Verified by {drop.reviewedBy || reviewerName}</span>
                          </div>
                        ) : (
                          <>
                            {isRevision && (
                              <span className="px-2.5 py-1 rounded-xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-[11px] font-mono font-semibold">
                                Revision Requested
                              </span>
                            )}
                            {isFounder && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={reviewingId === drop.id}
                                  onClick={() => void handleVerify(drop.id, drop.userName, 'approved')}
                                  className="btn-black-pill text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>{reviewingId === drop.id ? 'Saving...' : 'Verify & Sign Off'}</span>
                                </button>
                                {!isRevision && (
                                  <button
                                    type="button"
                                    disabled={reviewingId === drop.id}
                                    onClick={() => void handleVerify(drop.id, drop.userName, 'revision_needed')}
                                    className="px-3 py-2 rounded-full bg-[#fff1f2] hover:bg-rose-100 text-[#9f1239] border border-rose-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Revision</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200/70 space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-[#1e40af] uppercase tracking-wider block">
                          1. Deliverables &amp; Wins Completed Today
                        </span>
                        <p className="text-[#0f172a] leading-relaxed font-sans">{drop.wins}</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200/70 space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-[#92400e] uppercase tracking-wider block">
                          2. Blockers / Escalations (if any)
                        </span>
                        <p className="text-[#0f172a] leading-relaxed font-sans">{drop.blockers}</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200/70 space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-[#0f172a] uppercase tracking-wider block">
                          3. Action Items Planned for Tomorrow
                        </span>
                        <p className="text-[#0f172a] leading-relaxed font-sans">{drop.planTomorrow}</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200/70 space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-[#065f46] uppercase tracking-wider block">
                          4. Daily Performance Metrics
                        </span>
                        <p className="text-[#0f172a] font-mono font-medium leading-relaxed">{drop.metrics || '—'}</p>
                      </div>
                    </div>

                    {drop.tags && drop.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                        {drop.tags.map((t, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#f1f5f9] text-[#475569] border border-slate-200/80"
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
        <div className="p-6 rounded-[28px] bg-[#ffffff] border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-[#0f172a] flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#0f172a]" />
                Weekly Performance Summary Archive
              </h3>
              <p className="text-xs text-[#64748b] mt-0.5">
                Consolidated sign-off ledger across all {users.length} Astrivix team members.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="px-3 py-1 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#475569]">
                Total Logs: <strong className="text-[#0f172a]">{dailyDrops.length}</strong>
              </span>
              <span className="px-3 py-1 rounded-xl bg-[#ecfdf5] border border-emerald-200 text-[#065f46]">
                Verified: <strong>{approvedCount}</strong>
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-slate-200 text-[#64748b] font-mono text-[11px] uppercase tracking-wider bg-[#f8fafc]">
                  <th className="py-3 px-4 font-semibold">Date &amp; Shift</th>
                  <th className="py-3 px-4 font-semibold">Employee</th>
                  <th className="py-3 px-4 font-semibold">Department</th>
                  <th className="py-3 px-4 font-semibold">Deliverables Completed</th>
                  <th className="py-3 px-4 font-semibold">Performance Metrics</th>
                  <th className="py-3 px-4 font-semibold">Executive Sign-Off</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dailyDrops.map((drop) => {
                  const isApproved = drop.reviewStatus === 'approved';
                  return (
                    <tr key={drop.id} className="hover:bg-[#f8fafc] transition">
                      <td className="py-3.5 px-4 font-mono text-[#475569] whitespace-nowrap">
                        {drop.timestamp}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#0f172a] whitespace-nowrap">
                        {drop.userName}
                      </td>
                      <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-[#f1f5f9] border border-slate-200 text-[10px] font-mono">
                          {drop.department}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#0f172a] max-w-xs truncate" title={drop.wins}>
                        {drop.wins}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#065f46] max-w-[200px] truncate" title={drop.metrics}>
                        {drop.metrics || '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isApproved ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ecfdf5] border border-emerald-200 text-[#065f46] font-mono text-[11px] font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {drop.reviewedBy || reviewerName}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#fffbeb] border border-amber-200 text-[#92400e] font-mono text-[11px]">
                            {drop.reviewStatus === 'revision_needed' ? 'Revision Needed' : 'Pending Sign-Off'}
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
