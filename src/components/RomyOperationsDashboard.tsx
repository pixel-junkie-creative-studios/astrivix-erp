"use client";

import React, { useState, useRef } from "react";
import { useErp } from "@/lib/store";
import { BorderBeam } from "./ui/BorderBeam";
import { ThinkingOrb } from "./ui/ThinkingOrb";
import { Interactive3DCard } from "./ui/Interactive3DCard";
import { DailyReportsReviewPanel } from "./DailyReportsReviewPanel";
import { TeamCredentialsManagerModal } from "./TeamCredentialsManagerModal";
import { ClientAcquisitionManager } from "./ClientAcquisitionManager";
import {
  Layers,
  CheckCircle2,
  Clock,
  Send,
  Sparkles,
  Bot,
  AlertTriangle,
  TrendingUp,
  Briefcase,
  Users,
  Calendar,
  FileText,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  RotateCw,
  Shield,
  UserCheck,
  Megaphone,
  KeyRound,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export function RomyOperationsDashboard() {
  const {
    currentUser,
    kanbanTasks,
    clockIn,
    clockOut,
    submitDailyDrop,
    submitDirectMemo,
    isCoFounder,
    actingPersona,
    setActingPersona,
    earlyClockOutRequests,
    respondToEarlyClockOut,
    leaveRequests,
    approveLeaveRequest,
    rejectLeaveRequest,
  } = useErp();

  const [activeView, setActiveView] = useState<
    "operations" | "client_leads" | "onboarding" | "astrixx_ops" | "daily_drop" | "jithin_marketing" | "team_reports"
  >("operations");

  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);

  const [sendAsFounderPersona, setSendAsFounderPersona] = useState(true);

  const navScrollRef = useRef<HTMLDivElement>(null);
  const scrollNav = (direction: 'left' | 'right') => {
    if (navScrollRef.current) {
      navScrollRef.current.scrollBy({ left: direction === 'left' ? -260 : 260, behavior: 'smooth' });
    }
  };

  // Onboarding milestones
  const [onboardingClients, setOnboardingClients] = useState([
    {
      id: "cli-1",
      name: "Modra Ink",
      lead: "Peter Thomas",
      stage: "Contract Finalized",
      progress: 85,
      slaStatus: "On Track",
      assignee: "Romy Roy (007)",
      dueDate: "Tomorrow, 6 PM",
    },
    {
      id: "cli-2",
      name: "Apex FinTech",
      lead: "Ananya Rao",
      stage: "Staging Verification",
      progress: 60,
      slaStatus: "On Track",
      assignee: "Binil Jayan (006)",
      dueDate: "Friday, 12 PM",
    },
    {
      id: "cli-3",
      name: "Starlight Bio",
      lead: "Dr. Evelyn Reed",
      stage: "Edge DB Provisioning",
      progress: 40,
      slaStatus: "Attention Needed",
      assignee: "Binil Jayan (006)",
      dueDate: "Monday, 4 PM",
    },
  ]);

  // Operations AI Assistant
  const [capacityQuery, setCapacityQuery] = useState(
    "How should we allocate developer capacity between Modra Ink launch and Apex FinTech staging without breaching 2-week sprint SLAs?"
  );
  const [aiOpsPlan, setAiOpsPlan] = useState(
    "Allocate 70% of Binil's hours to Modra Ink's final staging verification over the next 48 hours to secure the $20,000 retainer. Starlight Bio DB migration can run asynchronously with Cloudflare edge caching to stay within 0 SLA breaches."
  );
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  // EOD Drop
  const [velocityScore, setVelocityScore] = useState("98.4%");
  const [sprintsDelivered, setSprintsDelivered] = useState("4 / 4");
  const [activeRoadblocks, setActiveRoadblocks] = useState("Zero Critical SLA Breaches");
  const [eodNotes, setEodNotes] = useState(
    "Modra Ink milestone 1 onboarding sprint delivered on schedule. Synchronized with Akshay on proposal requirements and verified Binil's edge database schemas."
  );
  const [submittedDrop, setSubmittedDrop] = useState(false);

  // Memo to Founder
  const [memoSubject, setMemoSubject] = useState("Sprint Velocity Sign-Off & Client SLA Retention Status");
  const [memoSent, setMemoSent] = useState(false);

  const handleGeneratePlan = async () => {
    setIsGeneratingPlan(true);
    try {
      const res = await fetch("/api/astrixx/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `You are astrixx, Astrivix Corp's local operations & client acquisition strategist. Provide an actionable resource planning response for: '${capacityQuery}'. Output only 2-3 sentences.`,
          userRole: "operations",
        }),
      });
      const data = await res.json();
      if (data.reply) {
        setAiOpsPlan(data.reply);
      }
    } catch {
      setAiOpsPlan(
        "Maintain max 2 simultaneous client onboarding sprints per fortnight to ensure quality retention and zero SLA breaches. Buffer 15% engineering bandwidth for edge staging fixes."
      );
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleSubmitEod = (e: React.FormEvent) => {
    e.preventDefault();
    submitDailyDrop({
      department: "Operations & Client Acquisition",
      wins: `Velocity: ${velocityScore} | Sprints: ${sprintsDelivered} | ${eodNotes}`,
      blockers: activeRoadblocks,
      planTomorrow: "Deploy Modra Ink staging checklist, align with Jithin on inbound campaign flow, review Qwen local performance.",
      metrics: `Velocity: ${velocityScore}, Sprints: ${sprintsDelivered}`,
      tags: ["Operations", "ClientAcquisition", "SLA", "Velocity"],
    });
    setSubmittedDrop(true);
    setTimeout(() => setSubmittedDrop(false), 3000);
  };

  const handleSendMemo = () => {
    submitDirectMemo({
      category: "strategic_decision",
      priority: "medium",
      subject: memoSubject,
      details: `Founder Dwaiiypayan,\n\nOperations summary for the client acquisition floor: Delivery velocity is at 98.4% with zero SLA breaches. Modra Ink onboarding sprint is 85% complete.\n\nReady for client hand-off pending your executive review.\n\n- Romy Roy\nOperations and Client Acquisition Manager (007)`,
    });
    setMemoSent(true);
    setTimeout(() => setMemoSent(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12 font-sans animate-in fade-in">
      {/* Header Banner for ROMY ROY */}
      <div className="relative rounded-[32px] bg-[#14171f] border border-white/10 p-6 sm:p-8 overflow-hidden shadow-2xl">
        <BorderBeam size={320} duration={14} colorFrom="#38bdf8" colorTo="#a3e635" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 p-0.5 shadow-[0_0_25px_rgba(56,189,248,0.3)] shrink-0">
              <div className="w-full h-full rounded-[14px] bg-[#0b0d11] flex items-center justify-center">
                <span className="text-xl font-extrabold text-sky-400 font-mono">RR</span>
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-sky-400 border-2 border-[#0b0d11]" />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black text-white tracking-tight">
                  Romy Roy
                </h1>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-sky-400/15 text-sky-400 border border-sky-400/30">
                  EMP ID: 007
                </span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10">
                  romy.ops@astrivix.in
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                <Layers className="w-3.5 h-3.5 text-sky-400" />
                <span>Co-Founder &amp; Head of Operations • Client Acquisition &amp; Sprint Operations</span>
              </div>

              {/* Working Hours Badge */}
              <div className="flex items-center gap-2 pt-1 text-[11px] font-mono text-zinc-400">
                <span className="px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-lime-300 font-semibold">
                  Working Hours: 10:00 AM – 4:30 PM
                </span>
                <span className="text-zinc-500">•</span>
                <span className="text-zinc-400">Daily Report required prior to 4:30 PM</span>
              </div>

              {/* Co-Founder Badge */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-[#38bdf8] text-black shadow-md flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Co-Founder</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-black/50 border border-white/5 font-mono text-xs">
              <ThinkingOrb state="working" size={18} />
              <div className="text-left">
                <span className="text-[10px] text-slate-500 block leading-none">OPERATIONS AI</span>
                <span className="text-sky-400 font-bold">astrixx Synced</span>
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
                  : "bg-sky-400 text-black hover:bg-sky-300"
              }`}
            >
              {currentUser.clockedIn ? "Clock Out" : "Clock In"}
            </button>

            <button
              onClick={() => setIsCredentialsModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center gap-1.5 transition"
              title="Manage team credentials & passwords"
            >
              <KeyRound className="w-3.5 h-3.5 text-sky-400" />
              <span>Team Passwords</span>
            </button>
          </div>
        </div>

        {/* View Switcher */}
        <div className="relative flex items-center pt-6 mt-6 border-t border-white/5 gap-2">
          <button
            onClick={() => scrollNav("left")}
            className="p-2 rounded-xl bg-black/80 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-white/10 shrink-0 transition"
            title="Scroll Left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={navScrollRef}
            className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth flex-1"
          >
          <button
            onClick={() => setActiveView("operations")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "operations"
                ? "bg-sky-400 text-black font-bold shadow-lg shadow-sky-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Sprint Velocity & SLA Metrics</span>
          </button>

          <button
            onClick={() => setActiveView("client_leads")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "client_leads"
                ? "bg-emerald-400 text-black font-bold shadow-lg shadow-emerald-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Client Leads (by Jithin)</span>
          </button>

          <button
            onClick={() => setActiveView("onboarding")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "onboarding"
                ? "bg-sky-400 text-black font-bold shadow-lg shadow-sky-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Client Onboarding Sprints</span>
          </button>

          <button
            onClick={() => setActiveView("astrixx_ops")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "astrixx_ops"
                ? "bg-sky-400 text-black font-bold shadow-lg shadow-sky-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>astrixx Resource & Capacity AI</span>
          </button>

          <button
            onClick={() => setActiveView("team_reports")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "team_reports"
                ? "bg-sky-400 text-black font-bold shadow-lg shadow-sky-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Team Daily Reports Review</span>
          </button>

          <button
            onClick={() => setActiveView("daily_drop")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "daily_drop"
                ? "bg-sky-400 text-black font-bold shadow-lg shadow-sky-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ops Daily Drop (EOD)</span>
          </button>

          <button
            onClick={() => setActiveView("jithin_marketing")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "jithin_marketing"
                ? "bg-[#38bdf8] text-black font-bold shadow-lg shadow-[#38bdf8]/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Employee: Jithin Raj V P (Marketing)</span>
          </button>
        </div>

          <button
            onClick={() => scrollNav("right")}
            className="p-2 rounded-xl bg-black/80 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-white/10 shrink-0 transition"
            title="Scroll Right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* VIEW 1: SPRINT VELOCITY & SLA METRICS */}
      {activeView === "operations" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>DELIVERY VELOCITY</span>
                  <TrendingUp className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-2xl font-black text-white font-mono">98.4%</div>
                <div className="text-[11px] text-sky-400 font-mono">+3.2% vs previous fortnight</div>
              </div>
            </Interactive3DCard>

            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>ACTIVE SPRINTS</span>
                  <Layers className="w-4 h-4 text-lime-400" />
                </div>
                <div className="text-2xl font-black text-lime-400 font-mono">4 Ongoing</div>
                <div className="text-[11px] text-slate-400 font-mono">Max Capacity: 5 concurrent</div>
              </div>
            </Interactive3DCard>

            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>CLIENT SLA HEALTH</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-black text-emerald-400 font-mono">100% Passed</div>
                <div className="text-[11px] text-slate-400 font-mono">0 SLA breaches recorded</div>
              </div>
            </Interactive3DCard>

            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>CONTRACTOR BURNDOWN</span>
                  <Activity className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-2xl font-black text-white font-mono">14 Days</div>
                <div className="text-[11px] text-indigo-400 font-mono">Average time-to-onboard</div>
              </div>
            </Interactive3DCard>
          </div>

          {/* Active Deliverable Tasks */}
          <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-400" />
                <h3 className="text-base font-bold text-white">Cross-Department Client Sprints (Romy's Board)</h3>
              </div>
              <span className="text-xs font-mono text-slate-400">{kanbanTasks.length} Tracked Milestones</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kanbanTasks.map((t) => (
                <div key={t.id} className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-sky-400/10 text-sky-400 border border-sky-400/20 font-bold uppercase">
                      {t.client}
                    </span>
                    <span className="text-slate-400">{t.deadline}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{t.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2">{t.description}</p>
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Owner: <strong className="text-white">{t.assignee}</strong></span>
                    <span className="text-lime-400 font-bold">{t.budget}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: ONBOARDING MILESTONES */}
      {activeView === "onboarding" && (
        <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <h3 className="text-base font-bold text-white">Enterprise Client Onboarding Trackers</h3>
            <span className="text-xs font-mono text-slate-400">Strict SLA Protocol</span>
          </div>

          <div className="space-y-3">
            {onboardingClients.map((client) => (
              <div
                key={client.id}
                className="p-5 rounded-2xl bg-black/40 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">{client.name}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-slate-300">
                      Contact: {client.lead}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono">
                    Stage: <span className="text-white font-semibold">{client.stage}</span> • Due: {client.dueDate}
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <div className="w-40 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>Progress</span>
                      <span className="text-sky-400 font-bold">{client.progress}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-black/80 rounded-full overflow-hidden">
                      <div className="h-full bg-sky-400 rounded-full" style={{ width: `${client.progress}%` }} />
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {client.slaStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 3: ASTRIXX RESOURCE & CAPACITY AI */}
      {activeView === "astrixx_ops" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 pb-3 border-b border-white/5">
              <Bot className="w-5 h-5 text-sky-400" />
              <div>
                <h3 className="text-base font-bold text-white">astrixx Operations Co-Pilot</h3>
                <p className="text-xs text-slate-400 font-mono">Local Qwen2.5-Coder • Capacity Optimizer</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1.5">RESOURCE ALLOCATION BOTTLENECK</label>
                <textarea
                  rows={4}
                  value={capacityQuery}
                  onChange={(e) => setCapacityQuery(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-sky-400 resize-none"
                />
              </div>

              <button
                onClick={handleGeneratePlan}
                disabled={isGeneratingPlan}
                className="w-full py-3 rounded-xl bg-sky-400 text-black font-bold text-xs hover:bg-sky-300 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-sky-400/20"
              >
                <Sparkles className={`w-4 h-4 ${isGeneratingPlan ? "animate-spin" : ""}`} />
                {isGeneratingPlan ? "astrixx Computing Allocation..." : "Calculate Optimum Sprint Allocation"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 rounded-[28px] bg-[#14171f] border border-white/10 flex flex-col justify-between space-y-4 shadow-xl">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-sky-400" />
                  Recommended Operational Strategy
                </span>
                <span className="text-[10px] font-mono text-lime-400">Zero SLA Risk</span>
              </div>

              <div className="p-5 rounded-2xl bg-black/60 border border-white/5 font-mono text-xs text-slate-200 leading-relaxed min-h-[140px] whitespace-pre-wrap select-all">
                {aiOpsPlan}
              </div>
            </div>

            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Sprint Buffer: 15% Reserved</span>
              <span className="text-sky-400 font-semibold">Ready for Execution</span>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: CLIENT ACQUISITION LEADS & CRM PIPELINE (ENTERED BY JITHIN) */}
      {activeView === "client_leads" && (
        <ClientAcquisitionManager canAddAndEdit={false} />
      )}

      {/* VIEW: TEAM DAILY REPORTS REVIEW PANEL */}
      {activeView === "team_reports" && (
        <DailyReportsReviewPanel reviewerName="Romy Roy" reviewerRole="operations" />
      )}

      {/* VIEW 4: OPS DAILY DROP & DIRECT MEMO */}
      {activeView === "daily_drop" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-sky-400" />
                <h3 className="text-base font-bold text-white">The Daily Drop: Operations EOD Report</h3>
              </div>
              <span className="text-xs font-mono text-slate-400">Routes to Executive Dashboard</span>
            </div>

            <form onSubmit={handleSubmitEod} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">SPRINT VELOCITY</label>
                  <input
                    type="text"
                    value={velocityScore}
                    onChange={(e) => setVelocityScore(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">SPRINTS DELIVERED</label>
                  <input
                    type="text"
                    value={sprintsDelivered}
                    onChange={(e) => setSprintsDelivered(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">SLA BREACH STATUS</label>
                  <input
                    type="text"
                    value={activeRoadblocks}
                    onChange={(e) => setActiveRoadblocks(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">OPERATIONS HIGHLIGHTS & SPRINT VELOCITY</label>
                <textarea
                  rows={4}
                  value={eodNotes}
                  onChange={(e) => setEodNotes(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-sky-400 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-sky-400 text-black font-bold text-xs hover:bg-sky-300 transition-all flex items-center justify-center gap-2 shadow-lg shadow-sky-400/20"
              >
                <CheckCircle2 className="w-4 h-4" />
                {submittedDrop ? "Operations Report Transmitted to Founder!" : "Submit Daily Drop (EOD Report)"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 p-6 rounded-[28px] bg-[#14171f] border border-white/10 flex flex-col justify-between space-y-4 shadow-xl">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-sky-400" />
                  Direct Memo to Founder
                </span>
                <span className="text-[10px] font-mono text-lime-300 bg-lime-500/10 px-2 py-0.5 rounded-full border border-lime-500/20 font-bold">
                  Executive Review
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Need milestone sign-offs or strategic scope adjustment? Transmit a structured Direct Memo to Founder Dwaiiypayan (`001`).
              </p>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">MEMO SUBJECT</label>
                <input
                  type="text"
                  value={memoSubject}
                  onChange={(e) => setMemoSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
                />
              </div>

              {/* Persona Signature Toggle */}
              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-slate-300">
                  <input
                    type="checkbox"
                    checked={sendAsFounderPersona}
                    onChange={(e) => setSendAsFounderPersona(e.target.checked)}
                    className="accent-[#38bdf8] rounded"
                  />
                  <span>Sign & Issue as Dwaiiypayan Chakrabhorthy (Founder & MD)</span>
                </label>
              </div>
            </div>

            <button
              onClick={handleSendMemo}
              className="w-full py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/10 font-bold text-xs transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5 text-sky-400" />
              {memoSent
                ? (sendAsFounderPersona ? "Signed & Issued as Dwaiiypayan (Founder)!" : "Memo Transmitted as Romy Roy!")
                : (sendAsFounderPersona ? "Transmit with Dwaiiypayan Founder Signature" : "Transmit as Romy Roy")}
            </button>
          </div>
        </div>
      )}

      {/* VIEW 5: JITHIN RAJ V P (OUR REAL EMPLOYEE) MARKETING FUNNEL SUPERVISION */}
      {activeView === "jithin_marketing" && (
        <div className="space-y-6">
          <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#38bdf8] animate-ping" />
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    Operations Intake: Jithin Raj V P (Marketing Pipeline)
                  </h3>
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-sky-400/15 text-sky-400 border border-sky-400/30 font-bold">
                    ID: 008 • Marketing Lead
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Monitoring lead-to-onboarding handoff from Jithin's ad campaigns into Romy's sprint floor.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/jithin"
                  className="px-3.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-mono font-medium flex items-center gap-1.5 transition border border-white/10"
                >
                  <span>Open Jithin's Dashboard</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-sky-400" />
                </a>
              </div>
            </div>

            {/* Performance KPIs for Jithin */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 block">INBOUND VELOCITY</span>
                <span className="text-xl font-bold text-white">5.4 Leads / Day</span>
                <span className="text-[10px] text-sky-400 block">Direct into Sprint Funnel</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 block">CONVERSION TO CONTRACT</span>
                <span className="text-xl font-bold text-[#a3e635]">42.8%</span>
                <span className="text-[10px] text-slate-400 block">SLA Intake Target: 35%</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 block">JITHIN CAMPAIGN SPEND</span>
                <span className="text-xl font-bold text-white">₹18,000 / day</span>
                <span className="text-[10px] text-[#a3e635] block">4.6x Verified ROAS</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 block">ZERO-SLA BREACH GUARANTEE</span>
                <span className="text-xl font-bold text-white">100% On-Track</span>
                <span className="text-[10px] text-sky-400 block">Zero Delays</span>
              </div>
            </div>

            {/* Operational Directive to Jithin */}
            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-3">
              <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-sky-400" />
                <span>Issue Operational Funnel Directive to Jithin</span>
              </h4>

              <p className="text-xs text-slate-300">
                Direct Jithin to prioritize high-intent BioTech & FinTech decision-maker traffic to feed Akshay's B2B pipeline.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  onClick={() => {
                    submitDirectMemo({
                      category: "strategic_decision",
                      priority: "urgent",
                      subject: "Funnel Handoff Directive to Jithin Raj V P",
                      details: "Focus Google Ads & Meta retargeting strictly on CTOs and Engineering VPs. Onboarding SLA requires pre-qualified leads with active PostgreSQL / Workspace migration budgets.\n\nSigned,\nDwaiiypayan Chakrabhorthy\nFounder & Managing Director",
                    });
                    alert("Directive dispatched to Jithin with Founder Dwaiiypayan Chakrabhorthy's official seal!");
                  }}
                  className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-black font-bold text-xs transition shadow-md shadow-sky-400/20 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Issue Funnel Directive to Jithin (as Dwaiiypayan)</span>
                </button>
              </div>
            </div>

            {/* Early Clock-Out Authorization Review */}
            <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-sky-400" />
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    Early Clock-Out Requests Pending Review
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  Operations Sign-Off Gate
                </span>
              </div>

              {earlyClockOutRequests.length === 0 ? (
                <div className="text-center py-4 text-xs font-mono text-slate-500">
                  No active early clock-out requests. Shift protocol normal (10:00 AM – 4:30 PM).
                </div>
              ) : (
                <div className="space-y-2.5">
                  {earlyClockOutRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-3.5 rounded-xl bg-black/60 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{req.userName}</span>
                          <span className="text-[10px] text-slate-400">at {req.requestedAt}</span>
                          <span className={`text-[9px] px-2 py-0.2 rounded-full font-bold ${
                            req.status === 'approved'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : req.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}>
                            {req.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-slate-300 italic">"{req.reason}"</p>
                      </div>

                      {req.status === 'pending' ? (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => respondToEarlyClockOut(req.id, 'approved', 'Romy Roy (Operations)')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition"
                          >
                            Approve Early Exit
                          </button>
                          <button
                            onClick={() => respondToEarlyClockOut(req.id, 'rejected', 'Romy Roy (Operations)')}
                            className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 text-xs transition"
                          >
                            Decline
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          Reviewed by {req.reviewedBy || 'Manager'}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Employee Leave & Time-Off Action Cards */}
            <div className="p-5 rounded-2xl bg-[#14171f] border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-lime-400" />
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    Team Leave &amp; Time-Off Authorization Cards
                  </span>
                </div>
                <span className="text-[10px] font-mono text-lime-400 bg-lime-500/10 px-2 py-0.5 rounded border border-lime-500/20">
                  Calendar Sync Active
                </span>
              </div>

              {leaveRequests.length === 0 ? (
                <div className="text-center py-4 text-xs font-mono text-slate-500">
                  No pending time-off requests. Full team roster on active schedule.
                </div>
              ) : (
                <div className="space-y-3">
                  {leaveRequests.map((leave) => {
                    const isPending = leave.status === 'pending';
                    const isApproved = leave.status === 'approved';

                    return (
                      <div
                        key={leave.id}
                        className={`p-4 rounded-xl border transition flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs ${
                          isPending
                            ? 'bg-lime-950/20 border-lime-500/30 shadow-md'
                            : 'bg-black/40 border-white/5'
                        }`}
                      >
                        <div className="space-y-1.5 font-sans">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">{leave.userName}</span>
                            <span className="text-[10px] uppercase font-mono px-2 py-0.2 rounded-full font-bold bg-white/10 text-slate-300">
                              {leave.leaveType}
                            </span>
                            <span
                              className={`text-[9px] font-mono px-2 py-0.2 rounded-full font-bold uppercase ${
                                isApproved
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : leave.status === 'rejected'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {leave.status}
                            </span>
                          </div>

                          <div className="text-slate-300 flex items-center gap-2 font-mono text-[11px]">
                            <Calendar className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                            <span>
                              Dates: <strong className="text-white">{leave.startDate}</strong> to <strong className="text-white">{leave.endDate}</strong>
                            </span>
                            <span className="text-slate-500">• Requested: {leave.requestedAt}</span>
                          </div>

                          <p className="text-slate-300 text-xs italic bg-white/[0.02] p-2 rounded-lg border border-white/5">
                            &ldquo;{leave.reason}&rdquo;
                          </p>
                        </div>

                        {/* Action buttons or approval badge */}
                        <div className="flex items-center gap-2 shrink-0">
                          {isPending ? (
                            <>
                              <button
                                onClick={() => approveLeaveRequest(leave.id)}
                                className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition flex items-center gap-1 shadow-md shadow-emerald-500/20 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve &amp; Sync Calendar</span>
                              </button>
                              <button
                                onClick={() => rejectLeaveRequest(leave.id)}
                                className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs transition cursor-pointer"
                              >
                                Decline
                              </button>
                            </>
                          ) : (
                            <div className="flex flex-col items-end text-right">
                              <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Calendar Status: {isApproved ? 'Approved & Logged' : 'Declined'}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">
                                Decision by {leave.approvedBy || 'Operations'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Team Credentials & Access Manager Modal */}
      <TeamCredentialsManagerModal
        isOpen={isCredentialsModalOpen}
        onClose={() => setIsCredentialsModalOpen(false)}
      />
    </div>
  );
}
