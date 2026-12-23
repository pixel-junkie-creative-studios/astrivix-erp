'use client';

import React, { useState, useEffect } from 'react';
import { useErp } from '@/lib/store';
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  FileText,
  ChevronRight,
  X,
  Send,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

interface ReportReminderPillProps {
  onOpenReportTab?: () => void;
}

export const ReportReminderPill: React.FC<ReportReminderPillProps> = ({
  onOpenReportTab,
}) => {
  const { currentUser, hasSubmittedDailyReport, submitDailyDrop } = useErp();

  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const [wins, setWins] = useState('');
  const [blockers, setBlockers] = useState('');
  const [planTomorrow, setPlanTomorrow] = useState('');
  const [metrics, setMetrics] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const submitted = hasSubmittedDailyReport();

  const totalMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const isPast4pm = totalMinutes >= 960;

  const handleAutoFill = () => {
    if (currentUser.role === 'marketing_exec' || currentUser.role === 'intern' || currentUser.role === 'marketer') {
      setWins('Executed Meta & Google creative batches for DDCC Clinic, D4 Princess Tower, and Peekaboo.');
      setBlockers('Awaiting final client sign-off on next batch of reels.');
      setPlanTomorrow('Scale top-performing ad hooks and compile lead quality metrics.');
      setMetrics('3 Active Retainers | 24 Leads Logged');
    } else if (currentUser.id === 'user-akshay' || currentUser.role === 'bdm') {
      setWins('Conducted client acquisition reviews and advanced monthly retainer proposals.');
      setBlockers('None reported.');
      setPlanTomorrow('Follow up on pending client invoices and lead pipeline stages.');
      setMetrics('3 Client Calls | ₹63,000 Active Retainers');
    } else {
      setWins('Tracked operational milestones and validated team deliverables across active client accounts.');
      setBlockers('None reported.');
      setPlanTomorrow('Coordinate pipeline reviews and shift attendance verification.');
      setMetrics('100% On-Track Deliverables');
    }
  };

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wins.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await submitDailyDrop({
        department: currentUser.department || 'Operations & Growth',
        wins: wins.trim(),
        blockers: blockers.trim() || 'None reported.',
        planTomorrow: planTomorrow.trim() || 'Continue scheduled execution.',
        metrics: metrics.trim() || 'Logged on schedule',
        tags: ['Daily Report', currentUser.department ? currentUser.department.split(' ')[0] : 'General'],
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to submit daily report.');
        return;
      }

      setSubmittedNotice(true);
      setTimeout(() => {
        setSubmittedNotice(false);
        setIsSubmitModalOpen(false);
      }, 1500);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isDismissed && submitted) return null;

  return (
    <>
      {/* Floating Pill Container (Daylight Studio Ceramic) */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2 max-w-md pointer-events-auto">
        <div
          className={`group flex items-center gap-3 px-4 py-2.5 rounded-full border shadow-[0_12px_32px_rgba(15,23,42,0.12)] transition-all duration-300 ${
            submitted
              ? 'bg-[#ffffff] border-emerald-200 text-[#065f46]'
              : isPast4pm
              ? 'bg-[#fff1f2] border-rose-300 text-[#9f1239]'
              : 'bg-[#ffffff] border-slate-200 text-[#0f172a]'
          }`}
        >
          <div className="flex items-center gap-2">
            {submitted ? (
              <CheckCircle2 className="w-4 h-4 text-[#065f46] shrink-0" />
            ) : isPast4pm ? (
              <AlertTriangle className="w-4 h-4 text-[#9f1239] shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-[#92400e] shrink-0" />
            )}

            <div className="flex flex-col text-left">
              <span className="text-[11px] font-bold tracking-wide uppercase">
                {submitted
                  ? 'Daily Report Submitted'
                  : isPast4pm
                  ? '4:00 PM Alert: Report Overdue'
                  : 'Daily Report → Head of Growth'}
              </span>
              <span
                className={`text-[10px] font-mono ${
                  submitted ? 'text-[#065f46]/80' : isPast4pm ? 'text-[#9f1239]/80' : 'text-[#64748b]'
                }`}
              >
                {submitted
                  ? '09:30 AM – 04:00 PM Shift Clear'
                  : isPast4pm
                  ? 'Mandatory before 4:00 PM clock-out'
                  : 'Shift: 09:30 AM – 04:00 PM'}
              </span>
            </div>
          </div>

          {!submitted ? (
            <div className="flex items-center gap-1.5">
              {onOpenReportTab && (
                <button
                  type="button"
                  onClick={onOpenReportTab}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#f1f5f9] hover:bg-slate-200 text-[#0f172a] transition cursor-pointer"
                >
                  Review
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setIsSubmitModalOpen(true);
                }}
                className={`text-xs font-semibold px-3 py-1 rounded-full transition-all flex items-center gap-1 shadow-sm cursor-pointer ${
                  isPast4pm
                    ? 'bg-[#9f1239] hover:bg-rose-900 text-white'
                    : 'bg-[#0f172a] hover:bg-slate-800 text-white'
                }`}
              >
                <span>Submit Now</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsDismissed(true)}
              title="Dismiss reminder"
              className="ml-1 p-1 rounded-full hover:bg-emerald-50 text-[#065f46] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm">
          <div className="relative w-full max-w-xl bg-[#ffffff] border border-slate-200 rounded-[28px] shadow-2xl p-6 text-[#0f172a]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isPast4pm ? 'bg-[#fff1f2] text-[#9f1239]' : 'bg-[#f1f5f9] text-[#0f172a]'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#0f172a]">Standard Daily Work Report</h3>
                  <p className="text-xs text-[#64748b]">
                    Common Daily Report Format → Head of Growth (Akshay Kamal) • Shift 9:30 AM – 4:00 PM
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSubmitModalOpen(false)}
                className="p-1.5 rounded-full text-[#64748b] hover:text-[#0f172a] hover:bg-[#f1f5f9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedNotice ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <CheckCircle2 className="w-12 h-12 text-[#065f46] mb-3" />
                <h4 className="text-lg font-extrabold text-[#065f46]">Daily Report Submitted Successfully</h4>
                <p className="text-xs text-[#64748b] mt-1">Sent to Head of Growth. Clock-out clearance unlocked.</p>
              </div>
            ) : (
              <form onSubmit={(e) => void handleQuickSubmit(e)} className="mt-4 space-y-3.5">
                {errorMsg && (
                  <div className="p-3 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#64748b] font-mono">
                    Logged by: <strong className="text-[#0f172a]">{currentUser.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleAutoFill}
                    className="text-xs text-[#0f172a] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Load Role Template
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    1. Key Deliverables &amp; Wins Completed Today *
                  </label>
                  <textarea
                    rows={2}
                    required
                    minLength={2}
                    value={wins}
                    onChange={(e) => setWins(e.target.value)}
                    placeholder="e.g. Conducted 3 client walkthroughs, optimized ad spend, finalized deliverable..."
                    className="w-full text-xs px-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-2xl focus:outline-none focus:border-[#0f172a] text-[#0f172a] placeholder:text-[#64748b]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    2. Blockers or Escalations (if any)
                  </label>
                  <input
                    type="text"
                    value={blockers}
                    onChange={(e) => setBlockers(e.target.value)}
                    placeholder="None, or specify pending asset / client sign-off"
                    className="w-full text-xs px-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-2xl focus:outline-none focus:border-[#0f172a] text-[#0f172a] placeholder:text-[#64748b]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    3. Action Items Planned for Tomorrow
                  </label>
                  <input
                    type="text"
                    value={planTomorrow}
                    onChange={(e) => setPlanTomorrow(e.target.value)}
                    placeholder="e.g. Follow up on warm outbound proposals; conduct onboarding call"
                    className="w-full text-xs px-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-2xl focus:outline-none focus:border-[#0f172a] text-[#0f172a] placeholder:text-[#64748b]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    4. Daily Performance Metrics / Numbers
                  </label>
                  <input
                    type="text"
                    value={metrics}
                    onChange={(e) => setMetrics(e.target.value)}
                    placeholder="e.g. 24 Leads Generated | 3 Client Calls"
                    className="w-full text-xs px-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-2xl focus:outline-none focus:border-[#0f172a] text-[#0f172a] placeholder:text-[#64748b]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold rounded-full bg-[#f1f5f9] text-[#475569] hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-black-pill text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Submitting...' : 'Send to Head of Growth'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
