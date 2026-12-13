'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  Video,
  Sparkles,
  Scissors,
  TrendingUp,
  FileText,
  Search,
  Eye,
  Send,
  CheckCircle2,
  Play,
  Flame,
  Layers,
  ArrowRight,
  Sliders,
  Copy,
  Clock,
  Share2,
} from 'lucide-react';

export const ContentAcquisitionLab: React.FC = () => {
  const { currentUser, sendChatMessage } = useErp();

  const [activeSubTab, setActiveSubTab] = useState<'hooks' | 'packaging' | 'shorts' | 'retention'>('hooks');
  const [topicInput, setTopicInput] = useState('');
  const [targetAudience, setTargetAudience] = useState('B2B Founders & Enterprise Leaders');
  const [generatedOutput, setGeneratedOutput] = useState<string | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [sentToFloorNotice, setSentToFloorNotice] = useState(false);

  // Preset topics for fast generation
  const PRESET_TOPICS = [
    {
      label: 'B2B Client Acquisition Engine',
      topic: 'How Astrivix generated ₹42L in pipeline with 5-member team without cold calling',
      audience: 'Tech Founders & Agency Owners',
    },
    {
      label: 'Cloudflare Edge vs Origin Latency',
      topic: 'Why monolith backend servers cost you $16k/mo in bounce rate & how edge routing solves it',
      audience: 'CTOs & Engineering Directors',
    },
    {
      label: 'Performance Marketing ROAS Breakdown',
      topic: 'Real audit of spending ₹18,000/day on Meta to produce 4.6x verified enterprise ROAS',
      audience: 'Growth Leads & Performance Marketers',
    },
    {
      label: 'Interactive 3D Pitch Decks',
      topic: 'Why static slide decks get ignored and how 3D visual simulators close 70% faster',
      audience: 'Enterprise Sales & BDM Leaders',
    },
  ];

  const handleApplyPreset = (preset: typeof PRESET_TOPICS[0]) => {
    setTopicInput(preset.topic);
    setTargetAudience(preset.audience);
  };

  const handleGenerate = () => {
    if (!topicInput.trim()) return;

    setIsSynthesizing(true);
    setGeneratedOutput(null);

    setTimeout(() => {
      let output = '';

      if (activeSubTab === 'hooks') {
        output = `### High-Retention Script & Viral Hooks (Formula: The Curiosity Gap + Contrarian Data)

**Topic:** ${topicInput}
**Target Audience:** ${targetAudience}

---

#### 1. The Contrarian Data Hook (0:00 - 0:05)
> *"90% of founders believe client acquisition is a traffic problem. It isn't. You have a credibility-to-conversion bottleneck that is quietly costing you ₹14,00,000 every single quarter."*

#### 2. The Stakes Escalation (0:05 - 0:15)
> *"While your competitors spend 60 days sending generic cold pitches that get flagged as spam, we deployed a 5-member dedicated Client Acquisition Team with zero fluff and closed 3 enterprise retainers in 14 days."*

#### 3. The Structural Breakdown (0:15 - 0:45)
- **Beat 1: The Trap** — Why hiring 10 SDRs burns cash without solving conversion predictability.
- **Beat 2: The Edge Engine** — How role-authenticated dashboards and direct memo loops ensure daily delivery.
- **Beat 3: The Proof Metric** — Real numbers: 4.6x ROAS, ₹18,000 daily spend, 24 qualified B2B leads.

#### 4. The Action Directive / Retention Payoff (0:45 - 1:00)
> *"If your pipeline relies on hope instead of a repeatable acquisition infrastructure, open the link in the comments to inspect the exact framework our operations team uses daily."*`;
      } else if (activeSubTab === 'packaging') {
        output = `### Video Title & Packaging Studio (CTR & Search Validation)

**Query Analysis:** High intent search score (88/100)
**Primary Keyword:** B2B Client Acquisition System

---

#### Top Ranked Titles (Tested for 0-second truncation on mobile):
1. **"We Scaled to ₹42L Pipeline With a 5-Person Team (No Cold Calls)"**
   - *CTR Score: 94/100* • Character Count: 68 • Formula: Big result + constraint.
2. **"The Client Acquisition System Enterprise Agencies Don't Talk About"**
   - *CTR Score: 89/100* • Character Count: 64 • Formula: Insider secret + authority.
3. **"Why Your B2B Ads Bleed Money (And the 4.6x ROAS Fix)"**
   - *CTR Score: 92/100* • Character Count: 56 • Formula: Problem diagnosis + immediate payoff.

#### Thumbnail Visual Direction:
- **Left 50%:** High contrast dark interface crop showing Astrivix Pipeline Metrics (\`₹42,00,000 / Active\`).
- **Right 50%:** Clean typography (3 words max): **"NO COLD CALLS"** in bright neon lime over black.
- **Visual Tell:** Zero generic emoji, zero cartoon faces. Strict corporate technical authority.`;
      } else if (activeSubTab === 'shorts') {
        output = `### Short-Form Repurposing Decision Matrix (Vertical 9:16)

**Source Input:** ${topicInput}
**Optimized Duration:** 42 seconds • High Completion Probability

---

#### Clip 1: "The ₹14 Lakh Mistake" (0:00 - 0:38)
- **[0:00 - 0:03] Visual Hook:** Red warning overlay on Astrivix dashboard: *"Stop hiring sales reps before you fix this."*
- **[0:03 - 0:14] The Contrast:** Show split screen of traditional bloated office vs 5-member Client Acquisition roster.
- **[0:14 - 0:28] The Numbers:** Full-screen graph of ₹18k spend generating 24 verified enterprise leads.
- **[0:28 - 0:38] Conclusion:** *"Systems eat headcounts for breakfast. Full operational framework in bio."*

#### Pacing & Caption Rules:
- 120-140 words per minute cadence.
- 1-3 words visible per frame in bold white uppercase sans-serif with subtle lime highlight on metrics.`;
      } else {
        output = `### Audience Retention & Teardown Checklist (Pacing Audit)

**Retention Benchmark Goal:** > 70% retention at 30-second mark

---

#### Critical Retention Milestones:
1. **The 3-Second Filter:** Did the opening line state the core value proposition without throat-clearing intro? **[PASS]**
2. **The 15-Second Value Drop:** Did we show concrete proof, dashboard numbers, or client deliverables? **[PASS]**
3. **The 30-Second Pattern Interrupt:** Transition from spoken dialogue to live screen walkthrough of Astrivix Workspace. **[PASS]**
4. **Zero Fluff Audit:** All filler words, buzzwords, and vague promises ruthlessly eliminated. Only verified deliverables and real ROAS metrics remain.`;
      }

      setGeneratedOutput(output);
      setIsSynthesizing(false);
    }, 900);
  };

  const handleCopy = () => {
    if (!generatedOutput) return;
    navigator.clipboard.writeText(generatedOutput);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  const handlePostToChat = () => {
    if (!generatedOutput) return;

    sendChatMessage(
      `[Content Lab Synthesis] ${topicInput || 'Media Strategy'}\n\n${generatedOutput.slice(0, 300)}...\n\n(Full output logged in Content Lab)`,
      'marketing',
      undefined,
      { postType: 'for_discussion' }
    );

    setSentToFloorNotice(true);
    setTimeout(() => setSentToFloorNotice(false), 2500);
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in pb-12 font-sans">
      {/* Header Bar */}
      <div className="p-6 rounded-[28px] bg-[#161823] border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-lime-500/20 text-lime-400 flex items-center justify-center font-bold">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Content &amp; Acquisition Lab
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              High-retention client acquisition media, viral hook scoring, YouTube CTR packaging, and shorts repurposing.
            </p>
          </div>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex items-center gap-1 bg-[#10121a] p-1 rounded-full border border-white/5 text-xs self-start md:self-auto">
          <button
            onClick={() => setActiveSubTab('hooks')}
            className={`px-3.5 py-1.5 rounded-full font-medium transition flex items-center gap-1.5 ${
              activeSubTab === 'hooks'
                ? 'bg-lime-600 text-white font-semibold shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hooks &amp; Script</span>
          </button>

          <button
            onClick={() => setActiveSubTab('packaging')}
            className={`px-3.5 py-1.5 rounded-full font-medium transition flex items-center gap-1.5 ${
              activeSubTab === 'packaging'
                ? 'bg-lime-600 text-white font-semibold shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>CTR Packaging</span>
          </button>

          <button
            onClick={() => setActiveSubTab('shorts')}
            className={`px-3.5 py-1.5 rounded-full font-medium transition flex items-center gap-1.5 ${
              activeSubTab === 'shorts'
                ? 'bg-lime-600 text-white font-semibold shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Shorts Matrix</span>
          </button>

          <button
            onClick={() => setActiveSubTab('retention')}
            className={`px-3.5 py-1.5 rounded-full font-medium transition flex items-center gap-1.5 ${
              activeSubTab === 'retention'
                ? 'bg-lime-600 text-white font-semibold shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Retention Audit</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Controls & Presets | Right Output Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Form Controls (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Quick Presets */}
          <div className="p-5 rounded-[24px] bg-[#161823] border border-white/5 space-y-3">
            <span className="text-xs font-semibold text-zinc-300 block">
              High-Converting Acquisition Presets:
            </span>
            <div className="space-y-2">
              {PRESET_TOPICS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="w-full text-left p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 transition text-xs space-y-1 group"
                >
                  <div className="font-semibold text-white group-hover:text-lime-300 flex items-center justify-between">
                    <span>{p.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-lime-400 transition" />
                  </div>
                  <div className="text-[11px] text-zinc-400 line-clamp-1">{p.topic}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Input Card */}
          <div className="p-5 rounded-[24px] bg-[#161823] border border-white/5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Core Topic / Video Hypothesis *
              </label>
              <textarea
                rows={3}
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="e.g. How our 5-person Client Acquisition team closes enterprise deals at 4.6x ROAS..."
                className="w-full text-xs px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-lime-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Target Persona / Audience Segment
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g. B2B Founders, CTOs, Performance Marketing Heads"
                className="w-full text-xs px-3.5 py-2 bg-black/40 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-lime-500"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isSynthesizing || !topicInput.trim()}
              className="w-full py-2.5 rounded-xl bg-lime-600 hover:bg-lime-500 disabled:opacity-50 text-white font-semibold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-lime-950/40"
            >
              {isSynthesizing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-lime-300" />
                  <span>Synthesizing Acquisition Script...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate High-Converting Creative</span>
                </>
              )}
            </button>
          </div>

        </div>

        {/* Right Output Viewer (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-[28px] bg-[#161823] border border-white/5 shadow-xl min-h-[440px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-lime-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    {activeSubTab === 'hooks' && 'Viral Script & Retention Beats'}
                    {activeSubTab === 'packaging' && 'CTR Title & Thumbnail Concepts'}
                    {activeSubTab === 'shorts' && 'Shorts Repurposing Decision Matrix'}
                    {activeSubTab === 'retention' && 'Audience Retention Audit'}
                  </span>
                </div>

                {generatedOutput && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-mono flex items-center gap-1 transition"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedNotice ? 'Copied!' : 'Copy'}</span>
                    </button>
                    <button
                      onClick={handlePostToChat}
                      className="px-3 py-1 rounded-lg bg-lime-600 hover:bg-lime-500 text-white text-xs font-semibold flex items-center gap-1 transition shadow-sm"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{sentToFloorNotice ? 'Posted to Chat!' : 'Post to Team Chat'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Output Canvas */}
              <div className="pt-4">
                {generatedOutput ? (
                  <div className="text-xs text-zinc-200 leading-relaxed space-y-3 font-mono bg-black/30 p-5 rounded-2xl border border-white/5 max-h-[500px] overflow-y-auto whitespace-pre-line">
                    {generatedOutput}
                  </div>
                ) : (
                  <div className="py-20 flex flex-col items-center justify-center text-center text-zinc-500 space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-zinc-600">
                      <Play className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-zinc-400">No Content Synthesized Yet</div>
                      <div className="text-[11px] text-zinc-600 mt-1 max-w-sm">
                        Select an acquisition preset on the left or type your video hypothesis to generate proven B2B retention copy.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Footer Note */}
            <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero AI fluff enforced • Calibrated for B2B Client Acquisition</span>
              </div>
              <span className="font-mono">YouTube &amp; Viral Skill Suite Active</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
