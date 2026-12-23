'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  CheckCircle2,
  Send,
  Check,
  X,
  AlertCircle,
} from 'lucide-react';

export const LeaveManagement: React.FC = () => {
  const {
    isFounder,
    leaveRequests,
    submitLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest,
  } = useErp();

  const [leaveType, setLeaveType] = useState<'sick' | 'pto' | 'emergency'>('pto');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await submitLeaveRequest({
        leaveType,
        startDate,
        endDate,
        reason: reason.trim(),
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to submit leave request.');
        return;
      }

      setStartDate('');
      setEndDate('');
      setReason('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApprove = async (leaveId: string) => {
    setErrorMsg(null);
    const res = await approveLeaveRequest(leaveId);
    if (!res.ok) {
      setErrorMsg(res.error || 'Failed to approve leave request.');
    }
  };

  const handleReject = async (leaveId: string) => {
    setErrorMsg(null);
    const res = await rejectLeaveRequest(leaveId);
    if (!res.ok) {
      setErrorMsg(res.error || 'Failed to reject leave request.');
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-[#0f172a]">
      {/* Header Profile Ribbon */}
      <div className="p-6 rounded-[28px] bg-[#ffffff] border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-[#0f172a] tracking-tight">
              Time Off &amp; Leave
            </h1>
            <span className="text-[11px] font-mono text-[#065f46] bg-[#ecfdf5] border border-emerald-200/80 px-2.5 py-0.5 rounded-full font-bold">
              Time Off
            </span>
          </div>
          <p className="text-xs text-[#64748b] mt-1 font-mono">
            Request time off and track team leave approvals.
          </p>
        </div>

        <div className="text-xs font-mono text-[#475569] px-4 py-2 rounded-full bg-[#f8fafc] border border-slate-200/80 flex items-center gap-2">
          <span>PTO Balance:</span>
          <span className="text-[#0f172a] font-bold">16 Days Available</span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Leave Request Form */}
        <div className="lg:col-span-5 rounded-[28px] bg-[#ffffff] border border-slate-200/80 p-6 space-y-4 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
          <div className="pb-3 border-b border-slate-100">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0f172a]">
              Request Time Off
            </span>
          </div>

          {success && (
            <div className="p-3.5 rounded-2xl bg-[#ecfdf5] border border-emerald-200 text-[#065f46] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Leave request logged and routed for executive review.</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5 font-mono text-xs">
            <div>
              <label className="block text-[11px] text-[#64748b] mb-1 font-medium">Leave Category</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as 'sick' | 'pto' | 'emergency')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a] transition"
              >
                <option value="pto">Paid Time Off (PTO)</option>
                <option value="sick">Sick Leave</option>
                <option value="emergency">Emergency Absence</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#64748b] mb-1 font-medium">Start Date</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a] transition"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#64748b] mb-1 font-medium">End Date</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a] transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#64748b] mb-1 font-medium">Reason &amp; Deliverable Coverage</label>
              <textarea
                rows={3}
                required
                minLength={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="State your coverage arrangement for active client deliverables..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a] transition resize-none placeholder:text-[#64748b]"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-black-pill w-full py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Leave Request'}</span>
            </button>
          </form>
        </div>

        {/* Leave Requests Stream */}
        <div className="lg:col-span-7 rounded-[28px] bg-[#ffffff] border border-slate-200/80 p-6 space-y-4 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0f172a]">
              Department Leave Ledger
            </span>
            <span className="text-[11px] font-mono text-[#475569] bg-[#f8fafc] px-2.5 py-0.5 rounded-full border border-slate-200">
              {leaveRequests.length} Active Records
            </span>
          </div>

          <div className="space-y-3">
            {leaveRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-2xl border border-slate-200/80 bg-[#f8fafc] hover:border-slate-300 transition space-y-2 text-xs"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#0f172a] text-sm">{req.userName}</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full border uppercase bg-[#eff6ff] text-[#1e40af] border-blue-200 font-bold">
                      {req.leaveType}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full uppercase border font-semibold ${
                      req.status === 'approved'
                        ? 'bg-[#ecfdf5] text-[#065f46] border-emerald-200'
                        : req.status === 'rejected'
                        ? 'bg-[#fff1f2] text-[#9f1239] border-rose-200'
                        : 'bg-[#fffbeb] text-[#92400e] border-amber-200'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <div className="text-[11px] text-[#64748b] font-mono">
                  <span>Schedule: {req.startDate} → {req.endDate}</span>
                  <p className="mt-1 text-[#475569] font-sans text-xs">{req.reason}</p>
                </div>

                {isFounder && req.status === 'pending' && (
                  <div className="pt-2 border-t border-slate-200/70 flex items-center gap-2 font-mono">
                    <button
                      type="button"
                      onClick={() => void handleApprove(req.id)}
                      className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 text-white text-[11px] font-bold transition flex items-center gap-1 shadow-sm cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReject(req.id)}
                      className="px-3.5 py-1.5 rounded-full bg-[#fff1f2] hover:bg-rose-100 text-[#9f1239] border border-rose-200 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
            {leaveRequests.length === 0 && (
              <div className="py-10 text-center text-xs text-[#64748b] bg-[#f8fafc] rounded-2xl border border-dashed border-slate-200">
                No leave requests recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
