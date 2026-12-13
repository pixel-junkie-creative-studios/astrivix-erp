'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  X,
  Send,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  ShieldCheck,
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
    hasSubmittedDailyReport,
    hasApprovedEarlyClockOut,
  } = useErp();

  const [activeTab, setActiveTab] = useState<'early_request' | 'info'>('early_request');
  const [targetManager, setTargetManager] = useState<'romy' | 'akshay'>('romy');
  const [earlyReason, setEarlyReason] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const clockCheck = canClockOut();
  const myPendingRequest = earlyClockOutRequests.find(
    (r) => r.userId === currentUser.id && r.status === 'pending'
  );
  const myApprovedRequest = earlyClockOutRequests.find(
    (r) => r.userId === currentUser.id && r.status === 'approved'
  );
  const reportSubmitted = hasSubmittedDailyReport();

  const handleExecuteClockOut = () => {
    const success = clockOut();
    if (success) {
      onClose();
    }
  };

  const handleSendEarlyRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!earlyReason.trim()) return;

    requestEarlyClockOut(earlyReason.trim(), targetManager);
    setSubmittedNotice(
      `Early clock-out request submitted to ${
        targetManager === 'akshay' ? 'Akshay Kamal (BDM)' : 'Romy Roy (Operations)'
      }. You will be notified upon approval.`
    );
    setEarlyReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg rounded-[28px] bg-[#141722] border border-white/10 p-6 shadow-2xl space-y-5 font-sans">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-lime-500/15 border border-lime-500/30 flex items-center justify-center text-lime-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Clock-Out Authorization
              </h3>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                Client Acquisition Team • Working Hours: 10:00 AM – 4:30 PM
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Alert Banner */}
        {clockCheck.allowed ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-1 text-xs">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Clock-Out Cleared</span>
            </div>
            <p className="text-zinc-300">
              {myApprovedRequest
                ? `Early clock-out authorized by ${myApprovedRequest.reviewedBy || 'Manager'}. You may clock out now.`
                : 'Standardized Daily Work Report verified. You are authorized to clock out.'}
            </p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-1.5 text-xs">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <ShieldAlert className="w-4 h-4" />
              <span>Standard Clock-Out Locked</span>
            </div>
            <p className="text-zinc-300 leading-relaxed">
              Standard shift runs until <strong>4:30 PM</strong> and requires your <strong>standardized Daily Work Report</strong>. To leave prior to 4:30 PM, you must obtain sign-off from the Operations Manager or Business Development Manager.
            </p>
          </div>
        )}

        {/* Notice Message if just submitted */}
        {submittedNotice && (
          <div className="p-3 rounded-xl bg-lime-500/15 border border-lime-500/30 text-xs text-lime-300 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-lime-400 shrink-0 mt-0.5" />
            <span>{submittedNotice}</span>
          </div>
        )}

        {/* If pending approval exists */}
        {myPendingRequest && !clockCheck.allowed && (
          <div className="p-4 rounded-2xl bg-lime-600/10 border border-lime-500/30 text-xs font-mono space-y-2">
            <div className="flex items-center justify-between text-lime-300 font-bold">
              <span>Approval Request Active</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Awaiting Manager Review
              </span>
            </div>
            <div className="text-zinc-300">
              Requested from: <strong>{myPendingRequest.targetManager === 'akshay' ? 'Akshay Kamal (BDM)' : 'Romy Roy (Operations)'}</strong>
            </div>
            <div className="text-zinc-400 italic">"{myPendingRequest.reason}"</div>
          </div>
        )}

        {/* Action Blocks */}
        {!clockCheck.allowed ? (
          <div className="space-y-4">
            {/* Option 1: Submit Daily Report to unlock normal clock out */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-white block">
                  Option 1: Complete Daily Work Report
                </span>
                <span className="text-[11px] text-zinc-400 block mt-0.5">
                  Submitting your 4-part EOD report unlocks standard clock-out.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenReport) onOpenReport();
                }}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-1.5 transition shrink-0"
              >
                <span>Open Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Option 2: Request Early Clock Out from Manager */}
            {!myPendingRequest && (
              <form onSubmit={handleSendEarlyRequest} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-3">
                <span className="text-xs font-bold text-white block">
                  Option 2: Request Early Clock-Out Approval
                </span>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-zinc-400 block">
                    SELECT APPROVING MANAGER *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTargetManager('romy')}
                      className={`py-2 px-3 rounded-xl text-xs font-mono transition text-left border ${
                        targetManager === 'romy'
                          ? 'bg-lime-600/30 text-white border-lime-500 font-bold'
                          : 'bg-black/40 text-zinc-400 border-white/5 hover:text-white'
                      }`}
                    >
                      Romy Roy (Operations)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTargetManager('akshay')}
                      className={`py-2 px-3 rounded-xl text-xs font-mono transition text-left border ${
                        targetManager === 'akshay'
                          ? 'bg-lime-600/30 text-white border-lime-500 font-bold'
                          : 'bg-black/40 text-zinc-400 border-white/5 hover:text-white'
                      }`}
                    >
                      Akshay Kamal (BDM)
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-zinc-400 block">
                    REASON FOR EARLY DEPARTURE *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Personal emergency, doctor appointment, pre-authorized client visit"
                    value={earlyReason}
                    onChange={(e) => setEarlyReason(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-lime-400 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!earlyReason.trim()}
                  className="w-full py-2.5 rounded-xl bg-lime-600 hover:bg-lime-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 disabled:opacity-50 shadow-md shadow-lime-600/20"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Request to Manager</span>
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="pt-2">
            <button
              onClick={handleExecuteClockOut}
              className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs transition shadow-lg shadow-rose-500/25 flex items-center justify-center gap-2"
            >
              <Clock className="w-4 h-4" />
              <span>Confirm Clock Out</span>
            </button>
          </div>
        )}

        <div className="pt-2 border-t border-white/[0.06] text-center">
          <span className="text-[11px] text-zinc-500 font-mono">
            Astrivix Workspace Attendance &amp; EOD Protocol
          </span>
        </div>

      </div>
    </div>
  );
};
