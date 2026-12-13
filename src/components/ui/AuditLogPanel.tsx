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
  created: 'bg-slate-100 text-slate-800 border-slate-200',
  updated: 'bg-amber-50 text-amber-700 border-amber-200',
  deleted: 'bg-rose-50 text-rose-700 border-rose-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  submitted: 'bg-sky-50 text-sky-700 border-sky-200',
  clock_in: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  clock_out: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const AuditLogPanel: React.FC = () => {
  const { auditLogs, currentUser, isCoFounder } = useErp();
  const [entityFilter, setEntityFilter] = useState<'all' | AuditEntityType>('all');
  const [query, setQuery] = useState('');

  const isSupervisor =
    isCoFounder ||
    currentUser.role === 'founder' ||
    currentUser.id === 'user-romy' ||
    currentUser.id === 'user-akshay';

  if (!isSupervisor) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-[32px] p-8 text-center space-y-2 shadow-sm">
        <ShieldCheck className="w-6 h-6 text-slate-400 mx-auto" />
        <div className="font-bold text-sm text-slate-900">Restricted to Executive Supervision</div>
        <p className="text-xs text-slate-500">
          Only Romy Roy and Akshay Kamal can view the system-wide field &amp; action audit trail.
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
    <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm space-y-5 text-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center shadow-sm">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-extrabold text-base text-slate-900">
              Field &amp; Action Audit Trail ({filtered.length})
            </h2>
            <p className="text-xs text-slate-500">
              Immutable log of invoice, customer, deal, roster, deliverable, leave/expense, and attendance actions
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by actor, entity, action..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
          />
        </div>
      </div>

      {/* Entity Filter Pills */}
      <div className="flex items-center gap-2 flex-wrap">
        {ENTITY_FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setEntityFilter(f.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              entityFilter === f.id
                ? 'bg-[#0f172a] text-white border-[#0f172a] shadow-sm'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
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
            className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col gap-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                    ACTION_BADGE_CLASS[entry.action] || 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {entry.action.replace('_', ' ')}
                </span>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-500">
                  {entry.entityType.replace('_', ' ')}
                </span>
                <span className="font-bold text-xs text-slate-900">{entry.entityLabel}</span>
              </div>

              <span className="text-[11px] font-mono text-slate-400">{entry.timestamp}</span>
            </div>

            <div className="text-xs text-slate-700">{entry.summary}</div>

            {entry.changes && entry.changes.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {entry.changes.map((ch, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-slate-600"
                  >
                    <strong className="text-slate-800">{ch.field}:</strong>
                    <span className="text-slate-400">{ch.from || '—'}</span>
                    <ArrowRight className="w-2.5 h-2.5 text-slate-400" />
                    <span className="text-slate-900 font-semibold">{ch.to || '—'}</span>
                  </span>
                ))}
              </div>
            )}

            <div className="text-[10px] font-mono text-slate-400">
              Actor: <span className="text-slate-600 font-semibold">{entry.actorName}</span>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="py-10 text-center text-xs text-slate-400">
            No audit log entries recorded yet for this filter. Perform an invoice, customer, deal, member, submission, or clock action to see live trail entries.
          </div>
        )}
      </div>
    </div>
  );
};
