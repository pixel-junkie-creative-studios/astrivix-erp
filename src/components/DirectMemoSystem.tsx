'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { MemoCategory, MemoPriority } from '@/types';
import { FOUNDER_CONFIG } from '@/lib/constants';
import {
  FileText,
  Send,
  CheckCircle2,
  Shield,
  Clock,
  ArrowRight,
  Info,
  ShieldCheck,
} from 'lucide-react';

export const DirectMemoSystem: React.FC = () => {
  const { currentUser, memos, submitDirectMemo } = useErp();

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<MemoCategory>('budget_approval');
  const [priority, setPriority] = useState<MemoPriority>('medium');
  const [details, setDetails] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const myMemos = memos.filter((m) => m.submitterId === currentUser.id || currentUser.role === 'founder');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !details.trim()) return;

    submitDirectMemo({
      category,
      priority,
      subject,
      details,
    });

    setSubject('');
    setDetails('');
    setSubmittedSuccess(true);
    setTimeout(() => setSubmittedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6 animate-in fade-in pb-12 font-sans">
      {/* Header */}
      <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Team Memos
            </h1>
            <span className="text-[11px] font-mono text-black bg-[#a3e635] px-2.5 py-0.5 rounded-full font-bold">
              Approvals
            </span>
          </div>
          <p className="text-xs text-[#848e9f] mt-1 font-mono">
            Send structured proposals and budget requests to Dwaiiypayan ({FOUNDER_CONFIG.email}).
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-[#a3e635] px-4 py-2 rounded-full bg-[#0b0d11] border border-white/[0.06]">
          <Shield className="w-3.5 h-3.5" />
          <span>Formal SLA Review Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Memo Submission Form */}
        <div className="lg:col-span-5 p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] shadow-xl space-y-4">
          <div className="pb-3.5 border-b border-white/[0.06]">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
              Draft Executive Memo
            </span>
          </div>

          {submittedSuccess && (
            <div className="p-3.5 rounded-2xl bg-[#1a1e28] border border-[#a3e635]/40 text-[#a3e635] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Direct Memo dispatched to Executive Queue.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 font-mono text-xs">
            <div>
              <label className="block text-[11px] text-[#848e9f] mb-1">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Contract Discount Authorization for Starlight Bio"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MemoCategory)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
                >
                  <option value="budget_approval">Budget Approval</option>
                  <option value="client_escalation">Client Escalation</option>
                  <option value="strategic_decision">Strategic Decision</option>
                  <option value="sop_revision">SOP Revision</option>
                  <option value="hiring">Hiring / Role Clearance</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as MemoPriority)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
                >
                  <option value="low">Low (Standard)</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#848e9f] mb-1">Context & Proposed Action</label>
              <textarea
                rows={5}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="State the financial or technical facts, expected ROI, and requested action..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#0b0d11] border border-white/[0.06] text-[11px] text-[#848e9f]">
              Direct Recipient: <span className="text-white font-semibold">{FOUNDER_CONFIG.name}</span> ({FOUNDER_CONFIG.email})
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#a3e635] hover:bg-[#bef264] text-black font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-[#a3e635]/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Direct Memo</span>
            </button>
          </form>
        </div>

        {/* Memo Ledger */}
        <div className="lg:col-span-7 p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] shadow-xl space-y-4">
          <div className="pb-3.5 border-b border-white/[0.06] flex items-center justify-between font-mono text-xs">
            <span className="font-bold uppercase tracking-wider text-white">
              Submitted Memos Ledger
            </span>
            <span className="text-[#848e9f]">
              {myMemos.length} Records
            </span>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {myMemos.map((memo) => {
              const isUrgent = memo.priority === 'urgent';
              return (
                <div
                  key={memo.id}
                  className="p-4 rounded-2xl bg-[#1a1e28] border border-white/[0.06] hover:border-white/[0.14] transition space-y-2.5 text-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-mono text-[11px]">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full border uppercase font-bold text-[10px] ${
                          isUrgent
                            ? 'text-rose-400 border-rose-500/40 bg-rose-500/10'
                            : 'text-[#a3e635] border-[#a3e635]/40 bg-[#a3e635]/10'
                        }`}
                      >
                        {memo.priority}
                      </span>
                      <span className="text-[#848e9f] uppercase bg-[#14171f] px-2 py-0.5 rounded-md border border-white/[0.05]">
                        {memo.category.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full border uppercase font-bold text-[10px] ${
                          memo.status === 'approved'
                            ? 'text-[#a3e635] border-[#a3e635]/40 bg-[#a3e635]/10'
                            : memo.status === 'rejected'
                            ? 'text-rose-400 border-rose-500/40 bg-rose-500/10'
                            : 'text-amber-400 border-amber-500/40 bg-amber-500/10'
                        }`}
                      >
                        {memo.status}
                      </span>
                      <span className="text-[#848e9f]">{memo.createdAt}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-white text-sm">{memo.subject}</h4>
                    <p className="text-[#cbd5e1] mt-1 leading-relaxed text-xs">{memo.details}</p>
                  </div>

                  {memo.founderResponse && (
                    <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-950/30 to-black/40 border border-amber-500/30 text-amber-200 font-sans text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Dwaiiypayan Chakrabhorthy • Executive Director Seal</span>
                      </div>
                      <p className="leading-relaxed font-mono">{memo.founderResponse}</p>
                    </div>
                  )}

                  <div className="text-[10px] font-mono text-[#848e9f] flex items-center justify-between pt-1">
                    <span>Submitter: {memo.submitterName}</span>
                    <span>Recipient: Dwaiiypayan Chakrabhorthy</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
