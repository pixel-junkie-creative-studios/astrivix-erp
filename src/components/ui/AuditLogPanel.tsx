'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { AuditEntityType } from '@/types';
import { History, Search, ShieldCheck, ArrowRight } from 'lucide-react';

const ENTITY_FILTERS: { id: 'all' | AuditEntityType; label: string }[] = [
  { id: 'all', label: 'All Activity' },
  { id: 'invoice', label: 'Invoices' },
  { id: 'customer', label: 'Customers' },
  { id: 'deal', label: 'Deals' },
  { id: 'member', label: 'Team' },
  { id: 'submission', label: 'Submissions' },
  { id: 'clock', label: 'Clock In/Out' },
  { id: 'leave_expense', label: 'Leave & Expense' },
];

const ACTION_BADGE_CLASS: Record<string, string> = {
  created: 'bg-[#f1f5f9] text-[#0f172a] border-slate-200',
  updated: 'bg-[#fffbeb] text-[#92400e] border-amber-200',
  deleted: 'bg-[#fff1f2] text-[#9f1239] border-rose-200',
  approved: 'bg-[#ecfdf5] text-[#065f46] border-emerald-200',
  paid: 'bg-[#ecfdf5] text-[#065f46] border-emerald-200',
  rejected: 'bg-[#fff1f2] text-[#9f1239] border-rose-200',
  submitted: 'bg-[#eff6ff] text-[#1e40af] border-blue-200',
  clock_in: 'bg-[#ecfdf5] text-[#065f46] border-emerald-200',
  clock_out: 'bg-[#f1f5f9] text-[#475569] border-slate-200',
};

export const AuditLogPanel: React.FC = () => {
  const { auditLogs, isFounder } = useErp();
  const [entityFilter, setEntityFilter] = useState<'all' | AuditEntityType>('all');
  const [query, setQuery] = useState('');

  if (!isFounder) {
    return (
      <div className="bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-8 text-center space-y-2 shadow-sm">
        <ShieldCheck className="w-6 h-6 text-[#64748b] mx-auto" />
        <div className="font-bold text-sm text-[#0f172a]">Restricted to Executive Supervision</div>
        <p className="text-xs text-[#64748b]">
          Only Romy Roy (007) and Akshay Kamal (003) can view the system-wide field &amp; action audit trail.
        </p>
      </div>
    );
  }

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = auditLogs.filter((entry) => {
    if (entityFilter !== 'all' && entry.entityType !== entityFilter) return false;
    if (!normalizedQuery) return true;
    return (
      entry.summary.toLowerCase().includes(normalizedQuery) ||
      entry.entityLabel.toLowerCase().includes(normalizedQuery) ||
      entry.actorName.toLowerCase().includes(normalizedQuery) ||
      entry.action.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] space-y-5 text-[#0f172a]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center shadow-sm">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-extrabold text-base text-[#0f172a]">
              Field &amp; Action Audit Trail ({filtered.length})
            </h2>
            <p className="text-xs text-[#64748b]">
              Immutable server-side D1 log of invoice, customer, deal, roster, deliverable, leave/expense, and attendance actions
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by actor, entity, action..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full bg-[#f8fafc] border border-slate-200 text-xs text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
          />
        </div>
      </div>

      {/* Entity Filter Pills */}
      <div className="flex items-center gap-2 flex-wrap">
        {ENTITY_FILTERS.map((f) => (
          <button
            type="button"
            key={f.id}
            onClick={() => setEntityFilter(f.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              entityFilter === f.id
                ? 'bg-[#0f172a] text-white border-[#0f172a] shadow-sm'
                : 'bg-[#f8fafc] text-[#475569] border-slate-200 hover:bg-[#f1f5f9] hover:text-[#0f172a]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Audit Entries List */}
      <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
        {filtered.map((entry) => (
          <div
            key={entry.id}
            className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200/70 flex flex-col gap-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                    ACTION_BADGE_CLASS[entry.action] || 'bg-[#f1f5f9] text-[#475569] border-slate-200'
                  }`}
                >
                  {entry.action.replace('_', ' ')}
                </span>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[#64748b]">
                  {entry.entityType.replace('_', ' ')}
                </span>
                <span className="font-bold text-xs text-[#0f172a]">{entry.entityLabel}</span>
              </div>

              <span className="text-[11px] font-mono text-[#64748b]">{entry.timestamp}</span>
            </div>

            <div className="text-xs text-[#475569]">{entry.summary}</div>

            {entry.changes && entry.changes.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {entry.changes.map((ch, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-[#475569]"
                  >
                    <strong className="text-[#0f172a]">{ch.field}:</strong>
                    <span className="text-[#64748b]">{ch.from || '—'}</span>
                    <ArrowRight className="w-2.5 h-2.5 text-[#64748b]" />
                    <span className="text-[#0f172a] font-semibold">{ch.to || '—'}</span>
                  </span>
                ))}
              </div>
            )}

            <div className="text-[10px] font-mono text-[#64748b]">
              Actor: <span className="text-[#0f172a] font-semibold">{entry.actorName}</span> ({entry.actorRole})
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="py-10 text-center text-xs text-[#64748b]">
            No audit log entries recorded yet for this filter. Perform an invoice, customer, deal, member, submission, or clock action to see live trail entries.
          </div>
        )}
      </div>
    </div>
  );
};
