'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { AVAILABLE_AVATARS } from '@/lib/constants';
import {
  CheckCircle2,
  Tag,
  Send,
  Plus,
  Clock,
  AlertCircle,
  FileCheck2,
} from 'lucide-react';

function getInitials(name?: string): string {
  if (!name) return 'A';
  const clean = name.replace(/\[\d+\]/g, '').replace(/[\(\[\{].*?[\)\]\}]/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'A';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const DailyDropModule: React.FC = () => {
  const { currentUser, dailyDrops, submitDailyDrop } = useErp();

  const [wins, setWins] = useState('');
  const [blockers, setBlockers] = useState('');
  const [planTomorrow, setPlanTomorrow] = useState('');
  const [metrics, setMetrics] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handlePresetTemplate = () => {
    if (currentUser.id === 'user-jithin' || currentUser.role === 'marketer') {
      setWins('Managed daily ad spend (₹18,000) across Meta and Google Search. Generated 24 qualified B2B leads at 4.6x ROAS. Refined high-converting ad copy.');
      setBlockers('Awaiting final video assets for next week retargeting campaign.');
      setPlanTomorrow('Scale top-performing Meta carousel ad set; review lead quality score with Akshay.');
      setMetrics('4.6x ROAS | ₹18,000 Ad Spend | 24 Qualified Leads');
    } else if (currentUser.id === 'user-akshay' || currentUser.role === 'founder' || currentUser.role === 'bdm') {
      setWins('Conducted 3 enterprise client walkthroughs. Advanced Starlight Bio proposal to contract stage.');
      setBlockers('Awaiting client sign-off on payment terms.');
      setPlanTomorrow('Follow up on 5 warm outbound proposals; conduct discovery call with Apex FinTech.');
      setMetrics('3 Client Calls | ₹14,50,000 Pipeline Value');
    } else {
      setWins('Synchronized client acquisition onboarding workflows and tracked team deliverables.');
      setBlockers('None reported.');
      setPlanTomorrow('Review campaign analytics and audit client milestone delivery.');
      setMetrics('100% On-Track Deliverables');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wins.trim()) return;

    submitDailyDrop({
      department: currentUser.department || 'Client Acquisition Team',
      wins,
      blockers: blockers || 'None reported.',
      planTomorrow: planTomorrow || 'Continue scheduled execution.',
      metrics: metrics || 'Logged on schedule',
      tags: ['Daily Report', currentUser.department.split(' ')[0]],
    });

    setWins('');
    setBlockers('');
    setPlanTomorrow('');
    setMetrics('');
    setSubmittedSuccess(true);
    setTimeout(() => setSubmittedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 animate-in fade-in pb-12 font-sans">
      {/* Schedule & Working Hours Reminder Banner */}
      <div className="p-4 rounded-2xl bg-lime-500/10 border border-lime-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-lime-500/20 text-lime-300 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-white flex items-center gap-2">
              <span>Working Hours: 10:00 AM – 4:30 PM</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-lime-500/20 text-lime-300 font-bold">
                Mandatory EOD Protocol
              </span>
            </div>
            <p className="text-zinc-400 text-[11px] mt-0.5">
              Reminder: All Client Acquisition Team members must submit their standardized Daily Work Report before clock-out at 4:30 PM.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePresetTemplate}
          className="px-3.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-lime-300 border border-lime-500/30 text-xs font-medium transition self-start sm:self-auto shrink-0"
        >
          Load Role Template
        </button>
      </div>

      {/* Main Grid: Standardized Form (5 cols) & Live Team Reports (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Standardized Daily Work Report Form */}
        <div className="lg:col-span-5 p-6 rounded-[26px] bg-[#161823] border border-white/5 shadow-xl space-y-4">
          <div className="pb-3 border-b border-white/[0.06] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-lime-400" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Standardized Daily Work Report
              </span>
            </div>
            <span className="text-[10px] font-mono text-lime-300 bg-lime-500/10 border border-lime-500/20 px-2 py-0.5 rounded-full font-medium">
              EMP: {currentUser.employeeId}
            </span>
          </div>

          {submittedSuccess && (
            <div className="p-3 rounded-xl bg-lime-500/15 border border-lime-500/30 text-lime-300 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-lime-400" />
              <span>Daily Work Report logged successfully for team review.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Field 1: Work Completed */}
            <div>
              <label className="block text-[11px] text-zinc-300 font-semibold mb-1">
                1. Work Completed Today *
              </label>
              <textarea
                rows={3}
                required
                value={wins}
                onChange={(e) => setWins(e.target.value)}
                placeholder="Specific tasks, campaigns, deliverables, or calls completed today..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0d14] border border-white/10 text-white text-xs focus:outline-none focus:border-lime-400 resize-none font-sans"
              />
            </div>

            {/* Field 2: Challenges & Blockers */}
            <div>
              <label className="block text-[11px] text-zinc-300 font-semibold mb-1">
                2. Challenges &amp; Blockers Encountered
              </label>
              <textarea
                rows={2}
                value={blockers}
                onChange={(e) => setBlockers(e.target.value)}
                placeholder="Roadblocks, client dependencies, or pending approvals (or type 'None')..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0d14] border border-white/10 text-white text-xs focus:outline-none focus:border-lime-400 resize-none font-sans"
              />
            </div>

            {/* Field 3: Tomorrow's Priorities */}
            <div>
              <label className="block text-[11px] text-zinc-300 font-semibold mb-1">
                3. Plan for Tomorrow *
              </label>
              <input
                type="text"
                required
                value={planTomorrow}
                onChange={(e) => setPlanTomorrow(e.target.value)}
                placeholder="Top deliverables and priorities for tomorrow's shift..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0d14] border border-white/10 text-white text-xs focus:outline-none focus:border-lime-400 font-sans"
              />
            </div>

            {/* Field 4: Key Performance Numbers / Metrics */}
            <div>
              <label className="block text-[11px] text-zinc-300 font-semibold mb-1">
                4. Key Performance Metrics / Numbers
              </label>
              <input
                type="text"
                value={metrics}
                onChange={(e) => setMetrics(e.target.value)}
                placeholder="e.g. 4.6x ROAS, ₹18k spend, 24 leads closed, 3 proposals sent..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0d14] border border-white/10 text-white text-xs focus:outline-none focus:border-lime-400 font-sans"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-lime-600 hover:bg-lime-500 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-lime-950/40"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Daily Work Report</span>
            </button>
          </form>
        </div>

        {/* Live Client Acquisition Team Daily Reports Stream */}
        <div className="lg:col-span-7 p-6 rounded-[26px] bg-[#161823] border border-white/5 shadow-xl space-y-4">
          <div className="pb-3 border-b border-white/[0.06] flex items-center justify-between text-xs">
            <span className="font-bold text-white uppercase tracking-wider">
              Client Acquisition Team Reports
            </span>
            <span className="text-zinc-500 font-mono text-[11px]">
              {dailyDrops.length} Reports on Record
            </span>
          </div>

          <div className="space-y-3.5 max-h-[640px] overflow-y-auto pr-1">
            {dailyDrops.map((drop) => {
              const avatar = AVAILABLE_AVATARS.find((a) => a.id === drop.role) || AVAILABLE_AVATARS[0];
              const hasBlocker = drop.blockers && drop.blockers !== 'None reported.' && drop.blockers !== 'None' && drop.blockers !== 'None.';

              return (
                <div
                  key={drop.id}
                  className="p-5 rounded-2xl bg-[#0f111a] border border-white/[0.04] hover:border-white/10 transition space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between text-[11px]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#1b1e2c] border border-white/10 flex items-center justify-center text-xs font-bold text-lime-300">
                        {getInitials(drop.userName)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{drop.userName}</span>
                          <span className="text-[9px] px-2 py-0.2 rounded-full border border-lime-500/20 text-lime-300 bg-lime-500/10 font-mono">
                            {drop.department}
                          </span>
                        </div>
                        <div className="text-[10px] text-zinc-500 mt-0.5">{drop.timestamp}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {drop.tags.map((t) => (
                        <span key={t} className="text-[9px] px-2 py-0.5 rounded-full bg-[#161823] text-zinc-400 border border-white/5">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#161823] border border-white/[0.03] leading-relaxed">
                    <span className="text-lime-400 font-semibold text-[11px] block mb-0.5">
                      Completed Work:
                    </span>
                    <span className="text-zinc-200">{drop.wins}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className={`p-3 rounded-xl border ${hasBlocker ? 'bg-rose-500/10 border-rose-500/25 text-rose-300' : 'bg-[#161823] border-white/[0.03] text-zinc-400'}`}>
                      <span className="text-[10px] uppercase block font-bold mb-0.5">
                        {hasBlocker ? '⚠️ Action Required / Blocker' : 'Blockers'}
                      </span>
                      <span>{drop.blockers}</span>
                    </div>

                    <div className="p-3 rounded-xl bg-[#161823] border border-white/[0.03] text-zinc-300">
                      <span className="text-[10px] uppercase text-lime-400 block font-bold mb-0.5">
                        Tomorrow's Priority
                      </span>
                      <span>{drop.planTomorrow || 'Continue scheduled execution.'}</span>
                    </div>
                  </div>

                  {drop.metrics && (
                    <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5 pt-1">
                      <Tag className="w-3.5 h-3.5 text-lime-400" />
                      <span>{drop.metrics}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
