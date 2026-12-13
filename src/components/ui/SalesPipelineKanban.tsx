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
  const { currentUser, leads, addLead, updateLead, updateLeadStatus, deleteLead } = useErp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<ClientHunterLead | null>(null);

  const [companyName, setCompanyName] = useState('');
  const [decisionMaker, setDecisionMaker] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('₹20,000');
  const [detectedFriction, setDetectedFriction] = useState('');
  const [outboundStatus, setOutboundStatus] = useState<ClientHunterLead['outboundStatus']>('Deal Active');

  const canApprove =
    currentUser.isCoFounder === true ||
    currentUser.role === 'founder' ||
    currentUser.id === 'user-romy' ||
    currentUser.id === 'user-akshay';

  const openAdd = () => {
    setEditingLead(null);
    setCompanyName('');
    setDecisionMaker('');
    setEstimatedBudget('₹20,000');
    setDetectedFriction('');
    setOutboundStatus('Drafted');
    setIsModalOpen(true);
  };

  const openEdit = (lead: ClientHunterLead) => {
    setEditingLead(lead);
    setCompanyName(lead.companyName);
    setDecisionMaker(lead.decisionMaker);
    setEstimatedBudget(lead.estimatedBudget);
    setDetectedFriction(lead.detectedFriction);
    setOutboundStatus(lead.outboundStatus);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;

    if (editingLead) {
      updateLead(editingLead.id, {
        companyName: companyName.trim(),
        decisionMaker: decisionMaker.trim() || 'Client Desk',
        estimatedBudget: estimatedBudget.trim() || '₹20,000',
        detectedFriction: detectedFriction.trim() || 'Marketing & Growth Scope',
        outboundStatus,
      });
    } else {
      addLead({
        companyName: companyName.trim(),
        decisionMaker: decisionMaker.trim() || 'Client Desk',
        estimatedBudget: estimatedBudget.trim() || '₹20,000',
        outboundStatus,
        signalSource: 'Direct Workspace Entry',
        detectedFriction: detectedFriction.trim() || 'Marketing & Growth Scope',
        lastActivity: 'Just now',
      });
    }
    setIsModalOpen(false);
  };

  const nextStage = (current: ClientHunterLead['outboundStatus']): ClientHunterLead['outboundStatus'] => {
    const idx = STAGES.findIndex((s) => s.id === current);
    return STAGES[(idx + 1) % STAGES.length].id;
  };

  return (
    <div className="space-y-6 text-slate-900 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Customer Journeys &amp; Pipeline ({leads.length})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live client pipeline (DDCC Clinic, D4 Princess Tower ₹20,000, Peekaboo) — add, edit, move, or remove any deal
          </p>
        </div>

        <button onClick={openAdd} className="btn-black-pill flex items-center gap-1.5 text-xs font-bold cursor-pointer self-start sm:self-auto">
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>+ New Deal / Client</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {STAGES.map((stage) => {
          const stageLeads = leads.filter((l) => l.outboundStatus === stage.id);

          return (
            <div
              key={stage.id}
              className="bg-white border border-slate-200/80 rounded-[28px] p-4 shadow-[0_10px_30px_rgba(15,23,42,0.03)] flex flex-col justify-between min-h-[420px]"
            >
              <div>
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 font-bold block">{stage.step}</span>
                    <h3 className="font-extrabold text-sm text-slate-900">{stage.label}</h3>
                  </div>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className={`p-4 rounded-2xl border transition space-y-2.5 ${
                        stage.id === 'Deal Active'
                          ? 'bg-[#0f172a] text-white border-[#0f172a] shadow-md'
                          : 'bg-slate-50 text-slate-900 border-slate-200/80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-sm">{lead.companyName}</div>
                          <div className={`text-[11px] ${stage.id === 'Deal Active' ? 'text-slate-300' : 'text-slate-500'}`}>
                            {lead.decisionMaker}
                          </div>
                        </div>
                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${stage.id === 'Deal Active' ? 'text-emerald-400' : 'text-slate-400'}`} />
                      </div>

                      <p className={`text-xs leading-relaxed ${stage.id === 'Deal Active' ? 'text-slate-300' : 'text-slate-600'}`}>
                        {lead.detectedFriction}
                      </p>

                      <div className="flex items-center justify-between pt-2 border-t border-current/10">
                        <span className="font-mono font-extrabold text-xs">{lead.estimatedBudget}</span>
                        {canApprove && (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => updateLeadStatus(lead.id, nextStage(lead.outboundStatus))}
                              className={`p-1.5 rounded-full transition cursor-pointer ${
                                stage.id === 'Deal Active'
                                  ? 'bg-white/10 hover:bg-white/20 text-white'
                                  : 'bg-white hover:bg-slate-100 border border-slate-200 text-slate-700'
                              }`}
                              title="Advance Stage"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => openEdit(lead)}
                              className={`p-1.5 rounded-full transition cursor-pointer ${
                                stage.id === 'Deal Active'
                                  ? 'bg-white/10 hover:bg-white/20 text-white'
                                  : 'bg-white hover:bg-slate-100 border border-slate-200 text-slate-700'
                              }`}
                              title="Edit Deal"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => deleteLead(lead.id)}
                              className={`p-1.5 rounded-full transition cursor-pointer ${
                                stage.id === 'Deal Active'
                                  ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-200'
                                  : 'bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600'
                              }`}
                              title="Delete Deal"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {stageLeads.length === 0 && (
                    <div className="text-xs text-slate-400 text-center py-8 border border-dashed border-slate-200 rounded-2xl">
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
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-[32px] p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">
                {editingLead ? `Edit ${editingLead.companyName}` : 'Add New Deal / Client'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Client Name (e.g., D4 Princess Tower)"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={decisionMaker}
                  onChange={(e) => setDecisionMaker(e.target.value)}
                  placeholder="Contact / Decision Maker"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
                <input
                  type="text"
                  required
                  value={estimatedBudget}
                  onChange={(e) => setEstimatedBudget(e.target.value)}
                  placeholder="Amount (e.g., ₹20,000)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>
              <select
                value={outboundStatus}
                onChange={(e) => setOutboundStatus(e.target.value as ClientHunterLead['outboundStatus'])}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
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
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 resize-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 font-semibold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="btn-black-pill text-xs font-bold cursor-pointer">
                  {editingLead ? 'Save Deal' : 'Add Deal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
