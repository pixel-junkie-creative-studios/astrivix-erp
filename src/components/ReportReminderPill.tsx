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
  ShieldAlert,
} from 'lucide-react';

interface ReportReminderPillProps {
  onOpenReportTab?: () => void;
}

export const ReportReminderPill: React.FC<ReportReminderPillProps> = ({
  onOpenReportTab,
}) => {
  const { currentUser, hasSubmittedDailyReport, submitDailyDrop } = useErp();

  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [forceAfter4pm, setForceAfter4pm] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Form states for in-pill quick submission
  const [wins, setWins] = useState('');
  const [blockers, setBlockers] = useState('');
  const [planTomorrow, setPlanTomorrow] = useState('');
  const [metrics, setMetrics] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  // Update clock every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const submitted = hasSubmittedDailyReport();

  // Working hours check
  const currentHour = currentTime.getHours();
  const currentMinute = currentTime.getMinutes();
  const totalMinutes = currentHour * 60 + currentMinute;

  // 10:00 AM = 600 mins, 4:00 PM = 960 mins, 4:30 PM = 990 mins
  const isPast4pm = forceAfter4pm || totalMinutes >= 960;
  const isWorkingHours = (totalMinutes >= 600 && totalMinutes <= 1020) || forceAfter4pm;

  // Auto fill preset template according to user role
  const handleAutoFill = () => {
    if (currentUser.id === 'user-jithin' || currentUser.role === 'marketer') {
      setWins('Optimized Meta & Google Search campaigns. Generated 24 qualified B2B leads at 4.6x ROAS. Refined ad creatives.');
      setBlockers('Awaiting high-resolution client approval assets.');
      setPlanTomorrow('Scale top-performing Meta carousel ad set; review lead quality score with Akshay.');
      setMetrics('4.6x ROAS | ₹18,000 Ad Spend | 24 Qualified Leads');
    } else if (currentUser.id === 'user-akshay' || currentUser.role === 'bdm') {
      setWins('Conducted 3 enterprise client walkthroughs. Advanced Starlight Bio proposal to contract stage.');
      setBlockers('Awaiting legal review of payment terms.');
      setPlanTomorrow('Follow up on 5 warm outbound proposals; conduct discovery call with Apex FinTech.');
      setMetrics('3 Client Calls | ₹14,50,000 Pipeline Value');
    } else {
      setWins('Tracked client acquisition operational milestones and validated daily project deliverables.');
      setBlockers('None reported.');
      setPlanTomorrow('Coordinate pipeline reviews and client onboarding sequences.');
      setMetrics('100% On-Track Deliverables');
    }
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wins.trim()) return;

    submitDailyDrop({
      department: currentUser.department || 'Client Acquisition Team',
      wins,
      blockers: blockers || 'None reported.',
      planTomorrow: planTomorrow || 'Continue scheduled execution.',
      metrics: metrics || 'Logged on schedule',
      tags: ['Daily Report', currentUser.department ? currentUser.department.split(' ')[0] : 'General'],
    });

    setSubmittedNotice(true);
    setTimeout(() => {
      setSubmittedNotice(false);
      setIsSubmitModalOpen(false);
    }, 1500);
  };

  // If dismissed and already submitted, hide
  if (isDismissed && submitted) return null;

  return (
    <>
      {/* Floating Pill Container (Bottom-Right, non-blocking) */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2 max-w-md pointer-events-auto">
        <div
          className={`group flex items-center gap-3 px-4 py-2.5 rounded-full backdrop-blur-xl border shadow-2xl transition-all duration-300 ${
            submitted
              ? 'bg-white border-emerald-200 text-emerald-800'
              : isPast4pm
              ? 'bg-rose-950/90 border-rose-500/60 text-rose-100 shadow-rose-950/50 animate-pulse'
              : 'bg-white border-slate-200 text-slate-800 shadow-[0_10px_30px_rgba(15,23,42,0.08)]'
          }`}
        >
          {/* Status Indicator */}
          <div className="flex items-center gap-2">
            {submitted ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : isPast4pm ? (
              <div className="relative flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping absolute" />
                <AlertTriangle className="w-4 h-4 text-rose-400 relative z-10 shrink-0" />
              </div>
            ) : (
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            )}

            <div className="flex flex-col text-left">
              <span className="text-[11px] font-semibold tracking-wide uppercase">
                {submitted
                  ? 'Daily Report Submitted'
                  : isPast4pm
                  ? '⚠️ 4:00 PM Alert: Report Overdue'
                  : 'Daily Report → Head of Growth'}
              </span>
              <span className="text-[10px] text-zinc-300/80 font-mono">
                {submitted
                  ? '09:30 AM – 04:00 PM Shift Clear'
                  : isPast4pm
                  ? 'Mandatory before 4:00 PM clock-out'
                  : 'Shift: 09:30 AM – 04:00 PM'}
              </span>
            </div>
          </div>

          {/* Action Button */}
          {!submitted ? (
            <button
              onClick={() => setIsSubmitModalOpen(true)}
              className={`ml-1 text-xs font-semibold px-3 py-1 rounded-full transition-all flex items-center gap-1.5 shadow-sm ${
                isPast4pm
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/50'
                  : 'bg-[#0f172a] hover:bg-slate-800 text-white shadow-md'
              }`}
            >
              <span>Submit Now</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={() => setIsDismissed(true)}
              title="Dismiss reminder"
              className="ml-1 p-1 rounded-full hover:bg-white/10 text-emerald-300 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Founder Test Mode Toggle */}
          <button
            onClick={() => setForceAfter4pm((prev) => !prev)}
            title="Toggle simulated 4:00 PM red alert"
            className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-zinc-400 hover:text-white border border-white/10"
          >
            {forceAfter4pm ? 'Reset Time' : 'Test 4PM'}
          </button>
        </div>
      </div>

      {/* Quick In-Pill Daily Report Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-xl bg-[#11121c] border border-white/10 rounded-2xl shadow-2xl p-6 text-white">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isPast4pm ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-100 text-slate-800'}`}>
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-base">Standard Daily Work Report</h3>
                  <p className="text-xs text-zinc-400">
                    Common Daily Report Format → Head of Growth (Akshay Kamal) • Shift 9:30 AM – 4:00 PM
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSubmitModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedNotice ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-bounce mb-3" />
                <h4 className="text-lg font-semibold text-emerald-300">Daily Report Submitted Successfully</h4>
                <p className="text-xs text-zinc-400 mt-1">Clock-out clearance unlocked for today.</p>
              </div>
            ) : (
              <form onSubmit={handleQuickSubmit} className="mt-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-400 font-mono">
                    Logged by: <strong className="text-white">{currentUser.name}</strong> ({currentUser.designation})
                  </span>
                  <button
                    type="button"
                    onClick={handleAutoFill}
                    className="text-xs text-slate-800 hover:text-black flex items-center gap-1 font-medium"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Load Role Template
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    1. Key Deliverables & Wins Completed Today *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={wins}
                    onChange={(e) => setWins(e.target.value)}
                    placeholder="e.g. Conducted 3 client walkthroughs, optimized ad spend, finalized contract..."
                    className="w-full text-xs px-3 py-2 bg-black/40 border border-white/10 rounded-lg focus:outline-none focus:border-slate-400 text-white placeholder:text-zinc-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    2. Blockers or Escalations (if any)
                  </label>
                  <input
                    type="text"
                    value={blockers}
                    onChange={(e) => setBlockers(e.target.value)}
                    placeholder="None, or specify pending asset / client sign-off"
                    className="w-full text-xs px-3 py-2 bg-black/40 border border-white/10 rounded-lg focus:outline-none focus:border-slate-400 text-white placeholder:text-zinc-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    3. Action Items Planned for Tomorrow
                  </label>
                  <input
                    type="text"
                    value={planTomorrow}
                    onChange={(e) => setPlanTomorrow(e.target.value)}
                    placeholder="e.g. Follow up on 5 warm outbound proposals; conduct onboarding call"
                    className="w-full text-xs px-3 py-2 bg-black/40 border border-white/10 rounded-lg focus:outline-none focus:border-slate-400 text-white placeholder:text-zinc-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    4. Daily Performance Metrics / Numbers
                  </label>
                  <input
                    type="text"
                    value={metrics}
                    onChange={(e) => setMetrics(e.target.value)}
                    placeholder="e.g. 24 Leads Generated | 4.6x ROAS | 3 Enterprise Demos"
                    className="w-full text-xs px-3 py-2 bg-black/40 border border-white/10 rounded-lg focus:outline-none focus:border-slate-400 text-white placeholder:text-zinc-600"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="px-4 py-2 text-xs font-medium rounded-lg text-zinc-400 hover:text-white hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#0f172a] hover:bg-slate-800 text-white flex items-center gap-1.5 shadow-md"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Submit & Authorize Clock-Out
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
