'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { Video, Phone, Sparkles, ChevronDown } from 'lucide-react';

export const SalesScheduleView: React.FC = () => {
  const { users, customers } = useErp();
  const [selectedDay, setSelectedDay] = useState<number>(11);

  const days = [
    { num: 8, name: 'Mon' },
    { num: 9, name: 'Tue' },
    { num: 10, name: 'Wed' },
    { num: 11, name: 'Thu', active: true },
    { num: 12, name: 'Fri' },
    { num: 13, name: 'Sat' },
  ];

  const callSlots = [
    { time: '10:30 AM', type: 'Video Call' },
    { time: '02:00 PM', type: 'Executive Briefing' },
    { time: '04:15 PM', type: 'Strategy Sync' },
  ];

  const upcomingCalls = customers.map((c, idx) => ({
    time: callSlots[idx % callSlots.length].time,
    client: c.company || c.name,
    person: c.contactPerson || `${c.company} Management`,
    agenda: `${c.openPipeline} · ${c.workScope}`,
    type: callSlots[idx % callSlots.length].type,
    tag: c.joinedMonth ? `${c.joinedMonth} Client` : c.tier,
  }));

  const clockedInCount = users.filter((u) => u.clockedIn).length;
  const adherencePct = users.length > 0 ? Math.round((clockedInCount / users.length) * 100) : 100;

  return (
    <div className="space-y-6 text-[#0f172a] font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
            Schedule &amp; Calls
          </h1>
          <p className="text-xs text-[#64748b] font-sans mt-0.5">
            Synchronized shift schedule (09:30 AM – 04:00 PM SLA) &amp; client meeting calendar
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-1.5 rounded-full bg-[#ffffff] border border-slate-200/80 text-xs font-mono text-[#0f172a] shadow-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span className="font-semibold">Shift SLA: 09:30 AM – 04:00 PM</span>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Meetings Card */}
        <div className="lg:col-span-2 bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-base text-[#0f172a] tracking-tight">Upcoming Meetings</h3>
                <div className="flex items-center gap-2 text-xs text-[#64748b] mt-0.5">
                  <Phone className="w-3.5 h-3.5 text-[#0f172a]" />
                  <span>{upcomingCalls.length} calls · Thu, {selectedDay}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f8fafc] border border-slate-200 text-xs text-[#475569]">
                <span className="font-medium">Active Cycle</span>
                <ChevronDown className="w-3 h-3 text-[#64748b]" />
              </div>
            </div>

            {/* Calendar Day Pill Selector */}
            <div className="flex items-center justify-between gap-2 my-5">
              {days.map((d) => (
                <button
                  type="button"
                  key={d.num}
                  onClick={() => setSelectedDay(d.num)}
                  className={`flex-1 py-3 rounded-2xl flex flex-col items-center transition cursor-pointer ${
                    selectedDay === d.num
                      ? 'bg-[#0f172a] text-white font-extrabold shadow-md'
                      : 'bg-[#f8fafc] hover:bg-[#f1f5f9] text-[#475569] border border-slate-200/70'
                  }`}
                >
                  <span className="text-[11px] font-mono uppercase">{d.name}</span>
                  <span className="text-base font-bold mt-0.5">{d.num}</span>
                </button>
              ))}
            </div>

            {/* Calls list */}
            <div className="space-y-3 mt-4">
              {upcomingCalls.map((call, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#f8fafc] hover:bg-[#f1f5f9] border border-slate-200/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-white text-[#0f172a] border border-slate-200 shadow-sm flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-[#0f172a] transition">
                          {call.client}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[#475569] font-mono">
                          {call.tag}
                        </span>
                      </div>
                      <div className="text-xs text-[#64748b] mt-0.5">
                        {call.person} · <span className="text-[#475569] font-medium">{call.agenda}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                    <span className="font-mono text-xs font-bold text-[#0f172a] bg-white px-2.5 py-1 rounded-xl border border-slate-200 shadow-sm">
                      {call.time}
                    </span>
                    <a
                      href="https://meet.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 transition text-xs font-bold text-white shadow-sm cursor-pointer"
                    >
                      Join Room
                    </a>
                  </div>
                </div>
              ))}
              {upcomingCalls.length === 0 && (
                <div className="text-xs text-[#64748b] text-center py-6 bg-[#f8fafc] rounded-2xl border border-dashed border-slate-200">
                  No client calls scheduled yet. Add customers in the Customer Directory.
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748b] mt-4">
            <span>Shift hours synchronized across all Astrivix team members</span>
            <span className="text-[#0f172a] font-mono font-bold">
              {upcomingCalls.length} Confirmed
            </span>
          </div>
        </div>

        {/* Right Column: Shift Adherence */}
        <div className="space-y-6">
          <div className="bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-sm text-[#0f172a]">Shift Adherence</span>
              <span className="text-xs text-[#64748b] font-mono">09:30 AM - 04:00 PM</span>
            </div>

            <div className="my-5 flex items-center justify-center">
              <div className="w-28 h-28 rounded-full border-4 border-slate-100 border-t-[#0f172a] border-r-[#0f172a] flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-[#0f172a] tracking-tight tabular-nums">
                  {adherencePct}%
                </span>
                <span className="text-[10px] font-mono text-[#64748b]">
                  {clockedInCount}/{users.length} Active
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              {users.map((u) => (
                <div key={u.id} className="flex items-center justify-between text-[#475569] py-1 border-b border-slate-100/80 last:border-none">
                  <span className="truncate pr-2">
                    {u.name} <span className="text-[#64748b] font-mono text-[10px]">({u.employeeId})</span>
                  </span>
                  <span
                    className={`font-mono font-bold text-[10px] px-2 py-0.5 rounded-full shrink-0 border ${
                      u.clockedIn
                        ? 'bg-[#ecfdf5] text-[#065f46] border-emerald-200/80'
                        : 'bg-[#f1f5f9] text-[#64748b] border-slate-200/80'
                    }`}
                  >
                    {u.clockedIn ? 'Checked In' : 'Off Shift'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-[#0f172a]">4:00 PM Daily Drop</div>
              <div className="text-xs text-[#64748b] mt-0.5">
                Mandatory report verification required prior to staff shift clock-out
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
