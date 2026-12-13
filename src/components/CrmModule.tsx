'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  Briefcase,
  TrendingUp,
  Upload,
  FileSpreadsheet,
  Target,
  ArrowUpRight,
} from 'lucide-react';

export const CrmModule: React.FC = () => {
  const { leads } = useErp();
  const [sheetUploaded, setSheetUploaded] = useState(false);

  const totalPipeline = '₹46,30,000';

  return (
    <div className="space-y-6 animate-in fade-in pb-12 font-sans">
      {/* Header */}
      <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Enterprise Client CRM & BDM Pipeline
            </h1>
            <span className="text-[11px] font-mono text-[#a3e635] bg-[#a3e635]/15 border border-[#a3e635]/30 px-2 py-0.5 rounded-full font-bold">
              Business Dev
            </span>
          </div>
          <p className="text-xs text-[#848e9f] mt-1 font-mono">
            Qualified deal pipeline vetted by Seat 12 Skeptic with Gumroad-style cold outreach generator.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="px-4 py-2 rounded-full bg-[#0b0d11] border border-white/[0.08] text-right">
            <span className="text-[10px] uppercase text-[#848e9f] mr-2">Active Pipeline:</span>
            <span className="font-extrabold text-[#a3e635] text-sm">{totalPipeline}</span>
          </div>
        </div>
      </div>

      {/* Upload Lead Sheet Dropzone */}
      <div className="p-8 rounded-[28px] border border-dashed border-white/[0.12] bg-[#14171f] text-center space-y-3 font-mono text-xs">
        <div className="w-12 h-12 rounded-2xl bg-[#a3e635]/10 border border-[#a3e635]/30 flex items-center justify-center mx-auto text-[#a3e635]">
          <FileSpreadsheet className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-white">
          Ingest Outbound Lead Sheet (CSV / XLSX)
        </h3>
        <p className="text-xs text-[#848e9f] max-w-md mx-auto font-sans">
          Drop hiring signals or competitor review export. astrixx and Seat 12 Skeptic will eliminate tire-kickers.
        </p>
        <button
          onClick={() => {
            setSheetUploaded(true);
            setTimeout(() => setSheetUploaded(false), 3000);
          }}
          className="px-4 py-2 rounded-full bg-[#a3e635] hover:bg-[#bef264] text-black font-bold text-xs font-mono transition inline-flex items-center gap-2 shadow-lg shadow-[#a3e635]/20 mt-1"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Lead Sheet</span>
        </button>
        {sheetUploaded && (
          <div className="text-xs text-[#a3e635] font-mono pt-1">
            ✓ New Enterprise Signals Ingested & Evaluated by Seat 12
          </div>
        )}
      </div>

      {/* Deals Table */}
      <div className="rounded-[28px] bg-[#14171f] border border-white/[0.08] p-6 space-y-4 shadow-xl">
        <div className="pb-3 border-b border-white/[0.08] flex items-center justify-between font-mono text-xs">
          <span className="font-bold uppercase tracking-wider text-white">
            Active Pipeline Ledger
          </span>
          <span className="text-[#848e9f] bg-[#0b0d11] px-2.5 py-0.5 rounded-full border border-white/[0.06]">
            {leads.length} Scouted Deals
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/[0.08] text-[#848e9f] text-[10px] uppercase tracking-wider">
                <th className="pb-3 font-semibold">Target Company</th>
                <th className="pb-3 font-semibold">Signal Source</th>
                <th className="pb-3 font-semibold">Budget</th>
                <th className="pb-3 font-semibold">Seat 12 Skeptic</th>
                <th className="pb-3 font-semibold">Decision Maker</th>
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {leads.map((lead) => {
                const passedSkeptic = lead.seat12SkepticVerdict === 'Passed Veto';
                return (
                  <tr key={lead.id} className="hover:bg-white/[0.02] transition">
                    <td className="py-3.5 font-bold text-white text-sm">{lead.companyName}</td>
                    <td className="py-3.5 text-[#848e9f]">{lead.signalSource}</td>
                    <td className="py-3.5 text-white font-bold">{lead.estimatedBudget}</td>
                    <td className="py-3.5">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                          passedSkeptic
                            ? 'text-[#a3e635] border-[#a3e635]/30 bg-[#a3e635]/10'
                            : 'text-rose-400 border-rose-500/30 bg-rose-500/10'
                        }`}
                      >
                        {lead.seat12SkepticVerdict}
                      </span>
                    </td>
                    <td className="py-3.5 text-[#cbd5e1]">{lead.decisionMaker}</td>
                    <td className="py-3.5 text-[#a3e635] font-semibold">{lead.outboundStatus}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
