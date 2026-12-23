'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { MemoCategory, MemoPriority, MemoStatus } from '@/types';
import { FOUNDER_CONFIG } from '@/lib/constants';
import {
  Send,
  CheckCircle2,
  Shield,
  ShieldCheck,
  AlertCircle,
  XCircle,
} from 'lucide-react';

export const DirectMemoSystem: React.FC = () => {
  const { currentUser, isFounder, memos, submitDirectMemo, respondToMemo } = useErp();

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<MemoCategory>('budget_approval');
  const [priority, setPriority] = useState<MemoPriority>('medium');
  const [details, setDetails] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [responseNotes, setResponseNotes] = useState<Record<string, string>>({});

  const myMemos = memos.filter((m) => m.submitterId === currentUser.id || isFounder);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !details.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await submitDirectMemo({
        category,
        priority,
        subject: subject.trim(),
        details: details.trim(),
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to submit direct memo.');
        return;
      }
      setSubject('');
      setDetails('');
      setSubmittedSuccess(true);
      setTimeout(() => setSubmittedSuccess(false), 2500);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRespond = async (memoId: string, status: MemoStatus) => {
    setErrorMsg(null);
    const note = responseNotes[memoId]?.trim();
    const res = await respondToMemo(memoId, status, note || undefined);
    if (!res.ok) {
      setErrorMsg(res.error || 'Failed to record memo decision.');
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-[#0f172a]">
      {/* Header */}
      <div className="p-6 rounded-[28px] bg-[#ffffff] border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-[#0f172a] tracking-tight">
              Executive Direct Memos
            </h1>
            <span className="text-[11px] font-mono text-[#065f46] bg-[#ecfdf5] border border-emerald-200/80 px-2.5 py-0.5 rounded-full font-bold">
              Approvals
            </span>
          </div>
          <p className="text-xs text-[#64748b] mt-1 font-mono">
            Send structured proposals and budget requests to {FOUNDER_CONFIG.name} ({FOUNDER_CONFIG.email}).
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-[#0f172a] px-4 py-2 rounded-full bg-[#f8fafc] border border-slate-200/80">
          <Shield className="w-3.5 h-3.5 text-[#0f172a]" />
          <span>Formal SLA Review Active</span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Memo Submission Form */}
        <div className="lg:col-span-5 p-6 rounded-[28px] bg-[#ffffff] border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] space-y-4">
          <div className="pb-3.5 border-b border-slate-100">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0f172a]">
              Draft Executive Memo
            </span>
          </div>

          {submittedSuccess && (
            <div className="p-3.5 rounded-2xl bg-[#ecfdf5] border border-emerald-200 text-[#065f46] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Direct Memo dispatched to Executive Queue.</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5 font-mono text-xs">
            <div>
              <label className="block text-[11px] text-[#64748b] mb-1">Subject</label>
              <input
                type="text"
                required
                minLength={2}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Q4 Retainer Discount Authorization for DDCC Clinic"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#64748b] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MemoCategory)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
                >
                  <option value="budget_approval">Budget Approval</option>
                  <option value="client_escalation">Client Escalation</option>
                  <option value="strategic_decision">Strategic Decision</option>
                  <option value="sop_revision">SOP Revision</option>
                  <option value="hiring">Hiring / Role Clearance</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#64748b] mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as MemoPriority)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
                >
                  <option value="low">Low (Standard)</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#64748b] mb-1">Context &amp; Proposed Action</label>
              <textarea
                rows={5}
                required
                minLength={2}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="State the financial or operational facts, expected ROI, and requested action..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#f8fafc] border border-slate-200/80 text-[11px] text-[#64748b]">
              Direct Recipients: <span className="text-[#0f172a] font-semibold">{FOUNDER_CONFIG.name}</span> ({FOUNDER_CONFIG.email})
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-black-pill w-full py-3 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Direct Memo'}</span>
            </button>
          </form>
        </div>

        {/* Memo Ledger */}
        <div className="lg:col-span-7 p-6 rounded-[28px] bg-[#ffffff] border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] space-y-4">
          <div className="pb-3.5 border-b border-slate-100 flex items-center justify-between font-mono text-xs">
            <span className="font-bold uppercase tracking-wider text-[#0f172a]">
              Submitted Memos Ledger
            </span>
            <span className="text-[#64748b]">{myMemos.length} Records</span>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {myMemos.map((memo) => {
              const isUrgent = memo.priority === 'urgent';
              return (
                <div
                  key={memo.id}
                  className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200/70 hover:border-slate-300 transition space-y-2.5 text-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-mono text-[11px]">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full border uppercase font-bold text-[10px] ${
                          isUrgent
                            ? 'bg-[#fff1f2] text-[#9f1239] border-rose-200'
                            : 'bg-[#eff6ff] text-[#1e40af] border-blue-200'
                        }`}
                      >
                        {memo.priority}
                      </span>
                      <span className="text-[#475569] uppercase bg-white px-2 py-0.5 rounded-md border border-slate-200">
                        {memo.category.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full border uppercase font-bold text-[10px] ${
                          memo.status === 'approved'
                            ? 'bg-[#ecfdf5] text-[#065f46] border-emerald-200'
                            : memo.status === 'rejected'
                            ? 'bg-[#fff1f2] text-[#9f1239] border-rose-200'
                            : 'bg-[#fffbeb] text-[#92400e] border-amber-200'
                        }`}
                      >
                        {memo.status}
                      </span>
                      <span className="text-[#64748b]">{memo.createdAt}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-[#0f172a] text-sm">{memo.subject}</h4>
                    <p className="text-[#475569] mt-1 leading-relaxed text-xs">{memo.details}</p>
                  </div>

                  {memo.founderResponse && (
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-[#0f172a] font-sans text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#065f46] font-bold uppercase tracking-wider">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Co-Founder Executive Decision</span>
                      </div>
                      <p className="leading-relaxed font-mono text-[#475569]">{memo.founderResponse}</p>
                    </div>
                  )}

                  {isFounder && (memo.status === 'pending' || memo.status === 'in_review') && (
                    <div className="pt-2 border-t border-slate-200/70 space-y-2">
                      <input
                        type="text"
                        value={responseNotes[memo.id] || ''}
                        onChange={(e) =>
                          setResponseNotes((prev) => ({ ...prev, [memo.id]: e.target.value }))
                        }
                        placeholder="Optional executive note..."
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-[#0f172a]"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleRespond(memo.id, 'approved')}
                          className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRespond(memo.id, 'rejected')}
                          className="px-3.5 py-1.5 rounded-full bg-[#fff1f2] hover:bg-rose-100 text-[#9f1239] border border-rose-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="text-[10px] font-mono text-[#64748b] flex items-center justify-between pt-1">
                    <span>Submitter: {memo.submitterName}</span>
                    <span>Recipients: {FOUNDER_CONFIG.name}</span>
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
