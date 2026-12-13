"use client";

import React, { useState } from "react";
import {
  Users,
  DollarSign,
  Package,
  Wrench,
  Megaphone,
  CheckCircle,
  TrendingUp,
  Search,
  Heart,
  Scale,
  Sparkles,
  ArrowRight,
  Copy,
  Check,
  Calculator,
} from "lucide-react";
import { BorderBeam } from "./ui/BorderBeam";

interface SkillItem {
  id: string;
  name: string;
  icon: any;
  tagline: string;
  description: string;
  actionTitle: string;
  template: string;
}

export function MinimalistPlaybookModule() {
  const [activeSkillId, setActiveSkillId] = useState("first-customers");
  const [copied, setCopied] = useState(false);

  const skills: SkillItem[] = [
    {
      id: "first-customers",
      name: "First Customers",
      icon: Users,
      tagline: "Selling to first 100 paying customers without ads",
      description:
        "Concentric circles sales strategy: friends/family → community → cold outreach. Never spend a dollar on ads before reaching 100 paying users manually.",
      actionTitle: "Concentric Circle Pitch Generator",
      template: `Hi {{Name}},

I'm building Astrivix Corp to solve agency ops chaos (handling tasks, attendance, and client invoices in one place with private local AI).

Since you run an active team, I'd love to set your workspace up personally and get your honest feedback. If it saves your team 5 hours this week, would you be open to keeping it at our early adopter rate of $49/mo?

Best,
Dwaiiypayan / Akshay`,
    },
    {
      id: "pricing",
      name: "Pricing",
      icon: DollarSign,
      tagline: "Value-based pricing models & unit economics",
      description:
        "Price on value created, not server cost. If you save an agency $3,000/mo in contractor time, charging $199-$499/mo is an effortless 10x ROI for the buyer.",
      actionTitle: "Pricing Strategy Equation",
      template: `Value Calculation:
- Time Saved Per Team Member: 4 hrs/wk
- Hourly Value: $35/hr
- Monthly Client Value Created: $560 / employee
- Astrivix Recommended Retainer: $149/mo per seat (26% of value created, client retains 74% ROI)`,
    },
    {
      id: "mvp",
      name: "MVP",
      icon: Package,
      tagline: "Manual-first, processized minimal viable product",
      description:
        "Reduce scope ruthlessly. Do not build automated billing before you have 10 people manually Venmo/Stripe transfer you money for your service.",
      actionTitle: "Scope Reduction Checklist",
      template: `[x] Can this feature be done in a Google Sheet today? (If yes, do not code it yet)
[x] Does this directly help 1 client close faster?
[x] Strip speculative multi-tenant permissions until 5 teams complain about it`,
    },
    {
      id: "processize",
      name: "Processize",
      icon: Wrench,
      tagline: "Hand-delivering value before writing a single line of code",
      description:
        "Document every manual step into a Standard Operating Procedure (SOP). Only automate the bottleneck once you are exhausted doing it by hand.",
      actionTitle: "3-Step Processization Ledger",
      template: `Step 1: Manual Execution (Founder runs client onboarding on Loom/Meet personally)
Step 2: Checklisted Execution (Delegate to Akshay/Romy with an explicit 7-point SOP)
Step 3: Code Automation (Write code in Next.js/Postgres only after 50 manual repetitions)`,
    },
    {
      id: "marketing-plan",
      name: "Marketing Plan",
      icon: Megaphone,
      tagline: "Content & community-led distribution",
      description:
        "Build in public. Teach everything you know. Share your exact database schemas, pricing teardowns, and architecture lessons on X and LinkedIn.",
      actionTitle: "One-Page Marketing Roadmap",
      template: `1. Weekly Build Breakdown: Post 1 breakdown of our edge Next.js + local Ollama stack
2. Agency Pain Point Teardown: Share why traditional Jira/ClickUp bloats small creative teams
3. Distribution Channel: Founder Twitter + LinkedIn newsletter targeting agency owners`,
    },
    {
      id: "validate-idea",
      name: "Validate Idea",
      icon: CheckCircle,
      tagline: "Idea stress-testing against market friction",
      description:
        "A validated idea is one where someone pulls their credit card out before the code is finished. Compliments are worthless; deposits are validation.",
      actionTitle: "Market Friction Scorecard",
      template: `Validation Test:
1. Friction Point: High (Agencies lose 8 hours/wk on scattered tools)
2. Willingness to Pay: Confirmed ($149/mo pilot retainer)
3. Competition Moat: Edge-native Cloudflare speeds + private local Ollama LLM ($0 API bill)`,
    },
    {
      id: "grow-sustainably",
      name: "Grow Sustainably",
      icon: TrendingUp,
      tagline: "Profitable growth without speculative venture burn",
      description:
        "Optimize for net profit and cash flow. Reinvest customer dollars into product speed rather than burning investor money on vanity ads.",
      actionTitle: "Zero-Burn Profit Playbook",
      template: `Cash-Flow Health Metrics:
- Cloud Infra: $10/mo (Cloudflare Pages + Supabase free tier)
- AI Model: $0/mo (Local Ollama Qwen 2.5 on team hardware)
- Gross Margin: 98.4%
- Breakeven Target: 1 paying customer`,
    },
    {
      id: "find-community",
      name: "Find Community",
      icon: Search,
      tagline: "Niche audience identification",
      description:
        "Be an active member of the community you serve before selling to them. Answer questions, solve bugs, and listen to what they curse about daily.",
      actionTitle: "Target Community Radar",
      template: `Primary Hangouts:
- Subreddit: r/entrepreneur, r/agencyscaling
- Discord: Indie Worldwide, MicroSaaS Builders
- Rule: 5 helpful comments for every 1 mention of Astrivix`,
    },
    {
      id: "company-values",
      name: "Company Values",
      icon: Heart,
      tagline: "Lean operating principles",
      description:
        "No unnecessary meetings. Extreme clarity in writing. Measure outputs, not hours spent warming a chair. Treat employees like partners.",
      actionTitle: "Astrivix Operating Manifesto",
      template: `1. Async First: Casual chat pings to the Founder are blocked; structured Direct Memos only.
2. Fast Beats Fancy: Ship working software today; polish micro-animations tomorrow.
3. Radical Transparency: Real-time invoice dashboards for the whole core team.`,
    },
    {
      id: "minimalist-review",
      name: "Minimalist Review",
      icon: Scale,
      tagline: "Gut-checking features against over-engineering",
      description:
        "Before merging any PR or adding a new database table, ask: 'Can we delete half of this and still deliver 95% of the value?'",
      actionTitle: "Over-Engineering Razor",
      template: `Razor Questions:
- Does this code solve a real problem that happened this week?
- Will this break under 100 concurrent users?
- Can we delete 3 files by merging this into an existing module?`,
    },
  ];

  const activeSkill = skills.find((s) => s.id === activeSkillId) || skills[0];

  const copyTemplate = () => {
    navigator.clipboard.writeText(activeSkill.template);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative rounded-3xl bg-[#14171f] border border-white/10 p-6 overflow-hidden shadow-2xl space-y-6">
      <BorderBeam size={280} duration={16} colorFrom="#a3e635" colorTo="#38bdf8" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Minimalist Entrepreneurship Suite
            </h2>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-lime-400/15 text-lime-400 border border-lime-400/30 font-bold">
              github.com/slavingia/skills (10,000★)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Sahil Lavingia (Gumroad) 10-skill lean operating system built into Astrivix
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-black/40 border border-white/5 text-xs font-mono text-slate-300">
          Core Focus: <span className="text-lime-400 font-bold">Profit First • Zero Ad Spend</span>
        </div>
      </div>

      {/* 10 Skills Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {skills.map((skill) => {
          const Icon = skill.icon;
          const isActive = skill.id === activeSkillId;
          return (
            <button
              key={skill.id}
              onClick={() => setActiveSkillId(skill.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? "bg-lime-400 text-black shadow-lg shadow-lime-400/20 font-bold"
                  : "bg-black/40 text-slate-400 hover:text-white border border-white/5 hover:border-white/15"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{skill.name}</span>
            </button>
          );
        })}
      </div>

      {/* Active Skill Workspace Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Skill Thesis & Principles */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-lime-400/10 border border-lime-400/30 flex items-center justify-center text-lime-400">
                <activeSkill.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{activeSkill.name}</h3>
                <p className="text-xs text-lime-400 font-mono">{activeSkill.tagline}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-white/5">
              {activeSkill.description}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2 text-xs">
            <span className="font-mono text-[10px] text-slate-500 uppercase tracking-wider block">
              Astrivix Execution Rule
            </span>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Every initiative launched by Akshay Kamal (`003`), Romy Roy (`007`), or Jithin Raj (`008`) is vetted against this skill before entering the active sprint pipeline.
            </p>
          </div>
        </div>

        {/* Right: Interactive Action Template & Pitch Generator */}
        <div className="lg:col-span-7 flex flex-col justify-between p-5 rounded-2xl bg-black/40 border border-white/5 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-lime-400" />
                {activeSkill.actionTitle}
              </span>
              <button
                onClick={copyTemplate}
                className="flex items-center gap-1.5 text-xs font-mono text-lime-400 hover:text-lime-300 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied Template
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Execution Plan
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-black/80 border border-white/10 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed select-all">
              {activeSkill.template}
            </pre>
          </div>

          <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>Repo: scratch/repos/slavingia-skills</span>
            <span className="text-lime-400 font-semibold">100% Operational</span>
          </div>
        </div>
      </div>
    </div>
  );
}
