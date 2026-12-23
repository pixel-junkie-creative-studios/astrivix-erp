'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { ClientHunterLead } from '@/types';
import {
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  X,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';

interface SalesPipelineKanbanProps {
  onOpenRecordDeal?: () => void;
}

const STAGES: {
  id: ClientHunterLead['outboundStatus'];
  step: string;
  label: string;
}[] = [
  { id: 'Drafted', step: 'STEP 01', label: 'Lead Discovery' },
  { id: 'Dispatched', step: 'STEP 02', label: 'Outreach & Audit' },
  { id: 'Replied', step: 'STEP 03', label: 'Proposal & Scope' },
  { id: 'Deal Active', step: 'STEP 04', label: 'Active Retainer' },
];

export const SalesPipelineKanban: React.FC<SalesPipelineKanbanProps> = () => {
  const { isFounder, leads, addLead, updateLead, updateLeadStatus, deleteLead } = useErp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<ClientHunterLead | null>(null);

  const [companyName, setCompanyName] = useState('');
  const [decisionMaker, setDecisionMaker] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('₹20,000');
  const [detectedFriction, setDetectedFriction] = useState('');
  const [outboundStatus, setOutboundStatus] = useState<ClientHunterLead['outboundStatus']>('Deal Active');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openAdd = () => {
    setEditingLead(null);
    setCompanyName('');
    setDecisionMaker('');
    setEstimatedBudget('₹20,000');
    setDetectedFriction('');
    setOutboundStatus('Drafted');
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEdit = (lead: ClientHunterLead) => {
    setEditingLead(lead);
    setCompanyName(lead.companyName);
    setDecisionMaker(lead.decisionMaker);
    setEstimatedBudget(lead.estimatedBudget);
    setDetectedFriction(lead.detectedFriction);
    setOutboundStatus(lead.outboundStatus);
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = editingLead
        ? await updateLead(editingLead.id, {
            companyName: companyName.trim(),
            decisionMaker: decisionMaker.trim() || 'Client Desk',
            estimatedBudget: estimatedBudget.trim() || '₹20,000',
            detectedFriction: detectedFriction.trim() || 'Marketing & Growth Scope',
            outboundStatus,
          })
        : await addLead({
            companyName: companyName.trim(),
            decisionMaker: decisionMaker.trim() || 'Client Desk',
            estimatedBudget: estimatedBudget.trim() || '₹20,000',
            outboundStatus,
            signalSource: 'Direct Workspace Entry',
            detectedFriction: detectedFriction.trim() || 'Marketing & Growth Scope',
            lastActivity: 'Just now',
          });

      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to save deal.');
        return;
      }
      setIsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdvance = async (lead: ClientHunterLead) => {
    const idx = STAGES.findIndex((s) => s.id === lead.outboundStatus);
    const next = STAGES[(idx + 1) % STAGES.length].id;
    setErrorMsg(null);
    const res = await updateLeadStatus(lead.id, next);
    if (!res.ok) {
      setErrorMsg(res.error || 'Failed to advance deal stage.');
    }
  };

  const handleDelete = async (leadId: string) => {
    setErrorMsg(null);
    const res = await deleteLead(leadId);
    if (!res.ok) {
      setErrorMsg(res.error || 'Failed to delete deal.');
    }
  };

  return (
    <div className="space-y-6 text-[#0f172a] font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
            Customer Journeys &amp; Pipeline ({leads.length})
          </h1>
          <p className="text-xs text-[#64748b] mt-0.5">
            Live client pipeline (DDCC Clinic, D4 Princess Tower ₹20,000, Peekaboo) — add, edit, move, or remove any deal
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="btn-black-pill flex items-center gap-1.5 text-xs font-bold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>New Deal / Client</span>
        </button>
      </div>

      {errorMsg && !isModalOpen && (
        <div className="p-3.5 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)} className="p-1 hover:bg-rose-100 rounded-full cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {STAGES.map((stage) => {
          const stageLeads = leads.filter((l) => l.outboundStatus === stage.id);

          return (
            <div
              key={stage.id}
              className="bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-4 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between min-h-[420px]"
            >
              <div>
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] font-mono text-[#64748b] font-bold block">{stage.step}</span>
                    <h3 className="font-extrabold text-sm text-[#0f172a]">{stage.label}</h3>
                  </div>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#f1f5f9] text-[#0f172a] border border-slate-200/80">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {stageLeads.map((lead) => {
                    const isActiveRetainer = stage.id === 'Deal Active';
                    return (
                      <div
                        key={lead.id}
                        className={`p-4 rounded-2xl border transition space-y-2.5 ${
                          isActiveRetainer
                            ? 'bg-[#ffffff] text-[#0f172a] border-emerald-200 shadow-sm'
                            : 'bg-[#f8fafc] text-[#0f172a] border-slate-200/80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-extrabold text-sm text-[#0f172a]">{lead.companyName}</div>
                            <div className="text-[11px] text-[#64748b]">{lead.decisionMaker}</div>
                          </div>
                          {isActiveRetainer ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#ecfdf5] text-[#065f46] border border-emerald-200/80 shrink-0">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Active</span>
                            </span>
                          ) : (
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#64748b]" />
                          )}
                        </div>

                        <p className="text-xs leading-relaxed text-[#475569]">{lead.detectedFriction}</p>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                          <span className="font-mono font-extrabold text-xs text-[#0f172a]">
                            {lead.estimatedBudget}
                          </span>
                          {isFounder && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void handleAdvance(lead)}
                                className="p-1.5 rounded-full transition cursor-pointer bg-white hover:bg-[#f1f5f9] border border-slate-200 text-[#475569] hover:text-[#0f172a]"
                                title="Advance Stage"
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEdit(lead)}
                                className="p-1.5 rounded-full transition cursor-pointer bg-white hover:bg-[#f1f5f9] border border-slate-200 text-[#475569] hover:text-[#0f172a]"
                                title="Edit Deal"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDelete(lead.id)}
                                className="p-1.5 rounded-full transition cursor-pointer bg-[#fff1f2] hover:bg-rose-100 border border-rose-200 text-[#9f1239]"
                                title="Delete Deal"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {stageLeads.length === 0 && (
                    <div className="text-xs text-[#64748b] text-center py-8 border border-dashed border-slate-200 rounded-2xl bg-[#f8fafc]">
                      No deals in {stage.label}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#ffffff] border border-slate-200 rounded-[28px] p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-[#0f172a]">
                {editingLead ? `Edit ${editingLead.companyName}` : 'Add New Deal / Client'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#f1f5f9] cursor-pointer"
              >
                <X className="w-4 h-4 text-[#64748b]" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleSave(e)} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Client Name (e.g., D4 Princess Tower)"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={decisionMaker}
                  onChange={(e) => setDecisionMaker(e.target.value)}
                  placeholder="Contact / Decision Maker"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                />
                <input
                  type="text"
                  required
                  value={estimatedBudget}
                  onChange={(e) => setEstimatedBudget(e.target.value)}
                  placeholder="Amount (e.g., ₹20,000)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                />
              </div>
              <select
                value={outboundStatus}
                onChange={(e) => setOutboundStatus(e.target.value as ClientHunterLead['outboundStatus'])}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
              >
                {STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                value={detectedFriction}
                onChange={(e) => setDetectedFriction(e.target.value)}
                placeholder="Work scope, deliverables, or campaign notes..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] resize-none focus:outline-none focus:border-[#0f172a]"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-full bg-[#f1f5f9] text-[#475569] font-semibold cursor-pointer hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-black-pill text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? 'Saving...' : editingLead ? 'Save Deal' : 'Add Deal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
