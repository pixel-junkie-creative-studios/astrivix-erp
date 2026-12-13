"use client";

import React, { useState } from "react";
import {
  Users,
  Target,
  Mail,
  TrendingUp,
  Copy,
  Check,
  Send,
  Sparkles,
  Calculator,
} from "lucide-react";
import { BorderBeam } from "./ui/BorderBeam";

export function First100CustomersModule() {
  const [productName, setProductName] = useState("Astrivix Edge Workspace & Custom AI");
  const [pricePerMonth, setPricePerMonth] = useState(149);
  const [targetGoal, setTargetGoal] = useState(100);
  const [copied, setCopied] = useState(false);

  const mrr = pricePerMonth * targetGoal;
  const arr = mrr * 12;

  const coldEmailTemplate = `Subject: Quick question about your agency workflows at {{company_name}}

Hi {{first_name}},

I saw your recent post about scaling client onboarding—noticed most teams get stuck coordinating between Discord, Google Docs, and invoice trackers.

We built Astrivix to cut the chaos:
- God-Mode Founder overview without casual chat pings
- Automated Daily Drops & end-of-day summary reports
- Local AI team member (astrixx) that summarizes discussions instantly for $0 cloud API cost

We are onboarding our first 20 growth agency cohorts this month. Would you be open to a 7-minute peek this Thursday?

Best,
Akshay Kamal / Romy Roy
Client Acquisition & Operations | Astrivix Corp
founder@astrivix.in`;

  const copyEmail = () => {
    navigator.clipboard.writeText(coldEmailTemplate);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative rounded-3xl bg-[#14171f] border border-white/10 p-6 overflow-hidden shadow-2xl">
      <BorderBeam size={260} duration={14} colorFrom="#38bdf8" colorTo="#a3e635" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                First 100 Customers Engine
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 border border-sky-500/30">
                10k★ Minimalist Playbook
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Concentric circles outreach & math modeled on the viral founder coach
            </p>
          </div>
        </div>

        {/* Live Math Stats */}
        <div className="flex items-center gap-4 bg-black/40 border border-white/5 px-4 py-2 rounded-2xl font-mono text-xs">
          <div>
            <span className="text-slate-400 block text-[10px]">PROJECTED MRR</span>
            <span className="text-lime-400 font-bold text-sm">
              ${mrr.toLocaleString()}/mo
            </span>
          </div>
          <div className="h-6 w-px bg-white/10" />
          <div>
            <span className="text-slate-400 block text-[10px]">ANNUAL RUN-RATE</span>
            <span className="text-white font-bold text-sm">
              ${arr.toLocaleString()}/yr
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Concentric Circle Target Inputs */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-2xl bg-black/30 border border-white/5 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-lime-400" /> Concentric Circle Outreach
            </h4>

            {/* Circle 1 */}
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Circle 1: Warm Network</span>
                <span className="text-[10px] font-mono text-lime-400 font-bold">10 Pitches</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Close friends, past agency partners, and tech peers. Goal: 3 beta trials.
              </p>
            </div>

            {/* Circle 2 */}
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Circle 2: Communities</span>
                <span className="text-[10px] font-mono text-sky-400 font-bold">25 Engagements</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Founders on IndieHackers, X/Twitter, and agency Slack channels asking for workflow fixes.
              </p>
            </div>

            {/* Circle 3 */}
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Circle 3: Cold Outbound</span>
                <span className="text-[10px] font-mono text-indigo-400 font-bold">65 Leads</span>
              </div>
              <p className="text-[11px] text-slate-400">
                High-intent leads vetted through the Client Hunter Skeptic Seat.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Tested Cold Outbound Email Generator */}
        <div className="lg:col-span-7 flex flex-col justify-between p-4 rounded-2xl bg-black/30 border border-white/5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-sky-400" /> High-Conversion Cold Email
              </span>
              <button
                onClick={copyEmail}
                className="flex items-center gap-1 text-[11px] font-mono text-lime-400 hover:text-lime-300 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3" /> Copied to Clipboard
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copy Email
                  </>
                )}
              </button>
            </div>

            <pre className="p-3.5 rounded-xl bg-black/60 border border-white/5 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed select-all">
              {coldEmailTemplate}
            </pre>
          </div>

          <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
            <span>Model: Tested on 10,000+ outbound sequences</span>
            <span className="text-lime-400 font-medium">Zero Fluff • Direct Value</span>
          </div>
        </div>
      </div>
    </div>
  );
}
