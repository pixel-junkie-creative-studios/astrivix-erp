'use client';

import React from 'react';
import { useErp } from '@/lib/store';
import { MoreHorizontal, Sparkles } from 'lucide-react';

interface SalesOverviewViewProps {
  onNavigateTab: (tab: string) => void;
  onOpenRecordDeal?: () => void;
}

export const SalesOverviewView: React.FC<SalesOverviewViewProps> = ({ onNavigateTab }) => {
  const { leads, customers, invoices, users, dailyDrops } = useErp();

  const timelinePositions = [
    { left: '12%', width: '38%', initials: ['AK', 'MA'] },
    { left: '26%', width: '44%', initials: ['RR', 'AA'] },
    { left: '40%', width: '38%', initials: ['AK', 'CT'] },
  ];

  const timelineRows = [
    ...customers.slice(0, 3).map((c, idx) => ({
      role: c.company || c.name,
      task: `${c.openPipeline} · ${c.workScope.split(',')[0]}`,
      left: timelinePositions[idx % timelinePositions.length].left,
      width: timelinePositions[idx % timelinePositions.length].width,
      initials: [c.initials || 'CL', timelinePositions[idx % timelinePositions.length].initials[1]],
    })),
    {
      role: 'Daily Drop Review',
      task: '9:30 AM – 4:00 PM',
      left: '58%',
      width: '32%',
      initials: ['RR', 'AK'],
    },
  ];

  const recentFiles = [
    ...customers.slice(0, 3).map((c) => ({
      name: `${(c.company || c.name).replace(/\s+/g, '_')}_Scope.pdf`,
      type: 'PDF',
    })),
    { name: 'Astrivix_Marketing_Roster.pdf', type: 'PDF' },
  ];

  const activeClientNames =
    customers.length > 0 ? customers.map((c) => c.company || c.name).join(', ') : 'No active client accounts';

  const parseAmount = (val: string) => {
    const n = Number(val.replace(/[^\d.]/g, ''));
    return Number.isFinite(n) ? n : 0;
  };
  const totalRetainer = invoices.reduce((acc, inv) => acc + parseAmount(inv.amount), 0);
  const staffCount = users.filter((u) => u.role !== 'founder' && !u.isCoFounder).length;
  const pendingReports = dailyDrops.filter((d) => d.reviewStatus !== 'approved').length;

  return (
    <div className="space-y-6 text-[#0f172a] font-sans">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-base text-[#0f172a] tracking-tight">
                  Client Delivery &amp; Shift Timeline
                </h3>
                <p className="text-xs text-[#64748b] mt-0.5">
                  Active work schedule across {activeClientNames}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-mono text-[#0f172a] bg-[#f1f5f9] border border-slate-200/80 px-3 py-1 rounded-full font-semibold">
                  Shift: 09:30 AM – 04:00 PM
                </span>
              </div>
            </div>

            <div className="space-y-5 my-6">
              {timelineRows.map((row, idx) => (
                <div key={idx} className="flex items-center text-xs">
                  <div className="w-32 sm:w-36 font-semibold text-[#475569] truncate shrink-0">
                    {row.role}
                  </div>

                  <div className="flex-1 relative h-9 bg-[#f8fafc] rounded-full flex items-center px-1 border border-slate-200/70">
                    <div
                      style={{ left: row.left, width: row.width }}
                      className="absolute h-7 rounded-full bg-[#0f172a] text-white flex items-center justify-between px-3 text-[11px] font-medium shadow-sm"
                    >
                      <span className="truncate">{row.task}</span>
                      <div className="flex -space-x-1.5 ml-1 shrink-0">
                        {row.initials.map((init, i) => (
                          <span
                            key={i}
                            className="w-4 h-4 rounded-full bg-[#334155] border border-[#0f172a] text-[8px] font-bold flex items-center justify-center text-white"
                          >
                            {init}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between text-[11px] font-mono text-[#64748b] pt-3 border-t border-slate-100 pl-32 sm:pl-36">
            <span>9:30 AM</span>
            <span>11 AM</span>
            <span>12:30 PM</span>
            <span>2 PM</span>
            <span>3 PM</span>
            <span>4:00 PM</span>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Monthly Retainers</span>
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
              </div>

              <div className="mt-3">
                <div className="text-3xl font-extrabold text-[#0f172a] tracking-tight tabular-nums">
                  ₹{totalRetainer.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-[#64748b] mt-0.5">{invoices.length} active client invoices</div>
              </div>

              <div className="my-4 h-16 w-full flex items-end">
                <svg className="w-full h-full" viewBox="0 0 160 50">
                  <path
                    d="M 10 38 C 40 42, 65 18, 95 28 C 125 38, 140 12, 160 20"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[#475569]">
                  <span>Customers</span>
                  <span className="font-mono font-bold text-[#0f172a]">{customers.length}</span>
                </div>
                <div className="flex items-center justify-between text-[#475569]">
                  <span>Pipeline Deals</span>
                  <span className="font-mono font-bold text-[#0f172a]">{leads.length}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('finance')}
              className="mt-3 w-full py-2 rounded-full bg-[#f8fafc] hover:bg-[#f1f5f9] border border-slate-200 text-xs font-semibold text-[#0f172a] transition text-center cursor-pointer"
            >
              Manage Invoices →
            </button>
          </div>

          <div className="bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-[#0f172a]">Daily Report</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#fffbeb] text-[#92400e] border border-amber-200 font-semibold">
                  {pendingReports} Pending
                </span>
              </div>

              <div className="my-3 h-28 rounded-2xl bg-[#f8fafc] border border-slate-200/70 flex items-center justify-center">
                <div className="w-12 h-12 rounded-2xl bg-[#0f172a] flex items-center justify-center shadow-sm">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
              </div>

              <div>
                <div className="font-extrabold text-sm text-[#0f172a] truncate">4:00 PM Daily Shift Report</div>
                <div className="text-[11px] text-[#64748b] mt-0.5">Standardized format to Head of Growth</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('reports')}
              className="mt-3 w-full py-2 rounded-full bg-[#0f172a] text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer shadow-sm"
            >
              Open Daily Reports →
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-extrabold text-sm text-[#0f172a]">Recent Deliverables</span>
              <span className="text-xs text-[#64748b] font-mono">{recentFiles.length} files</span>
            </div>

            <div className="space-y-2 mt-3">
              {recentFiles.map((f, i) => (
                <div
                  key={i}
                  onClick={() => onNavigateTab('vault')}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fafc] hover:bg-[#f1f5f9] border border-slate-200/70 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <span className="w-7 h-7 rounded-xl bg-white border border-slate-200 text-[10px] font-mono font-bold flex items-center justify-center text-[#0f172a] shrink-0">
                      {f.type}
                    </span>
                    <span className="text-xs font-semibold text-[#0f172a] truncate">{f.name}</span>
                  </div>
                  <MoreHorizontal className="w-4 h-4 text-[#64748b] shrink-0" />
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('customers')}
            className="mt-3 w-full py-2 rounded-full bg-[#f1f5f9] hover:bg-slate-200/80 text-xs font-semibold text-[#0f172a] transition cursor-pointer"
          >
            Open Customers →
          </button>
        </div>

        <div className="lg:col-span-8 bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="font-extrabold text-base text-[#0f172a]">Team Allocation</span>
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#f1f5f9] text-[#0f172a] border border-slate-200/80">
                  {users.length} Members
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <div>
                  <span className="text-[#64748b] block text-[10px]">CLIENTS</span>
                  <span className="font-bold text-[#0f172a] text-sm">{customers.length}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block text-[10px]">ACTIVE LEADS</span>
                  <span className="font-bold text-[#0f172a] text-sm">{leads.length}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block text-[10px]">SHIFT</span>
                  <span className="font-bold text-[#065f46] text-sm">9:30–4:00</span>
                </div>
              </div>
            </div>

            <div className="bg-[#f8fafc] border border-slate-200/80 rounded-[24px] p-5 mt-4 grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-1.5 bg-white p-4 rounded-2xl border border-slate-200/70">
                <div className="font-extrabold text-sm text-[#0f172a]">Head of Growth</div>
                <div className="text-[11px] text-[#475569]">Akshay Kamal (003) · Acquisition &amp; Ads</div>
                <span className="inline-block text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#ecfdf5] text-[#065f46] border border-emerald-200/70 mt-1">
                  Active Supervision
                </span>
              </div>

              <div className="space-y-1.5 bg-white p-4 rounded-2xl border border-slate-200/70">
                <div className="font-extrabold text-sm text-[#0f172a]">Head of Operations</div>
                <div className="text-[11px] text-[#475569]">Romy Roy (007) · Delivery &amp; SLA</div>
                <span className="inline-block text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#ecfdf5] text-[#065f46] border border-emerald-200/70 mt-1">
                  Active Supervision
                </span>
              </div>

              <div className="space-y-1.5 bg-white p-4 rounded-2xl border border-slate-200/70">
                <div className="font-extrabold text-sm text-[#0f172a]">Marketing &amp; Interns</div>
                <div className="text-[11px] text-[#475569]">{staffCount} Staff Members</div>
                <span className="inline-block text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#eff6ff] text-[#1e40af] border border-blue-200/70 mt-1">
                  Isolated Staff Panel
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748b]">
            <span>All team shifts synced: 9:30 AM – 4:00 PM</span>
            <button
              type="button"
              onClick={() => onNavigateTab('supervision')}
              className="font-bold text-[#0f172a] hover:underline cursor-pointer"
            >
              Open Interns &amp; Team →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
