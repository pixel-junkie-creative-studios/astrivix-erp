'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Send,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';

interface ClockOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenReport?: () => void;
}

export const ClockOutModal: React.FC<ClockOutModalProps> = ({
  isOpen,
  onClose,
  onOpenReport,
}) => {
  const {
    currentUser,
    canClockOut,
    clockOut,
    requestEarlyClockOut,
    earlyClockOutRequests,
  } = useErp();

  const [targetManager, setTargetManager] = useState<'romy' | 'akshay'>('romy');
  const [earlyReason, setEarlyReason] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  if (!isOpen) return null;

  const todayUtc = new Date().toISOString().slice(0, 10);
  const clockCheck = canClockOut();
  const myPendingRequest = earlyClockOutRequests.find(
    (r) =>
      r.userId === currentUser.id &&
      r.status === 'pending' &&
      r.requestedAt.slice(0, 10) === todayUtc
  );
  const myApprovedRequest = earlyClockOutRequests.find(
    (r) =>
      r.userId === currentUser.id &&
      r.status === 'approved' &&
      r.requestedAt.slice(0, 10) === todayUtc
  );

  const handleExecuteClockOut = async () => {
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const res = await clockOut(currentUser.id);
      if (res.ok) {
        onClose();
      } else {
        setErrorMsg(
          res.error ||
            'Clock-out blocked. Submit today’s Daily Report or obtain Founder approval.'
        );
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleSendEarlyRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!earlyReason.trim()) return;
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const res = await requestEarlyClockOut(earlyReason.trim(), targetManager);
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not submit early clock-out request.');
        return;
      }
      setSubmittedNotice(
        `Early clock-out request submitted to ${
          targetManager === 'akshay' ? 'Akshay Kamal (Head of Growth)' : 'Romy Roy (Operations)'
        }. Clock-out unlocks once approved.`
      );
      setEarlyReason('');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-[28px] bg-[#ffffff] border border-slate-900/[0.08] p-6 shadow-2xl space-y-5 font-sans text-[#0f172a]">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-900/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0f172a] tracking-tight">
                Clock-Out Authorization
              </h3>
              <p className="text-xs text-[#64748b] font-mono mt-0.5">
                Standard Shift · 09:30 AM – 04:00 PM UTC
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-[#f1f5f9] hover:bg-slate-200 flex items-center justify-center text-[#475569] hover:text-[#0f172a] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Alert Banner */}
        {clockCheck.allowed ? (
          <div className="p-4 rounded-2xl badge-emerald space-y-1 text-xs">
            <div className="flex items-center gap-2 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Clock-Out Cleared</span>
            </div>
            <p>
              {myApprovedRequest
                ? `Early clock-out authorized by ${myApprovedRequest.reviewedBy || 'Founder'}. You may clock out now.`
                : 'Today’s Daily Work Report is verified. You are authorized to clock out.'}
            </p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl badge-amber space-y-1.5 text-xs">
            <div className="flex items-center gap-2 font-bold">
              <ShieldAlert className="w-4 h-4" />
              <span>Standard Clock-Out Locked</span>
            </div>
            <p className="leading-relaxed">
              Submit today’s <strong>Daily Work Report</strong> to unlock clock-out, or request
              early departure authorization from Romy Roy (007) or Akshay Kamal (003).
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl badge-rose text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {submittedNotice && (
          <div className="p-3 rounded-xl badge-emerald text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{submittedNotice}</span>
          </div>
        )}

        {myPendingRequest && !clockCheck.allowed && (
          <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] text-xs space-y-1.5">
            <div className="flex items-center justify-between font-bold text-[#0f172a]">
              <span>Early Clock-Out Request Pending</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full badge-amber">
                Awaiting Review
              </span>
            </div>
            <div className="text-[#475569]">
              Approver:{' '}
              <strong className="text-[#0f172a]">
                {myPendingRequest.targetManager === 'akshay'
                  ? 'Akshay Kamal (003)'
                  : 'Romy Roy (007)'}
              </strong>
            </div>
            <div className="text-[#64748b] italic">&ldquo;{myPendingRequest.reason}&rdquo;</div>
          </div>
        )}

        {!clockCheck.allowed ? (
          <div className="space-y-4">
            {/* Option 1: Open Daily Report */}
            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[#0f172a] block">
                  Option 1: Submit Today’s Daily Report
                </span>
                <span className="text-[11px] text-[#64748b] block mt-0.5">
                  Completing your EOD report immediately unlocks clock-out.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenReport) onOpenReport();
                }}
                className="btn-black-pill px-3.5 py-2 text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <span>Open Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Option 2: Early Clock-Out Request */}
            {!myPendingRequest && (
              <form
                onSubmit={handleSendEarlyRequest}
                className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] space-y-3"
              >
                <span className="text-xs font-bold text-[#0f172a] block">
                  Option 2: Request Early Clock-Out Approval
                </span>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-[#64748b] block uppercase">
                    Approving Founder *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTargetManager('romy')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold transition text-left border cursor-pointer ${
                        targetManager === 'romy'
                          ? 'bg-[#0f172a] text-white border-[#0f172a]'
                          : 'bg-[#ffffff] text-[#475569] border-slate-900/[0.08] hover:text-[#0f172a]'
                      }`}
                    >
                      Romy Roy (007)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTargetManager('akshay')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold transition text-left border cursor-pointer ${
                        targetManager === 'akshay'
                          ? 'bg-[#0f172a] text-white border-[#0f172a]'
                          : 'bg-[#ffffff] text-[#475569] border-slate-900/[0.08] hover:text-[#0f172a]'
                      }`}
                    >
                      Akshay Kamal (003)
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-[#64748b] block uppercase">
                    Reason for Early Departure *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    placeholder="e.g., Medical appointment or pre-authorized client visit"
                    value={earlyReason}
                    onChange={(e) => setEarlyReason(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#ffffff] border border-slate-900/[0.12] text-xs text-[#0f172a] placeholder-[#64748b]/70 focus:outline-none focus:border-[#0f172a]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!earlyReason.trim() || isBusy}
                  className="w-full btn-black-pill py-2.5 text-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isBusy ? 'Sending...' : 'Send Request to Founder'}</span>
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="pt-1">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleExecuteClockOut}
              className="w-full py-3 rounded-full bg-[#9f1239] hover:bg-[#881337] text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Clock className="w-4 h-4" />
              <span>{isBusy ? 'Recording Clock-Out...' : 'Confirm Clock Out'}</span>
            </button>
          </div>
        )}

        <div className="pt-2 border-t border-slate-900/[0.08] text-center">
          <span className="text-[11px] text-[#64748b] font-mono">
            Astrivix Workspace Attendance &amp; EOD Protocol
          </span>
        </div>
      </div>
    </div>
  );
};
