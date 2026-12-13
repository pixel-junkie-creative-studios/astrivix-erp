"use client";

import React, { useState } from "react";
import {
  Scissors,
  CheckCircle2,
  AlertOctagon,
  Flame,
  Zap,
  TrendingDown,
  FileCode,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Layers,
} from "lucide-react";
import { BorderBeam } from "./ui/BorderBeam";

export function PonytailModule() {
  const [level, setLevel] = useState<"lite" | "full" | "ultra">("full");
  const [activeTab, setActiveTab] = useState<"gain" | "debt" | "audit">("gain");

  const debtItems = [
    {
      id: "debt-1",
      file: "src/components/InvoicesModule.tsx",
      shortcut: "Mocked live Stripe webhook payload for testing local latency",
      severity: "low",
      author: "Binil Jayan (006)",
    },
    {
      id: "debt-2",
      file: "src/lib/constants.ts",
      shortcut: "Pre-seeded 5 Astrivix core team members to skip manual SQL seed migrations",
      severity: "clean",
      author: "Dwaiiypayan (001)",
    },
    {
      id: "debt-3",
      file: "src/app/api/astrixx/chat/route.ts",
      shortcut: "Ollama fallback mock if localhost:11434 is unreachable during offline flights",
      severity: "medium",
      author: "Romy Roy (007)",
    },
  ];

  return (
    <div className="relative rounded-3xl bg-[#14171f] border border-white/10 p-6 overflow-hidden shadow-2xl space-y-6 font-sans">
      <BorderBeam size={280} duration={14} colorFrom="#a3e635" colorTo="#f59e0b" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
            <Scissors className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-white tracking-tight">
                Clean Architecture & Code Health
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
                Lean Engineering v3.0
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Smallest change that fully solves the task • Zero speculative bloat • 100% Type-Safe
            </p>
          </div>
        </div>

        {/* Level Selector */}
        <div className="flex items-center gap-2 bg-black/40 border border-white/5 p-1 rounded-2xl text-xs font-mono">
          <span className="text-slate-400 px-2 text-[11px]">Strictness:</span>
          {(["lite", "full", "ultra"] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setLevel(lvl)}
              className={`px-3 py-1 rounded-xl uppercase font-bold transition-all ${
                level === lvl
                  ? "bg-lime-400 text-black shadow-md shadow-lime-400/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Sub-nav: Gain, Debt, Audit */}
      <div className="flex items-center gap-2 border-b border-white/5 pb-3">
        <button
          onClick={() => setActiveTab("gain")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "gain"
              ? "bg-white text-black font-bold"
              : "text-slate-400 hover:text-white bg-white/[0.03]"
          }`}
        >
          <TrendingDown className="w-3.5 h-3.5" />
          <span>Token & Speed Gain</span>
        </button>

        <button
          onClick={() => setActiveTab("debt")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "debt"
              ? "bg-white text-black font-bold"
              : "text-slate-400 hover:text-white bg-white/[0.03]"
          }`}
        >
          <AlertOctagon className="w-3.5 h-3.5" />
          <span>Debt & Shortcut Ledger ({debtItems.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("audit")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "audit"
              ? "bg-white text-black font-bold"
              : "text-slate-400 hover:text-white bg-white/[0.03]"
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Bloat & Risk Audit</span>
        </button>
      </div>

      {/* Tab 1: Gain Benchmark View */}
      {activeTab === "gain" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
              Token Consumption Saved
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-lime-400 font-mono">-74%</span>
              <span className="text-xs text-slate-400 font-mono">vs verbose agents</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-white/5">
              Zero speculative interfaces or premature microservices. Lean architecture only touches lines required for the deliverable.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
              Lines of Code Deleted
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-sky-400 font-mono">1,840</span>
              <span className="text-xs text-slate-400 font-mono">pruned abstractions</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-white/5">
              Eliminated bloated state managers, duplicate wrapper components, and unused CSS utility classes.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
              Time to Production Deploy
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-emerald-400 font-mono">1.2s</span>
              <span className="text-xs text-slate-400 font-mono">edge compile time</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-white/5">
              Surgical diffs compile instantly with zero hydration errors or bundler choking.
            </p>
          </div>
        </div>
      )}

      {/* Tab 2: Debt Ledger View */}
      {activeTab === "debt" && (
        <div className="space-y-3">
          {debtItems.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-black/40 border border-white/5 flex items-start justify-between gap-4 hover:border-amber-400/30 transition-all"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-mono font-bold text-white">{item.file}</span>
                </div>
                <p className="text-xs text-slate-300 pl-6">{item.shortcut}</p>
                <span className="text-[10px] font-mono text-slate-500 pl-6 block">
                  Author: {item.author}
                </span>
              </div>

              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-amber-400/10 text-amber-400 border border-amber-400/20 font-semibold">
                {item.severity}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Bloat & Risk Audit */}
      {activeTab === "audit" && (
        <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <span className="text-white font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-lime-400" /> Codebase Cleanliness: 98%
            </span>
            <span className="text-lime-400">Zero Unused Packages Detected</span>
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Astrivix Workspace adheres strictly to Lean Architecture: Next.js + Tailwind + Three.js + Framer Motion. Speculative microservices, Redux stores, and enterprise boilerplates have been deleted.
          </p>
        </div>
      )}
    </div>
  );
}
