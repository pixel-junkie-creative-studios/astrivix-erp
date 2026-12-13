'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Send,
  Calendar,
  Shield,
  Check,
} from 'lucide-react';

export const LeaveManagement: React.FC = () => {
  const { currentUser, leaveRequests, submitLeaveRequest, approveLeaveRequest } = useErp();

  const [leaveType, setLeaveType] = useState<'sick' | 'pto' | 'emergency'>('pto');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [success, setSuccess] = useState(false);

  const isOpsOrFounder = currentUser.role === 'operations' || currentUser.role === 'founder';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason) return;

    submitLeaveRequest({
      leaveType,
      startDate,
      endDate,
      reason,
    });

    setStartDate('');
    setEndDate('');
    setReason('');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in font-sans">
      {/* Header Profile Ribbon */}
      <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Time Off & Leave
            </h1>
            <span className="text-[11px] font-mono text-[#a3e635] bg-[#a3e635]/15 border border-[#a3e635]/30 px-2 py-0.5 rounded-full font-bold">
              Time Off
            </span>
          </div>
          <p className="text-xs text-[#848e9f] mt-1 font-mono">
            Request time off and track team vacation days.
          </p>
        </div>

        <div className="text-xs font-mono text-[#848e9f] px-4 py-2 rounded-full bg-[#0b0d11] border border-white/[0.08] flex items-center gap-2">
          <span>PTO Balance:</span>
          <span className="text-[#a3e635] font-bold">16 Days Available</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Leave Request Form */}
        <div className="lg:col-span-5 rounded-[28px] bg-[#14171f] border border-white/[0.08] p-6 space-y-4 shadow-xl">
          <div className="pb-3 border-b border-white/[0.08]">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
              Request Time Off
            </span>
          </div>

          {success && (
            <div className="p-3.5 rounded-2xl bg-[#a3e635]/10 border border-[#a3e635]/30 text-[#a3e635] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Leave request logged and routed for 1-click clearance.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 font-mono text-xs">
            <div>
              <label className="block text-[11px] text-[#848e9f] mb-1 font-medium">Leave Category</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as 'sick' | 'pto' | 'emergency')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-[#a3e635] transition"
              >
                <option value="pto">Paid Time Off (PTO)</option>
                <option value="sick">Sick Leave</option>
                <option value="emergency">Emergency Absence</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1 font-medium">Start Date</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0b0d11] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-[#a3e635] transition"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1 font-medium">End Date</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0b0d11] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-[#a3e635] transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#848e9f] mb-1 font-medium">Reason & Deliverable Coverage</label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="State your coverage arrangement for active client deliverables..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-[#a3e635] transition resize-none placeholder:text-[#545c6b]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-black font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-[#a3e635]/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Leave Request</span>
            </button>
          </form>
        </div>

        {/* Leave Requests Stream */}
        <div className="lg:col-span-7 rounded-[28px] bg-[#14171f] border border-white/[0.08] p-6 space-y-4 shadow-xl">
          <div className="pb-3 border-b border-white/[0.08] flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
              Department Leave Ledger
            </span>
            <span className="text-[11px] font-mono text-[#848e9f] bg-[#0b0d11] px-2.5 py-0.5 rounded-full border border-white/[0.06]">
              {leaveRequests.length} Active Records
            </span>
          </div>

          <div className="space-y-3">
            {leaveRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-2xl border border-white/[0.08] bg-[#0b0d11] hover:border-white/[0.18] transition space-y-2 text-xs"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{req.userName}</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full border uppercase text-[#a3e635] border-[#a3e635]/30 bg-[#a3e635]/10 font-bold">
                      {req.leaveType}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full uppercase border font-semibold ${
                      req.status === 'approved'
                        ? 'text-[#a3e635] border-[#a3e635]/30 bg-[#a3e635]/10'
                        : 'text-amber-400 border-amber-400/30 bg-amber-400/10'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <div className="text-[11px] text-[#848e9f] font-mono">
                  <span>Schedule: {req.startDate} → {req.endDate}</span>
                  <p className="mt-1 text-[#cbd5e1] font-sans text-xs">{req.reason}</p>
                </div>

                {isOpsOrFounder && req.status === 'pending' && (
                  <div className="pt-2 border-t border-white/[0.06] flex items-center gap-2 font-mono">
                    <button
                      onClick={() => approveLeaveRequest(req.id)}
                      className="px-3.5 py-1.5 rounded-full bg-[#a3e635] hover:bg-[#bef264] text-black text-[11px] font-bold transition flex items-center gap-1 shadow-md shadow-[#a3e635]/20"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Authorize Leave</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
