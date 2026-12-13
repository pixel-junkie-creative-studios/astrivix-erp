'use client';

import React, { useState } from 'react';
import { Megaphone, ChevronDown, ChevronUp, Pin } from 'lucide-react';

interface DirectiveItem {
  id: string;
  title: string;
  author: string;
  authorRole: string;
  timestamp: string;
  priority: 'High Priority' | 'Operational Update' | 'Executive SOP';
  summary: string;
  details: string;
  isPinned?: boolean;
}

const DEFAULT_DIRECTIVES: DirectiveItem[] = [
  {
    id: 'dir-1',
    title: 'Client Acquisition Shift & SLA Commitment',
    author: 'Romy Roy',
    authorRole: 'Co-Founder & Operations',
    timestamp: 'Today, 10:00 AM',
    priority: 'High Priority',
    summary: 'Core shift active 10:00 AM – 4:30 PM. All team members must log daily report before 4:30 PM.',
    details: 'Daily reports are reviewed directly by Akshay (BDM) and Romy (Ops). Ensure lead contact numbers and attached creative/proof screenshots are uploaded in full before clock-out.',
    isPinned: true,
  },
  {
    id: 'dir-2',
    title: 'High-Ticket Niche Targeting: Dubai & Bangalore Clinics',
    author: 'Akshay Kamal',
    authorRole: 'Co-Founder & Head of BD',
    timestamp: 'Yesterday, 04:15 PM',
    priority: 'Executive SOP',
    summary: 'Focus outbound scraper on luxury aesthetics, high-end dermatology, and modular interior designers.',
    details: 'Verified budget minimum is ₹4,50,000. When auditing sites, highlight mobile bounce rate and missing automated appointment booking directly in the initial WhatsApp pitch.',
    isPinned: true,
  },
  {
    id: 'dir-3',
    title: 'Astrixx AI Marketer Protocol (Local Qwen Integration)',
    author: 'Romy Roy',
    authorRole: 'Founder & Managing Director',
    timestamp: '02 Nov, 11:30 AM',
    priority: 'Operational Update',
    summary: 'Zero AI slop policy enforced. Astrixx Marketer chat memory is persistent across browser sessions.',
    details: 'All marketing copy generated must feature concrete numbers, zero buzzwords, and immediate value in the first 60 words.',
    isPinned: false,
  },
];

export const GlassDirectivesBoard: React.FC = () => {
  const [expandedId, setExpandedId] = useState<string | null>('dir-1');

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="glass-card p-6 rounded-3xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-900/[0.08] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-cyan-100 border border-cyan-200 flex items-center justify-center text-cyan-800">
            <Megaphone className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Executive Directives &amp; Announcements
            </h3>
            <p className="text-[11px] text-slate-500 font-mono">
              Signed leadership directives for the Client Acquisition Team
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-slate-900/5 text-slate-700 border border-slate-900/10 font-semibold">
          {DEFAULT_DIRECTIVES.length} Directives Active
        </span>
      </div>

      <div className="space-y-3">
        {DEFAULT_DIRECTIVES.map((item) => {
          const isExpanded = expandedId === item.id;
          return (
            <div
              key={item.id}
              className={`rounded-2xl transition border ${
                isExpanded
                  ? 'bg-slate-900/[0.04] border-slate-900/20 shadow-sm'
                  : 'bg-white/40 border-slate-900/[0.06] hover:border-slate-900/15'
              }`}
            >
              <div
                onClick={() => toggleExpand(item.id)}
                className="p-4 cursor-pointer flex items-center justify-between gap-4 select-none"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  {item.isPinned && (
                    <Pin className="w-3.5 h-3.5 text-cyan-700 shrink-0" />
                  )}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 hover:text-cyan-700 transition">
                        {item.title}
                      </span>
                      <span
                        className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold ${
                          item.priority === 'High Priority'
                            ? 'bg-rose-100 text-rose-700 border border-rose-200'
                            : item.priority === 'Executive SOP'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-cyan-100 text-cyan-800 border border-cyan-200'
                        }`}
                      >
                        {item.priority}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                      Signed by {item.author} ({item.authorRole}) · {item.timestamp}
                    </div>
                  </div>
                </div>

                <div className="text-slate-500 hover:text-slate-900 transition shrink-0">
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-900/[0.06] space-y-2 text-xs leading-relaxed animate-in fade-in">
                  <p className="font-semibold text-slate-800">{item.summary}</p>
                  <p className="text-slate-600 text-[11px] font-mono bg-white/60 p-3 rounded-xl border border-slate-900/[0.06]">
                    {item.details}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
