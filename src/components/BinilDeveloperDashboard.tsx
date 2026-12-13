"use client";

import React, { useState } from "react";
import { useErp } from "@/lib/store";
import { BorderBeam } from "./ui/BorderBeam";
import { ThinkingOrb } from "./ui/ThinkingOrb";
import { Interactive3DCard } from "./ui/Interactive3DCard";
import { PonytailModule } from "./PonytailModule";
import { AppSecAuditorModule } from "./AppSecAuditorModule";
import {
  Code,
  Terminal,
  Cpu,
  Database,
  GitBranch,
  ShieldCheck,
  Send,
  Clock,
  Sparkles,
  Bot,
  Scissors,
  CheckCircle2,
  Server,
  Layers,
  ArrowUpRight,
  FileCode,
} from "lucide-react";

export function BinilDeveloperDashboard() {
  const { currentUser, clockIn, clockOut, submitDailyDrop, submitDirectMemo } = useErp();

  const [activeView, setActiveView] = useState<"engineering" | "ponytail" | "appsec" | "astrixx_dev" | "daily_drop">("engineering");

  // Systems telemetry
  const [edgeLatency, setEdgeLatency] = useState("18ms");
  const [dbConnections, setDbConnections] = useState("4 / 20 Pool");
  const [activeBranch, setActiveBranch] = useState("main (commit ee25af6)");

  // Code Assistant Query (powered by astrixx)
  const [codeQuery, setCodeQuery] = useState(
    "How do we pool PostgreSQL connections in Cloudflare Workers to prevent port exhaustion during sudden traffic spikes from Jithin's marketing ad scale?"
  );
  const [aiCodeSolution, setAiCodeSolution] = useState(
    "Use Supabase connection pooler via port 6543 with Transaction mode enabled. Inside Next.js edge route handlers, instantiate Prisma/Postgres clients lazily as singletons so multiple concurrent edge isolates share the pooled connection pool rather than opening fresh raw TCP sockets."
  );
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);

  // EOD Drop
  const [prsMerged, setPrsMerged] = useState("5 PRs");
  const [buildStatus, setBuildStatus] = useState("Passing (0 errors)");
  const [infraHealth, setInfraHealth] = useState("100% Uptime • Zero Hydration Errors");
  const [eodNotes, setEodNotes] = useState(
    "Completed Next.js 15 edge optimization. Applied lean architecture across all components. Tested OWASP security rules on Executive routes."
  );
  const [submittedDrop, setSubmittedDrop] = useState(false);

  // Memo to Founder
  const [memoSubject, setMemoSubject] = useState("Production Database Schema Migration & Cloudflare Cache Purge Sign-off");
  const [memoSent, setMemoSent] = useState(false);

  const handleGenerateCode = async () => {
    setIsGeneratingCode(true);
    try {
      const res = await fetch("/api/astrixx/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `You are astrixx, Astrivix Corp's senior systems architect. Provide a precise, surgical code solution for: '${codeQuery}'. Output only actionable code and 2 sentences of explanation. No filler.`,
          userRole: "developer",
        }),
      });
      const data = await res.json();
      if (data.reply) {
        setAiCodeSolution(data.reply);
      }
    } catch {
      setAiCodeSolution(
        "Deploy Next.js edge handlers using cached Supabase pooling on port 6543. Configure Cloudflare Cache-Control headers to 'public, s-maxage=31536000' for static assets."
      );
    } finally {
      setIsGeneratingCode(false);
    }
  };

  const handleSubmitEod = (e: React.FormEvent) => {
    e.preventDefault();
    submitDailyDrop({
      department: "Engineering & Development",
      wins: `PRs: ${prsMerged} | Build: ${buildStatus} | ${eodNotes}`,
      blockers: "None. Edge latency verified under 20ms.",
      planTomorrow: "Deploy client invoice auto-mailer via SendGrid, stress-test WebSocket chat under 100 concurrent simulated connections.",
      metrics: `PRs: ${prsMerged}, Latency: ${edgeLatency}, Status: ${buildStatus}`,
      tags: ["Engineering", "NextJS", "Cloudflare", "Postgres"],
    });
    setSubmittedDrop(true);
    setTimeout(() => setSubmittedDrop(false), 3000);
  };

  const handleSendMemo = () => {
    submitDirectMemo({
      category: "strategic_decision",
      priority: "high",
      subject: memoSubject,
      details: `Founder Dwaiiypayan,\n\nEngineering summary: Completed PostgreSQL table indexing for client CRM records and edge caching. Build compiled with 0 errors across all routes.\n\nReady for production traffic.\n\n- Binil Jayan\nLead Developer & Systems Architect (006)`,
    });
    setMemoSent(true);
    setTimeout(() => setMemoSent(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12 font-sans animate-in fade-in">
      {/* Header Banner for BINIL JAYAN */}
      <div className="relative rounded-[32px] bg-[#14171f] border border-white/10 p-6 sm:p-8 overflow-hidden shadow-2xl">
        <BorderBeam size={320} duration={14} colorFrom="#a855f7" colorTo="#a3e635" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-lime-500 to-indigo-600 p-0.5 shadow-[0_0_25px_rgba(168,85,247,0.3)] shrink-0">
              <div className="w-full h-full rounded-[14px] bg-[#0b0d11] flex items-center justify-center">
                <span className="text-xl font-extrabold text-lime-400 font-mono">BJ</span>
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-lime-500 border-2 border-[#0b0d11]" />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black text-white tracking-tight">
                  Binil Jayan
                </h1>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-lime-500/15 text-lime-400 border border-lime-500/30">
                  EMP ID: 006
                </span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10">
                  binil.dev@astrivix.in
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                <Code className="w-3.5 h-3.5 text-lime-400" />
                <span>Lead Developer &amp; Systems Architect • Client Acquisition Team</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-black/50 border border-white/5 font-mono text-xs">
              <ThinkingOrb state="solving" size={18} />
              <div className="text-left">
                <span className="text-[10px] text-slate-500 block leading-none">DEV AI CO-PILOT</span>
                <span className="text-lime-400 font-bold">astrixx Active</span>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-black/50 border border-white/5 font-mono text-xs">
              <Clock className="w-3.5 h-3.5 text-lime-400" />
              <div className="text-left">
                <span className="text-[10px] text-slate-500 block leading-none">DAILY ATTENDANCE</span>
                <span className="text-white font-bold">{currentUser.clockedIn ? "Clocked In (10:00 AM)" : "Clocked Out"}</span>
              </div>
            </div>

            <button
              onClick={() => (currentUser.clockedIn ? clockOut() : clockIn())}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all shadow-md ${
                currentUser.clockedIn
                  ? "bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25"
                  : "bg-lime-500 text-white hover:bg-lime-400"
              }`}
            >
              {currentUser.clockedIn ? "Clock Out" : "Clock In"}
            </button>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pt-6 mt-6 border-t border-white/5 no-scrollbar">
          <button
            onClick={() => setActiveView("engineering")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "engineering"
                ? "bg-lime-500 text-white font-bold shadow-lg shadow-lime-500/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Infrastructure &amp; Systems Performance</span>
          </button>

          <button
            onClick={() => setActiveView("ponytail")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "ponytail"
                ? "bg-lime-500 text-white font-bold shadow-lg shadow-lime-500/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Clean Architecture & Code Health</span>
          </button>

          <button
            onClick={() => setActiveView("appsec")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "appsec"
                ? "bg-lime-500 text-white font-bold shadow-lg shadow-lime-500/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AppSec Security Guard</span>
          </button>

          <button
            onClick={() => setActiveView("astrixx_dev")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "astrixx_dev"
                ? "bg-lime-500 text-white font-bold shadow-lg shadow-lime-500/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>astrixx Code & Query Solver</span>
          </button>

          <button
            onClick={() => setActiveView("daily_drop")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "daily_drop"
                ? "bg-lime-500 text-white font-bold shadow-lg shadow-lime-500/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Developer Daily Drop (EOD)</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: INFRASTRUCTURE & EDGE TELEMETRY */}
      {activeView === "engineering" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>CLOUDFLARE EDGE LATENCY</span>
                  <Server className="w-4 h-4 text-lime-400" />
                </div>
                <div className="text-2xl font-black text-white font-mono">{edgeLatency}</div>
                <div className="text-[11px] text-emerald-400 font-mono">Zero Origin Choke</div>
              </div>
            </Interactive3DCard>

            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>POSTGRES CONNECTION POOL</span>
                  <Database className="w-4 h-4 text-lime-400" />
                </div>
                <div className="text-2xl font-black text-lime-400 font-mono">{dbConnections}</div>
                <div className="text-[11px] text-slate-400 font-mono">Supabase Pooled Port 6543</div>
              </div>
            </Interactive3DCard>

            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>BUILD PIPELINE STATUS</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-black text-emerald-400 font-mono">0 Errors</div>
                <div className="text-[11px] text-slate-400 font-mono">Next.js 15.2 Production Ready</div>
              </div>
            </Interactive3DCard>

            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>ACTIVE REPO BRANCH</span>
                  <GitBranch className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-sm font-bold text-white font-mono truncate">{activeBranch}</div>
                <div className="text-[11px] text-sky-400 font-mono">Surgical Diffs Only</div>
              </div>
            </Interactive3DCard>
          </div>

          {/* Architecture Specification */}
          <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-lime-400" />
              Astrivix Systems Architecture Overview
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <span className="text-lime-400 font-bold block">Frontend Edge Stack</span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Next.js 15 with React 19, Tailwind CSS v4, Framer Motion, and Three.js WebGL canvas. Zero bloated CSS frameworks.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <span className="text-lime-400 font-bold block">Data & Storage Tier</span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  PostgreSQL with transaction pooler and Cloudflare R2 for zero-egress asset storage. Strict parameterized queries.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <span className="text-sky-400 font-bold block">Local AI Inference</span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Ollama local server running Qwen 2.5 Coder 7B at localhost:11434. $0 cloud token bills for the entire team.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: PONYTAIL SENIOR DEV MODE */}
      {activeView === "ponytail" && (
        <div className="space-y-4">
          <PonytailModule />
        </div>
      )}

      {/* VIEW 3: APPSEC SECURITY GUARD */}
      {activeView === "appsec" && (
        <div className="space-y-4">
          <AppSecAuditorModule />
        </div>
      )}

      {/* VIEW 4: ASTRIXX CODE & QUERY SOLVER */}
      {activeView === "astrixx_dev" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 pb-3 border-b border-white/5">
              <Bot className="w-5 h-5 text-lime-400" />
              <div>
                <h3 className="text-base font-bold text-white">astrixx Code Architect</h3>
                <p className="text-xs text-slate-400 font-mono">Local Qwen2.5-Coder • $0 API Cost</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1.5">ENGINEERING / CONCURRENCY BOTTLENECK</label>
                <textarea
                  rows={4}
                  value={codeQuery}
                  onChange={(e) => setCodeQuery(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400 resize-none"
                />
              </div>

              <button
                onClick={handleGenerateCode}
                disabled={isGeneratingCode}
                className="w-full py-3 rounded-xl bg-lime-500 text-white font-bold text-xs hover:bg-lime-400 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-lime-500/20"
              >
                <Sparkles className={`w-4 h-4 ${isGeneratingCode ? "animate-spin" : ""}`} />
                {isGeneratingCode ? "astrixx Analyzing Code & Concurrency..." : "Synthesize Edge Code Fix"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 rounded-[28px] bg-[#14171f] border border-white/10 flex flex-col justify-between space-y-4 shadow-xl">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-lime-400" />
                  Surgical Implementation Pattern
                </span>
                <span className="text-[10px] font-mono text-lime-400">Production Ready</span>
              </div>

              <div className="p-5 rounded-2xl bg-black/60 border border-white/5 font-mono text-xs text-slate-200 leading-relaxed min-h-[140px] whitespace-pre-wrap select-all">
                {aiCodeSolution}
              </div>
            </div>

            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Verified against Next.js 15 & Cloudflare Edge specs</span>
              <span className="text-lime-400 font-semibold">Zero Memory Leaks</span>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 5: DEV DAILY DROP & DIRECT MEMO */}
      {activeView === "daily_drop" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-lime-400" />
                <h3 className="text-base font-bold text-white">The Daily Drop: Engineering EOD Report</h3>
              </div>
              <span className="text-xs font-mono text-slate-400">Routes to Executive Dashboard</span>
            </div>

            <form onSubmit={handleSubmitEod} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">PRS MERGED</label>
                  <input
                    type="text"
                    value={prsMerged}
                    onChange={(e) => setPrsMerged(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">BUILD STATUS</label>
                  <input
                    type="text"
                    value={buildStatus}
                    onChange={(e) => setBuildStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">INFRA UPTIME</label>
                  <input
                    type="text"
                    value={infraHealth}
                    onChange={(e) => setInfraHealth(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">CODE DELIVERABLES & BLOCKERS</label>
                <textarea
                  rows={4}
                  value={eodNotes}
                  onChange={(e) => setEodNotes(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-lime-500 text-white font-bold text-xs hover:bg-lime-400 transition-all flex items-center justify-center gap-2 shadow-lg shadow-lime-500/20"
              >
                <CheckCircle2 className="w-4 h-4" />
                {submittedDrop ? "Engineering Report Transmitted to Founder!" : "Submit Daily Drop (EOD Report)"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 p-6 rounded-[28px] bg-[#14171f] border border-white/10 flex flex-col justify-between space-y-4 shadow-xl">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-lime-400" />
                  Direct Memo to Founder
                </span>
                <span className="text-[10px] font-mono text-lime-300 bg-lime-500/10 px-2 py-0.5 rounded-full border border-lime-500/20 font-bold">
                  Executive Review
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Need schema change sign-off or production server infrastructure upgrades? Submit an official Direct Memo to Founder Dwaiiypayan (`001`).
              </p>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">MEMO SUBJECT</label>
                <input
                  type="text"
                  value={memoSubject}
                  onChange={(e) => setMemoSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400"
                />
              </div>
            </div>

            <button
              onClick={handleSendMemo}
              className="w-full py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/10 font-bold text-xs transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5 text-lime-400" />
              {memoSent ? "Memo Delivered to Founder Dashboard!" : "Transmit Direct Memo"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
