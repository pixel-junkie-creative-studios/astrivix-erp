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
    authorRole: 'Co-Founder & Head of Operations (007)',
    timestamp: 'Active Policy',
    priority: 'High Priority',
    summary: 'Core shift active 09:30 AM – 04:00 PM. All team members must log their daily report before shift clock-out.',
    details: 'Daily reports are reviewed directly by Akshay Kamal (Head of Growth, 003) and Romy Roy (Head of Operations, 007). Ensure lead metrics and deliverable attachments are uploaded before requesting clock-out.',
    isPinned: true,
  },
  {
    id: 'dir-2',
    title: 'Client Retainer Execution: DDCC Clinic, D4 Princess Tower & Peekaboo',
    author: 'Akshay Kamal',
    authorRole: 'Co-Founder & Head of Growth (003)',
    timestamp: 'Active Sprint',
    priority: 'Executive SOP',
    summary: 'Prioritize Meta lead generation, reels production, and weekly conversion reviews across active client retainers.',
    details: 'Verify creative hooks and performance benchmarks with Head of Growth prior to campaign launch. Log all client deliverables in the Staff Workspace or Asset Vault.',
    isPinned: true,
  },
  {
    id: 'dir-3',
    title: 'Astrivix Quality & Zero-Slop Communication Protocol',
    author: 'Romy Roy',
    authorRole: 'Co-Founder & Head of Operations (007)',
    timestamp: 'Standing SOP',
    priority: 'Operational Update',
    summary: 'Zero fluff policy enforced across client proposals, daily reports, and internal memos.',
    details: 'All client copy and reports must feature concrete metrics, clear deliverables, and verifiable timelines.',
    isPinned: false,
  },
];

export const GlassDirectivesBoard: React.FC = () => {
  const [expandedId, setExpandedId] = useState<string | null>('dir-1');

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#0f172a] flex items-center justify-center text-white">
            <Megaphone className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[#0f172a] tracking-tight">
              Executive Directives &amp; Announcements
            </h3>
            <p className="text-[11px] text-[#64748b] font-mono">
              Signed leadership directives for Astrivix Operations &amp; Growth Teams
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#f1f5f9] text-[#0f172a] border border-slate-200/80 font-semibold">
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
                  ? 'bg-[#f8fafc] border-slate-300 shadow-sm'
                  : 'bg-[#ffffff] border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleExpand(item.id)}
                className="w-full p-4 cursor-pointer flex items-center justify-between gap-4 select-none text-left"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  {item.isPinned && (
                    <Pin className="w-3.5 h-3.5 text-[#0f172a] shrink-0" />
                  )}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-[#0f172a]">
                        {item.title}
                      </span>
                      <span
                        className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold border ${
                          item.priority === 'High Priority'
                            ? 'bg-[#fff1f2] text-[#9f1239] border-rose-200'
                            : item.priority === 'Executive SOP'
                            ? 'bg-[#ecfdf5] text-[#065f46] border-emerald-200'
                            : 'bg-[#eff6ff] text-[#1e40af] border-blue-200'
                        }`}
                      >
                        {item.priority}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#64748b] font-mono mt-0.5">
                      Signed by {item.author} ({item.authorRole}) · {item.timestamp}
                    </div>
                  </div>
                </div>

                <div className="text-[#64748b] shrink-0">
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-200/70 space-y-2 text-xs leading-relaxed">
                  <p className="font-semibold text-[#0f172a]">{item.summary}</p>
                  <p className="text-[#475569] text-[11px] font-mono bg-white p-3 rounded-xl border border-slate-200/80">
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
