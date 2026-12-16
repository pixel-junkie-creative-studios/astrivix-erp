'use client';

import React from 'react';
import { useErp } from '@/lib/store';
import { MoreHorizontal, Sparkles } from 'lucide-react';

interface SalesOverviewViewProps {
  onNavigateTab: (tab: string) => void;
  onOpenRecordDeal?: () => void;
}

export const SalesOverviewView: React.FC<SalesOverviewViewProps> = ({ onNavigateTab }) => {
  const { leads, customers, invoices, users } = useErp();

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
    { name: 'Astrixx_Marketing_Roster.pdf', type: 'PDF' },
  ];

  const activeClientNames =
    customers.length > 0 ? customers.map((c) => c.company || c.name).join(', ') : 'No active client accounts';

  const parseAmount = (val: string) => {
    const n = Number(val.replace(/[^\d.]/g, ''));
    return Number.isFinite(n) ? n : 0;
  };
  const totalRetainer = invoices.reduce((acc, inv) => acc + parseAmount(inv.amount), 0);

  return (
    <div className="space-y-6 text-slate-900 font-sans">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-[0_10px_35px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
                  Client Delivery &amp; Shift Timeline
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Active work schedule across {activeClientNames}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-700 bg-slate-100 px-3 py-1 rounded-full font-semibold">
                  Shift: 09:30 AM – 04:00 PM
                </span>
              </div>
            </div>

            <div className="space-y-5 my-6">
              {timelineRows.map((row, idx) => (
                <div key={idx} className="flex items-center text-xs">
                  <div className="w-32 sm:w-36 font-semibold text-slate-700 truncate shrink-0">
                    {row.role}
                  </div>

                  <div className="flex-1 relative h-9 bg-slate-50 rounded-full flex items-center px-1 border border-slate-100">
                    <div
                      style={{ left: row.left, width: row.width }}
                      className="absolute h-7 rounded-full bg-[#0f172a] text-white flex items-center justify-between px-3 text-[11px] font-medium shadow-sm"
                    >
                      <span className="truncate">{row.task}</span>
                      <div className="flex -space-x-1.5 ml-1 shrink-0">
                        {row.initials.map((init, i) => (
                          <span
                            key={i}
                            className="w-4 h-4 rounded-full bg-slate-700 border border-black text-[8px] font-bold flex items-center justify-center"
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

          <div className="flex justify-between text-[11px] font-mono text-slate-400 pt-3 border-t border-slate-100 pl-32 sm:pl-36">
            <span>9:30 AM</span>
            <span>11 AM</span>
            <span>12:30 PM</span>
            <span>2 PM</span>
            <span>3 PM</span>
            <span>4:00 PM</span>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200/80 rounded-[32px] p-5 shadow-[0_10px_35px_rgba(15,23,42,0.03)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Monthly Retainers</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>

              <div className="mt-3">
                <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  ₹{totalRetainer.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{invoices.length} active client invoices</div>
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
                <div className="flex items-center justify-between text-slate-600">
                  <span>Customers</span>
                  <span className="font-mono font-bold text-slate-900">{customers.length}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Pipeline Deals</span>
                  <span className="font-mono font-bold text-slate-900">{leads.length}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onNavigateTab('finance')}
              className="mt-3 w-full py-2 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 transition text-center cursor-pointer"
            >
              Manage Invoices →
            </button>
          </div>

          <div className="bg-[#111622] text-white rounded-[32px] p-5 shadow-xl flex flex-col justify-between border border-white/10">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="text-xs font-bold text-slate-300">Daily Report</span>
                <span className="text-[10px] font-mono text-slate-400">To Head of Growth</span>
              </div>

              <div className="my-3 h-28 rounded-2xl bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800 border border-white/10 flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-2xl">
                  <Sparkles className="w-6 h-6 text-[#0f172a]" />
                </div>
              </div>

              <div>
                <div className="font-extrabold text-sm text-white truncate">4:00 PM Daily Shift Report</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Standardized format to Akshay Kamal</div>
              </div>
            </div>

            <button
              onClick={() => onNavigateTab('reports')}
              className="mt-3 w-full py-2 rounded-full bg-white text-slate-900 text-xs font-extrabold hover:bg-slate-200 transition cursor-pointer"
            >
              Open Daily Reports →
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-[32px] p-5 shadow-[0_10px_35px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-extrabold text-sm text-slate-900">Recent Deliverables</span>
              <span className="text-xs text-slate-400 font-mono">{recentFiles.length} files</span>
            </div>

            <div className="space-y-2 mt-3">
              {recentFiles.map((f, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <span className="w-7 h-7 rounded-xl bg-white border border-slate-200 text-[10px] font-mono font-bold flex items-center justify-center text-slate-700 shrink-0">
                      {f.type}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 truncate">{f.name}</span>
                  </div>
                  <MoreHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('customers')}
            className="mt-3 w-full py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 transition cursor-pointer"
          >
            Open Customers →
          </button>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-[0_10px_35px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="font-extrabold text-base text-slate-900">Team Allocation</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {users.length} Members
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <div>
                  <span className="text-slate-400 block text-[10px]">CLIENTS</span>
                  <span className="font-bold text-slate-900 text-sm">{customers.length}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">ACTIVE LEADS</span>
                  <span className="font-bold text-slate-900 text-sm">{leads.length}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">SHIFT</span>
                  <span className="font-bold text-emerald-600 text-sm">9:30–4:00</span>
                </div>
              </div>
            </div>

            <div className="bg-[#111622] rounded-[26px] p-5 mt-4 text-white grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-2">
                <div className="font-extrabold text-sm text-white">Head of Growth</div>
                <div className="text-[11px] text-slate-400">Akshay Kamal · Acquisition &amp; Ads</div>
                <div className="text-xs font-mono text-emerald-400 pt-1">Active Supervision</div>
              </div>

              <div className="space-y-2">
                <div className="font-extrabold text-sm text-white">Head of Operations</div>
                <div className="text-[11px] text-slate-400">Romy Roy · Delivery &amp; SLA</div>
                <div className="text-xs font-mono text-emerald-400 pt-1">Active Supervision</div>
              </div>

              <div className="space-y-2">
                <div className="font-extrabold text-sm text-white">Marketing &amp; Interns</div>
                <div className="text-[11px] text-slate-400">
                  {users.filter((u) => u.role === 'intern' || u.role === 'marketing_exec').length} Staff Members
                </div>
                <div className="text-xs font-mono text-slate-300 pt-1">Isolated Staff Panel</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>All team shifts synced: 9:30 AM – 4:00 PM</span>
            <button
              onClick={() => onNavigateTab('supervision')}
              className="font-bold text-slate-900 hover:underline cursor-pointer"
            >
              Open Interns &amp; Team →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
