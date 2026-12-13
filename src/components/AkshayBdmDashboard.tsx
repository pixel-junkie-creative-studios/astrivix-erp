"use client";

import React, { useState, useRef } from "react";
import { useErp } from "@/lib/store";
import { BorderBeam } from "./ui/BorderBeam";
import { ThinkingOrb } from "./ui/ThinkingOrb";
import { Interactive3DCard } from "./ui/Interactive3DCard";
import { ClientHunterModule } from "./ClientHunterModule";
import { First100CustomersModule } from "./First100CustomersModule";
import { DailyReportsReviewPanel } from "./DailyReportsReviewPanel";
import { TeamCredentialsManagerModal } from "./TeamCredentialsManagerModal";
import { ClientAcquisitionManager } from "./ClientAcquisitionManager";
import {
  Briefcase,
  Target,
  Users,
  MapPin,
  TrendingUp,
  DollarSign,
  PhoneCall,
  Mail,
  Send,
  Calendar,
  Sparkles,
  Bot,
  Copy,
  Check,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Calculator,
  Search,
  Filter,
  Shield,
  UserCheck,
  Megaphone,
  KeyRound,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export function AkshayBdmDashboard() {
  const navScrollRef = useRef<HTMLDivElement>(null);
  const scrollNav = (direction: "left" | "right") => {
    if (navScrollRef.current) {
      navScrollRef.current.scrollBy({ left: direction === "left" ? -260 : 260, behavior: "smooth" });
    }
  };
  const {
    currentUser,
    leads,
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
    "pipeline" | "client_leads" | "gmaps" | "first100" | "astrixx_sales" | "daily_drop" | "jithin_employee" | "team_reports"
  >("pipeline");

  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);

  // Send as founder persona checkbox
  const [sendAsFounderPersona, setSendAsFounderPersona] = useState(true);

  // BDM objection handler & proposal drafter state
  const [clientPain, setClientPain] = useState("Client says $199/mo is too high for their 6-person agency");
  const [salesResponse, setSalesResponse] = useState(
    "Break down the hourly unit economics: A 6-person agency losing just 3 hours per employee each week on disorganized tools loses $2,500+/mo in billable contractor hours. At $199/mo, Astrivix is a 12x ROI on day one."
  );
  const [isGeneratingPitch, setIsGeneratingPitch] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);

  // Daily Drop states
  const [callsDone, setCallsDone] = useState("14");
  const [dealsMoved, setDealsMoved] = useState("3");
  const [pipelineAdded, setPipelineAdded] = useState("₹8,50,000");
  const [eodNotes, setEodNotes] = useState(
    "Met with Modra Ink CEO (Peter Thomas); proposal of $20,000 pending final review. Metamorphosis deal moving to contract stage."
  );
  const [submittedDrop, setSubmittedDrop] = useState(false);

  // Direct Memo to Founder
  const [memoSubject, setMemoSubject] = useState("Modra Ink Enterprise Retainer Sign-off ($20,000)");
  const [memoSent, setMemoSent] = useState(false);

  const handleGeneratePitch = async () => {
    setIsGeneratingPitch(true);
    try {
      const res = await fetch("/api/astrixx/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `You are astrixx, Astrivix Corp's local enterprise sales strategist. Provide a razor-sharp, value-based objection handling response for: '${clientPain}'. Focus on unit economics and ROI. Keep it within 3 sentences.`,
          userRole: "bdm",
        }),
      });
      const data = await res.json();
      if (data.reply) {
        setSalesResponse(data.reply);
      }
    } catch {
      setSalesResponse(
        "Remind them of the cost of inaction: One misplaced client asset or delayed sprint billing costs more than an entire year of Astrivix. Offer our 14-day zero-risk trial to prove the hours saved."
      );
    } finally {
      setIsGeneratingPitch(false);
    }
  };

  const handleCopyPitch = () => {
    navigator.clipboard.writeText(salesResponse);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2000);
  };

  const handleSubmitEod = (e: React.FormEvent) => {
    e.preventDefault();
    submitDailyDrop({
      department: "Business Development",
      wins: `Calls Made: ${callsDone} | Deals Advanced: ${dealsMoved} | Pipeline Value: ${pipelineAdded}. ${eodNotes}`,
      blockers: "Waiting on Founder sign-off for Modra Ink contract clause.",
      planTomorrow: "Follow up with Modra Ink, run Google Maps scraper on Pune FinTechs, close Metamorphosis retainer.",
      metrics: `Calls: ${callsDone}, Deals: ${dealsMoved}, Pipeline: ${pipelineAdded}`,
      tags: ["BDM", "Sales", "Enterprise", "ModraInk"],
    });
    setSubmittedDrop(true);
    setTimeout(() => setSubmittedDrop(false), 3000);
  };

  const handleSendMemo = () => {
    submitDirectMemo({
      category: "strategic_decision",
      priority: "high",
      subject: memoSubject,
      details: `Founder Dwaiiypayan,\n\nWe have finalized the scope for Modra Ink's Workspace onboarding at $20,000 retainer. Peter Thomas is ready to execute payment via Stripe upon your formal sign-off.\n\nPlease review and approve the proposal in the Executive dashboard.\n\n- Akshay Kamal\nCo-Founder & Head of Business Development (003)`,
    });
    setMemoSent(true);
    setTimeout(() => setMemoSent(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12 font-sans animate-in fade-in">
      {/* Personalized Header Banner for AKSHAY KAMAL */}
      <div className="relative rounded-[32px] bg-[#14171f] border border-white/10 p-6 sm:p-8 overflow-hidden shadow-2xl">
        <BorderBeam size={320} duration={14} colorFrom="#8b5cf6" colorTo="#6366f1" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            {/* Custom BDM Monogram Avatar */}
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-lime-400 to-sky-500 p-0.5 shadow-[0_0_25px_rgba(163,230,53,0.3)] shrink-0">
              <div className="w-full h-full rounded-[14px] bg-[#0b0d11] flex items-center justify-center">
                <span className="text-xl font-extrabold text-lime-400 font-mono">AK</span>
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-lime-400 border-2 border-[#0b0d11]" />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black text-white tracking-tight">
                  Akshay Kamal
                </h1>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-lime-400/15 text-lime-400 border border-lime-400/30">
                  EMP ID: 003
                </span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10">
                  akshay.bde@astrivix.in
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                <Briefcase className="w-3.5 h-3.5 text-lime-400" />
                <span>Co-Founder &amp; Business Development Manager • Client Acquisition Team</span>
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
                <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-[#a3e635] text-black shadow-md flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Co-Founder</span>
                </span>
              </div>
            </div>
          </div>

          {/* Attendance Quick Action */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-black/50 border border-white/5 font-mono text-xs">
              <ThinkingOrb state="thinking" size={18} />
              <div className="text-left">
                <span className="text-[10px] text-slate-500 block leading-none">SALES AI CO-PILOT</span>
                <span className="text-lime-400 font-bold">astrixx Ready</span>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-black/50 border border-white/5 font-mono text-xs">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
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
                  : "bg-lime-400 text-black hover:bg-lime-300"
              }`}
            >
              {currentUser.clockedIn ? "Clock Out" : "Clock In"}
            </button>

            <button
              onClick={() => setIsCredentialsModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center gap-1.5 transition"
              title="Manage team credentials & passwords"
            >
              <KeyRound className="w-3.5 h-3.5 text-lime-400" />
              <span>Team Passwords</span>
            </button>
          </div>
        </div>

        {/* BDM View Switcher Pills */}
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
            onClick={() => setActiveView("pipeline")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "pipeline"
                ? "bg-lime-400 text-black font-bold shadow-lg shadow-lime-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Deals & Pipeline CRM</span>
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
            <span>Client Leads (Logged by Jithin)</span>
          </button>

          <button
            onClick={() => setActiveView("gmaps")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "gmaps"
                ? "bg-lime-400 text-black font-bold shadow-lg shadow-lime-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Google Maps Scraper (gosom)</span>
          </button>

          <button
            onClick={() => setActiveView("first100")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "first100"
                ? "bg-lime-400 text-black font-bold shadow-lg shadow-lime-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>First 100 Customers Sales Engine</span>
          </button>

          <button
            onClick={() => setActiveView("astrixx_sales")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "astrixx_sales"
                ? "bg-lime-400 text-black font-bold shadow-lg shadow-lime-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>astrixx Objection & Pitch Solver</span>
          </button>

          <button
            onClick={() => setActiveView("team_reports")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "team_reports"
                ? "bg-lime-400 text-black font-bold shadow-lg shadow-lime-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Team Daily Reports Review</span>
          </button>

          <button
            onClick={() => setActiveView("daily_drop")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "daily_drop"
                ? "bg-lime-400 text-black font-bold shadow-lg shadow-lime-400/20"
                : "bg-black/40 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>BDM Daily Drop (EOD)</span>
          </button>

          <button
            onClick={() => setActiveView("jithin_employee")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeView === "jithin_employee"
                ? "bg-[#a3e635] text-black font-bold shadow-lg shadow-[#a3e635]/20"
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

      {/* VIEW 1: PIPELINE & DEALS CRM */}
      {activeView === "pipeline" && (
        <div className="space-y-6">
          {/* Top Aggregated KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>ACTIVE PIPELINE VALUE</span>
                  <DollarSign className="w-4 h-4 text-lime-400" />
                </div>
                <div className="text-2xl font-black text-white font-mono">₹49,30,000</div>
                <div className="text-[11px] text-lime-400 font-mono">34 Qualified Opportunities</div>
              </div>
            </Interactive3DCard>

            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>DEALS WON THIS SPRINT</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-black text-emerald-400 font-mono">20 Closed</div>
                <div className="text-[11px] text-slate-400 font-mono">Target: 18 (Exceeded)</div>
              </div>
            </Interactive3DCard>

            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>UPCOMING MEETS TODAY</span>
                  <Calendar className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-2xl font-black text-white font-mono">3 Scheduled</div>
                <div className="text-[11px] text-sky-400 font-mono">Peter Thomas at 2:00 PM</div>
              </div>
            </Interactive3DCard>

            <Interactive3DCard maxTilt={6} className="rounded-2xl">
              <div className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>PROPOSALS PENDING REVIEW</span>
                  <Send className="w-4 h-4 text-lime-400" />
                </div>
                <div className="text-2xl font-black text-white font-mono">$20,000</div>
                <div className="text-[11px] text-lime-400 font-mono">Alesha Hyacinth (Metamorphosis)</div>
              </div>
            </Interactive3DCard>
          </div>

          {/* Active Deals List */}
          <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-lime-400" />
                <h3 className="text-base font-bold text-white">Akshay's Active Client Negotiations</h3>
              </div>
              <span className="text-xs font-mono text-slate-400">Sorted by Value</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  id: "deal-1",
                  company: "Modra Ink",
                  value: "$20,000",
                  contact: "Peter Thomas (CEO)",
                  stage: "Won / Contract Active",
                  note: "Scope approved. Retainer active.",
                },
                {
                  id: "deal-2",
                  company: "Metamorphosis Studio",
                  value: "$12,500",
                  contact: "Alesha Hyacinth (Founder)",
                  stage: "Proposal Sent",
                  note: "Proposal delivered. Reviewing timeline.",
                },
                {
                  id: "deal-3",
                  company: "Apex FinTech Cloud",
                  value: "₹18,00,000",
                  contact: "Ananya Rao (Head of Product)",
                  stage: "Walkthrough Completed",
                  note: "Tech review cleared. Onboarding pending.",
                },
              ].map((deal) => (
                <div
                  key={deal.id}
                  className="p-5 rounded-2xl bg-black/40 border border-white/5 hover:border-lime-400/30 transition space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{deal.company}</span>
                    <span className="text-xs font-mono text-lime-400 font-bold">{deal.value}</span>
                  </div>
                  <p className="text-xs text-slate-400">Contact: {deal.contact}</p>

                  {/* Clean Simple Status Flag */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-slate-400 block">PIPELINE STAGE</span>
                    <select
                      defaultValue={deal.stage}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400"
                    >
                      <option value="Prospect">Prospect</option>
                      <option value="Walkthrough Completed">Walkthrough Completed</option>
                      <option value="Proposal Sent">Proposal Sent</option>
                      <option value="Won / Contract Active">Won / Contract Active</option>
                      <option value="Delivered & Retained">Delivered &amp; Retained</option>
                    </select>
                  </div>

                  <div className="p-2 rounded-xl bg-black/60 border border-white/5 text-[11px] font-mono text-slate-300">
                    {deal.note}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: GOOGLE MAPS SCRAPER (GOSOM) */}
      {activeView === "gmaps" && (
        <div className="space-y-4">
          <ClientHunterModule />
        </div>
      )}

      {/* VIEW 3: FIRST 100 CUSTOMERS ENGINE */}
      {activeView === "first100" && (
        <div className="space-y-4">
          <First100CustomersModule />
        </div>
      )}

      {/* VIEW 4: ASTRIXX OBJECTION & PITCH SOLVER */}
      {activeView === "astrixx_sales" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 pb-3 border-b border-white/5">
              <Bot className="w-5 h-5 text-lime-400" />
              <div>
                <h3 className="text-base font-bold text-white">astrixx Sales Negotiation Solver</h3>
                <p className="text-xs text-slate-400 font-mono">Local Qwen2.5-Coder • $0 API Cost</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1.5">CLIENT OBJECTION / FRICTION</label>
                <textarea
                  rows={4}
                  value={clientPain}
                  onChange={(e) => setClientPain(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400 resize-none"
                />
              </div>

              <button
                onClick={handleGeneratePitch}
                disabled={isGeneratingPitch}
                className="w-full py-3 rounded-xl bg-lime-400 text-black font-bold text-xs hover:bg-lime-300 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-lime-400/20"
              >
                <Sparkles className={`w-4 h-4 ${isGeneratingPitch ? "animate-spin" : ""}`} />
                {isGeneratingPitch ? "astrixx Calculating ROI & Pitch..." : "Generate Value-Based Rebuttal"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 rounded-[28px] bg-[#14171f] border border-white/10 flex flex-col justify-between space-y-4 shadow-xl">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-lime-400" />
                  Tactical Sales Rebuttal & Unit Economics
                </span>
                <button
                  onClick={handleCopyPitch}
                  className="flex items-center gap-1.5 text-xs font-mono text-lime-400 hover:text-lime-300 transition-colors"
                >
                  {copiedPitch ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copied Response
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Response
                    </>
                  )}
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-black/60 border border-white/5 font-mono text-xs text-slate-200 leading-relaxed min-h-[140px] whitespace-pre-wrap select-all">
                {salesResponse}
              </div>
            </div>

            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Optimized for High-Ticket Agency Closes</span>
              <span className="text-lime-400 font-semibold">Zero Fluff Verified</span>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: CLIENT ACQUISITION LEADS & CRM PIPELINE (ENTERED BY JITHIN) */}
      {activeView === "client_leads" && (
        <ClientAcquisitionManager canAddAndEdit={true} />
      )}

      {/* VIEW: TEAM DAILY REPORTS REVIEW PANEL */}
      {activeView === "team_reports" && (
        <DailyReportsReviewPanel reviewerName="Akshay Kamal" reviewerRole="bdm" />
      )}

      {/* VIEW 5: BDM DAILY DROP (EOD) & DIRECT MEMO TO FOUNDER */}
      {activeView === "daily_drop" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-lime-400" />
                <h3 className="text-base font-bold text-white">The Daily Drop: BDM EOD Report</h3>
              </div>
              <span className="text-xs font-mono text-slate-400">Routes to Executive Dashboard</span>
            </div>

            <form onSubmit={handleSubmitEod} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">CALLS COMPLETED</label>
                  <input
                    type="text"
                    value={callsDone}
                    onChange={(e) => setCallsDone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">DEALS ADVANCED</label>
                  <input
                    type="text"
                    value={dealsMoved}
                    onChange={(e) => setDealsMoved(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">PIPELINE VALUE</label>
                  <input
                    type="text"
                    value={pipelineAdded}
                    onChange={(e) => setPipelineAdded(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">KEY CONVERSATIONS & NEXT STEPS</label>
                <textarea
                  rows={4}
                  value={eodNotes}
                  onChange={(e) => setEodNotes(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-lime-400 text-black font-bold text-xs hover:bg-lime-300 transition-all flex items-center justify-center gap-2 shadow-lg shadow-lime-400/20"
              >
                <CheckCircle2 className="w-4 h-4" />
                {submittedDrop ? "BDM Report Transmitted to Founder!" : "Submit Daily Drop (EOD Report)"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 p-6 rounded-[28px] bg-[#14171f] border border-white/10 flex flex-col justify-between space-y-4 shadow-xl">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-lime-400" />
                  Direct Memo to Founder
                </span>
                <span className="text-[10px] font-mono text-lime-300 bg-lime-500/10 px-2 py-0.5 rounded-full border border-lime-500/20 font-bold">
                  Executive Review
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Need contract sign-off or custom pricing tier approval? Submit an official Direct Memo to Founder Dwaiiypayan (`001`).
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

              {/* Persona Signature Toggle */}
              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-slate-300">
                  <input
                    type="checkbox"
                    checked={sendAsFounderPersona}
                    onChange={(e) => setSendAsFounderPersona(e.target.checked)}
                    className="accent-[#a3e635] rounded"
                  />
                  <span>Sign & Issue as Dwaiiypayan Chakrabhorthy (Founder & MD)</span>
                </label>
              </div>
            </div>

            <button
              onClick={handleSendMemo}
              className="w-full py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/10 font-bold text-xs transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5 text-lime-400" />
              {memoSent
                ? (sendAsFounderPersona ? "Signed & Issued as Dwaiiypayan (Founder)!" : "Memo Transmitted as Akshay Kamal!")
                : (sendAsFounderPersona ? "Transmit with Dwaiiypayan Founder Signature" : "Transmit as Akshay Kamal")}
            </button>
          </div>
        </div>
      )}

      {/* VIEW 6: JITHIN RAJ V P (OUR REAL EMPLOYEE) SUPERVISION */}
      {activeView === "jithin_employee" && (
        <div className="space-y-6">
          <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/10 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#a3e635] animate-ping" />
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    Employee Operations: Jithin Raj V P
                  </h3>
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[#a3e635]/15 text-[#a3e635] border border-[#a3e635]/30 font-bold">
                    ID: 008 • Official Employee
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Our official marketing operative. Reports directly to Founders Akshay Kamal and Romy Roy.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/jithin"
                  className="px-3.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-mono font-medium flex items-center gap-1.5 transition border border-white/10"
                >
                  <span>Open Jithin's Dashboard</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#a3e635]" />
                </a>
              </div>
            </div>

            {/* Performance KPIs for Jithin */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 block">DAILY AD SPEND</span>
                <span className="text-xl font-bold text-white">₹18,000 / day</span>
                <span className="text-[10px] text-[#a3e635] block">Meta + Google Ads</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 block">BLENDED ROAS</span>
                <span className="text-xl font-bold text-[#a3e635]">4.6x Return</span>
                <span className="text-[10px] text-slate-400 block">Industry avg: 2.1x</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 block">QUALIFIED INBOUND LEADS</span>
                <span className="text-xl font-bold text-white">38 Leads</span>
                <span className="text-[10px] text-sky-400 block">Forwarded to Akshay</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 block">COST PER QUALIFIED LEAD</span>
                <span className="text-xl font-bold text-white">₹473</span>
                <span className="text-[10px] text-[#a3e635] block">-19% vs last week</span>
              </div>
            </div>

            {/* Active Campaigns by Jithin */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#a3e635]" />
                <span>Active Performance Campaigns Run by Jithin</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
                {[
                  { name: "Starlight Bio BioTech Target", budget: "₹8,000/day", roas: "5.2x", leads: "16", status: "Scaling" },
                  { name: "Apex FinTech Retargeting", budget: "₹6,000/day", roas: "4.1x", leads: "14", status: "Active" },
                  { name: "Modra Ink High-Intent Omni", budget: "₹4,000/day", roas: "4.8x", leads: "8", status: "Active" },
                ].map((camp, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{camp.name}</span>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#a3e635]/15 text-[#a3e635] font-bold">
                        {camp.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">Budget: <span className="text-white font-bold">{camp.budget}</span></div>
                    <div className="text-[11px] text-slate-400">Return: <span className="text-[#a3e635] font-bold">{camp.roas} ROAS</span></div>
                    <div className="text-[11px] text-slate-400">Leads generated: <span className="text-white font-bold">{camp.leads}</span></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Early Clock-Out Requests from Team */}
            <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-sky-400" />
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    Early Clock-Out Requests Pending Review
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  Manager Sign-Off Gate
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
                            onClick={() => respondToEarlyClockOut(req.id, 'approved', 'Akshay Kamal (BDM)')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition"
                          >
                            Approve Early Exit
                          </button>
                          <button
                            onClick={() => respondToEarlyClockOut(req.id, 'rejected', 'Akshay Kamal (BDM)')}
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
                                Decision by {leave.approvedBy || 'Business Development'}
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

            {/* Executive Actions for Founders */}
            <div className="pt-2 border-t border-white/5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-400">
                Executive Directives: Direct orders issued to Jithin can be signed by Dwaiiypayan Chakrabhorthy.
              </span>
              <button
                onClick={() => {
                  submitDirectMemo({
                    category: "budget_approval",
                    priority: "high",
                    subject: "Marketing Ad Spend Authorization (₹50,000 Scale-Up)",
                    details: "Authorized ₹50,000 campaign scale-up for Jithin Raj V P across high-converting BioTech & FinTech channels.\n\nSigned,\nDwaiiypayan Chakrabhorthy\nFounder & Managing Director",
                  });
                  alert("Ad budget scale-up authorized and signed by Founder Dwaiiypayan Chakrabhorthy!");
                }}
                className="px-4 py-2 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-black font-bold text-xs transition shadow-md shadow-[#a3e635]/20 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Authorize Jithin Ad Scale-Up (as Dwaiiypayan)</span>
              </button>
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
