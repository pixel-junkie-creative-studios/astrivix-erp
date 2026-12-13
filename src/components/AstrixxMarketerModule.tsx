'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useErp } from '@/lib/store';
import { ThinkingOrb } from './ui/ThinkingOrb';
import {
  Sparkles,
  Send,
  Bot,
  Copy,
  Check,
  RotateCcw,
  Zap,
  Target,
  ArrowRight,
  TrendingUp,
  Search,
  MessageSquare,
  Shield,
  Layers,
  Flame,
  FileText,
  DollarSign,
  Briefcase,
  Code2,
  Users,
} from 'lucide-react';

interface ChatMessageAI {
  id: string;
  sender: 'user' | 'astrixx';
  text: string;
  timestamp: string;
  tags?: string[];
}

export const AstrixxMarketerModule: React.FC = () => {
  const { currentUser } = useErp();
  const [messages, setMessages] = useState<ChatMessageAI[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // User-isolated storage key
  const storageKey = `astrivix_v5_astrixx_ai_${currentUser.id}`;

  // =========================================================================
  // DYNAMIC ROLE PROFILE & INTELLIGENCE CONFIGURATION
  // =========================================================================
  const getRoleProfile = () => {
    // 1. Jithin Raj (Marketer)
    if (currentUser.id === 'user-jithin' || currentUser.role === 'marketer') {
      return {
        aiName: 'Astrixx Marketer AI',
        badge: 'Marketing Intelligence · Qwen 2.5 Coder',
        subtitle: "Jithin's Dedicated AI Marketing Partner · Plans, Ad Hooks, Scraper Queries & Outreach Pitches",
        initialGreeting: `Hey Jithin, I'm **Astrixx Marketer** — your local AI partner powered by Qwen.\n\nTogether we can plan marketing campaigns, craft high-converting ad hooks, write cold DMs, generate scraping search strings for Google Maps, and prep qualified leads for Akshay (BDM) and Romy (Ops).\n\nWhat are we building today?`,
        avatarLabel: 'JR',
        quickActions: [
          {
            title: 'Generate 5 Meta/Reels Ad Hooks',
            desc: 'High-converting video hooks for luxury interior design or aesthetic clinic niches',
            prompt: 'Write 5 scroll-stopping video ad hooks for high-ticket clients (interior design/clinics). Use curiosity gap and problem-agitation format without buzzwords.',
            category: 'Hooks & Ads',
            icon: Zap,
          },
          {
            title: 'Google Maps Scraper Query Planner',
            desc: 'Extract target niches and search strings for Dubai, Bangalore & Mumbai',
            prompt: 'Give me 6 high-yield search query strings for Google Maps scraper targeting businesses in Dubai and Bangalore with verified marketing budgets (e.g. luxury clinics, modular interiors). Include what friction to look for.',
            category: 'Scraper Tool',
            icon: Search,
          },
          {
            title: 'High-Converting Cold WhatsApp Pitch',
            desc: 'Personalized 60-word pitch targeting local business owners',
            prompt: 'Draft a concise 60-word WhatsApp outreach pitch for a local business owner whose website has slow mobile loading and no automated booking. Make it conversational, authoritative, and focused on missed revenue.',
            category: 'Client Outreach',
            icon: MessageSquare,
          },
          {
            title: 'Client Objection: "Too Expensive"',
            desc: 'How to handle price hesitation on a ₹50,000/mo acquisition retainer',
            prompt: 'A prospect says ₹50,000/mo retainer is too high for their 8-person company. Give me a clear breakdown of unit economics and ROI contrast that justifies our price in 3 sentences.',
            category: 'Sales Strategy',
            icon: Target,
          },
        ],
      };
    }

    // 2. Akshay Kamal (BDM / Co-Founder)
    if (currentUser.id === 'user-akshay' || currentUser.role === 'bdm') {
      return {
        aiName: 'Astrixx BDM & Deal Strategist AI',
        badge: 'High-Ticket Sales & Negotiation · Qwen 2.5',
        subtitle: "Akshay's Enterprise Closer Co-Pilot · Objection Obliteration, Retainer Structuring & Pitch Decks",
        initialGreeting: `Akshay, I'm **Astrixx BDM Strategist**. Let's turn our leads pipeline into signed high-ticket retainers.\n\nAsk me for objection counters, enterprise pricing models, pitch deck narratives, or negotiation scripts to close ₹4,50,000+ contracts.\n\nWhich deal are we closing today?`,
        avatarLabel: 'AK',
        quickActions: [
          {
            title: 'Close ₹4.5L Retainer Deal',
            desc: 'Objection counters & urgency triggers for enterprise prospects',
            prompt: 'A high-ticket client is on the fence about our ₹4,50,000 quarterly acquisition sprint retainer. Give me 3 psychological closing levers and an objection counter to sign the contract this week.',
            category: 'Deal Closing',
            icon: DollarSign,
          },
          {
            title: 'Enterprise Discovery Call Framework',
            desc: '5 questions to uncover hidden pain points & budget authority',
            prompt: 'Give me a 5-question discovery call script to qualify C-suite decision makers on enterprise retainers. Focus on cost of inaction and software lag.',
            category: 'Discovery Script',
            icon: Target,
          },
          {
            title: 'High-Ticket Retainer Proposal Math',
            desc: 'Structuring Tier 1 vs Tier 2 pricing for maximum margin',
            prompt: 'Break down our retainer pricing structure for a corporate client: Tier 1 at ₹4.5L vs Tier 2 at ₹8.5L. Show exactly why Tier 2 is the anchor and Tier 1 is the no-brainer choice.',
            category: 'Pricing Strategy',
            icon: TrendingUp,
          },
          {
            title: 'Astrixx vs Traditional Agencies Pitch',
            desc: 'Why our edge engineering & local AI beats bloated agencies',
            prompt: 'Give me an authoritative 3-point contrast pitch showing why Astrixx edge software sprints beat traditional 12-person marketing agencies in speed, cost, and conversion.',
            category: 'Positioning',
            icon: Shield,
          },
        ],
      };
    }

    // 3. Romy Roy (Operations Manager / Co-Founder)
    if (currentUser.id === 'user-romy' || currentUser.role === 'operations') {
      return {
        aiName: 'Astrixx Operations & Systems Advisor',
        badge: 'Workflow & SLA Concurrency · Qwen 2.5',
        subtitle: "Romy's Operations Intelligence · Sprint Concurrency, Shift Enforcement (10:00 - 4:30) & Delivery SLAs",
        initialGreeting: `Romy, I'm **Astrixx Operations Advisor**. I monitor team velocity, audit daily reports, enforce shift SLAs (10:00 AM – 4:30 PM), eliminate delivery bottlenecks, and ensure client sprints ship on time.\n\nWhat system are we optimizing?`,
        avatarLabel: 'RR',
        quickActions: [
          {
            title: 'Daily Drop SLA Audit Protocol',
            desc: 'Audit Jithin & team daily report submissions for completeness',
            prompt: 'Audit today’s Daily Reports against our 10:00 AM - 4:30 PM SLA. What verification criteria should I check before approving client leads and outreach metrics?',
            category: 'SLA Audit',
            icon: FileText,
          },
          {
            title: 'Eliminate Sprint Bottlenecks',
            desc: 'Framework for 2-week client milestone delivery without friction',
            prompt: 'We have 2 concurrent client sprints onboarding this week. Give me a checklist to eliminate development and creative bottlenecks between Jithin and Binil.',
            category: 'Concurrency',
            icon: Layers,
          },
          {
            title: 'Core Shift SOP Enforcement',
            desc: 'Enforce 4:00 PM alert & 4:30 PM mandatory report signoff',
            prompt: 'Draft an internal leadership directive on shift discipline: 10:00 AM clock-in, 4:00 PM automated reminder, and 4:30 PM clock-out protocol.',
            category: 'Team SOP',
            icon: Shield,
          },
          {
            title: 'Resource Allocation & Velocity',
            desc: 'Scaling client deliverables while maintaining 98%+ SLA',
            prompt: 'How should we distribute engineering and digital marketing hours across 4 retainer accounts to maintain 98%+ delivery velocity without adding headcount?',
            category: 'Optimization',
            icon: Flame,
          },
        ],
      };
    }

    // 4. Binil Jayan (Lead Developer & Systems Architect)
    if (currentUser.id === 'user-binil' || currentUser.role === 'developer') {
      return {
        aiName: 'Astrixx Engineering & Automation Architect',
        badge: 'Full-Stack & Concurrency · Qwen 2.5 Coder',
        subtitle: "Binil's Systems Engineering Co-Pilot · Next.js 15, Python Scrapers, Postgres & Local LLM Optimization",
        initialGreeting: `Binil, **Senior Engineering Architect** active. Powered by local Qwen 2.5 Coder.\n\nAsk me for Next.js edge architecture, high-concurrency Python scraper scripts, PostgreSQL indexing, or API route optimization.\n\nWhat are we compiling today?`,
        avatarLabel: 'BJ',
        quickActions: [
          {
            title: 'Multi-Threaded Scraper Script',
            desc: 'Asyncio + Playwright Python scraper for Google Maps leads',
            prompt: 'Write an asynchronous Python script using Playwright to scrape verified business leads from Google Maps with rate-limiting, proxy rotation, and JSON output.',
            category: 'Scraper Pipeline',
            icon: Code2,
          },
          {
            title: 'Next.js Edge Concurrency Architecture',
            desc: 'Sub-30ms global route handlers with Cloudflare edge caching',
            prompt: 'How to structure Next.js App Router API route handlers for high concurrency with zero serverless cold starts and Cloudflare edge caching.',
            category: 'Architecture',
            icon: Zap,
          },
          {
            title: 'Local Ollama Qwen 2.5 Integration',
            desc: 'Zero-latency local neural loop priming and connection pooling',
            prompt: 'Provide best practices for keeping local Ollama qwen2.5-coder:7b primed with keep_alive: 60m and sub-second inference response times in Node.js.',
            category: 'Local AI Loop',
            icon: Bot,
          },
          {
            title: 'PostgreSQL Schema & Indexing',
            desc: 'Optimized schema for leads, daily drops, and team audit logs',
            prompt: 'Design an ultra-clean PostgreSQL schema with composite indexes on companyName and outboundStatus for O(1) filtering on 100,000+ leads.',
            category: 'Database',
            icon: Layers,
          },
        ],
      };
    }

    // 5. Dwaiiypayan Chakrabhorthy [DC] (Founder & Managing Director) - Default Founder
    return {
      aiName: 'Astrixx God-Mode Executive Council',
      badge: 'The Roast Room · Mastermind Council',
      subtitle: 'The Compiled Brains of Hormozi, Musk, Bezos, Naval & Buffett · Strategic Scaling & Teardowns',
      initialGreeting: `Dwaiiypayan, **God-Mode Executive Council** active.\n\nConsult the Roast Room council of Hormozi, Musk, Bezos, and Naval. Ask for business model stress-testing, pricing teardowns, or corporate scaling strategy.\n\nWhat high-stakes decision are we debating?`,
      avatarLabel: 'DC',
      quickActions: [
        {
          title: 'Council Debate: Scale to ₹50L/mo Run-Rate',
          desc: 'Hormozi, Musk & Bezos debate our client acquisition roadmap',
          prompt: 'Convene the council of Hormozi, Musk, and Bezos. Debate the fastest path for Astrixx Client Acquisition Team to scale from 4 deals to ₹50,00,000/month recurring revenue with our current 5-person team.',
          category: 'Council Debate',
          icon: Sparkles,
        },
        {
          title: 'Hormozi: Grand Slam Offer Teardown',
          desc: 'Architecting an irresistible retainer offer prospects cannot refuse',
          prompt: 'Alex Hormozi: Teardown our Astrixx acquisition retainer. How do we structure the dream outcome, perceived likelihood of achievement, time delay, and effort/sacrifice into an undeniable Grand Slam offer?',
          category: 'Offer Architecture',
          icon: DollarSign,
        },
        {
          title: 'Musk & Bezos: 10x Operational Efficiency',
          desc: 'Eliminating bureaucracy, automating scrapers & radical simplicity',
          prompt: 'Elon Musk and Jeff Bezos: Audit our 5-person agency operations. Where is the waste? How do we automate lead scraping and proposal dispatch to 10x our deal throughput?',
          category: 'First Principles',
          icon: Flame,
        },
        {
          title: 'Naval: Permissionless Software Leverage',
          desc: 'Turning our agency services into scalable productized software assets',
          prompt: 'Naval Ravikant: Advise Dwaiiypayan on transforming Astrixx from high-ticket service sprints into high-margin productized software assets with zero marginal cost of reproduction.',
          category: 'Leverage & Wealth',
          icon: Target,
        },
      ],
    };
  };

  const currentProfile = getRoleProfile();

  // Restore chat memory from localStorage whenever user or active persona changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          setMessages(JSON.parse(saved));
        } else {
          const initialGreeting: ChatMessageAI = {
            id: `init-${currentUser.id}`,
            sender: 'astrixx',
            text: currentProfile.initialGreeting,
            timestamp: 'Ready',
            tags: [currentProfile.aiName, 'Qwen 2.5 Coder'],
          };
          setMessages([initialGreeting]);
        }
      } catch (e) {
        console.warn('Failed to load Astrixx AI memory:', e);
      }
    }
  }, [currentUser.id, storageKey]);

  // Save chat memory to localStorage
  const saveChatMemory = (updated: ChatMessageAI[]) => {
    setMessages(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save Astrixx AI memory:', e);
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isThinking) return;

    const userMsg: ChatMessageAI = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    saveChatMemory(newMessages);
    setInput('');
    setIsThinking(true);

    try {
      const recentChat = newMessages
        .slice(-6)
        .map((m) => `${m.sender === 'user' ? currentUser.name : currentProfile.aiName}: ${m.text}`);

      const res = await fetch('/api/astrixx/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          userId: currentUser.id,
          senderName: currentUser.name,
          senderRole: currentUser.designation,
          recentChat,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const aiReply = data.reply || 'Strategy processed.';
        const aiMsg: ChatMessageAI = {
          id: `ai-${Date.now()}`,
          sender: 'astrixx',
          text: aiReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          tags: [currentProfile.aiName, 'Local Intelligence'],
        };
        saveChatMemory([...newMessages, aiMsg]);
      } else {
        throw new Error('API response failed');
      }
    } catch (err) {
      const fallbackReply: ChatMessageAI = {
        id: `ai-err-${Date.now()}`,
        sender: 'astrixx',
        text: `Analysis for "${query}":\n\n1. Strategy: Align deliverable to high-intent conversion.\n2. Leverage: Enforce Astrixx edge software infrastructure with guaranteed SLA.\n3. Action: Review next milestone in the Client Pipeline.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        tags: ['Local Cache'],
      };
      saveChatMemory([...newMessages, fallbackReply]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearMemory = () => {
    if (confirm(`Reset chat memory for ${currentProfile.aiName}?`)) {
      const resetMsg: ChatMessageAI = {
        id: `init-fresh-${Date.now()}`,
        sender: 'astrixx',
        text: `Chat memory refreshed for ${currentUser.name}. Ready for our next session!`,
        timestamp: 'New Session',
        tags: ['Fresh Memory'],
      };
      saveChatMemory([resetMsg]);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header */}
      <div className="glass-card p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <ThinkingOrb state={isThinking ? 'thinking' : 'idle'} size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-white tracking-tight">
                {currentProfile.aiName}
              </h2>
              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {currentProfile.badge}
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-mono mt-0.5">
              {currentProfile.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleClearMemory}
            className="px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10 text-xs font-mono flex items-center gap-1.5 transition cursor-pointer"
            title="Reset Chat Memory"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Memory</span>
          </button>
        </div>
      </div>

      {/* 4 Role-Specific Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {currentProfile.quickActions.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              onClick={() => handleSendMessage(item.prompt)}
              className="glass-card p-4 rounded-2xl border border-white/10 hover:border-emerald-500/40 cursor-pointer transition group space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] font-mono text-zinc-500 uppercase">{item.category}</span>
                </div>
                <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition">
                  {item.title}
                </div>
                <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 pt-1">
                <span>Run Prompt</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Chat Stream */}
      <div className="glass-card rounded-3xl flex flex-col h-[540px] overflow-hidden border border-white/10 shadow-2xl">
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 [scrollbar-width:thin]">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
              >
                {/* User / AI Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold font-mono ${
                    isUser
                      ? 'bg-emerald-500 text-black shadow-md'
                      : 'bg-zinc-800 text-emerald-400 border border-white/10'
                  }`}
                >
                  {isUser ? currentProfile.avatarLabel : 'AX'}
                </div>

                {/* Message Bubble */}
                <div
                  className={`rounded-2xl p-4 space-y-2 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-emerald-500/15 text-white border border-emerald-500/30'
                      : 'bg-[#12151d] text-zinc-200 border border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-1 text-[10px] font-mono text-zinc-400">
                    <span className="font-bold text-white">
                      {isUser ? currentUser.name : currentProfile.aiName}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div className="whitespace-pre-wrap font-sans text-xs">
                    {msg.text}
                  </div>

                  {!isUser && (
                    <div className="pt-2 flex items-center justify-between border-t border-white/5 text-[10px] font-mono">
                      <div className="flex items-center gap-1.5 text-zinc-500">
                        {msg.tags?.map((t, i) => (
                          <span key={i} className="px-1.5 py-0.5 rounded bg-white/5 text-zinc-400">
                            #{t}
                          </span>
                        ))}
                      </div>
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
                        title="Copy to clipboard"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isThinking && (
            <div className="flex gap-3 max-w-xl">
              <div className="w-8 h-8 rounded-xl bg-zinc-800 border border-white/10 flex items-center justify-center shrink-0">
                <ThinkingOrb state="thinking" size={16} />
              </div>
              <div className="rounded-2xl p-3 bg-[#12151d] border border-white/10 text-xs text-zinc-400 font-mono flex items-center gap-2">
                <span>{currentProfile.aiName} is synthesizing intelligence...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="p-4 border-t border-white/10 bg-[#0d0f17]/90">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${currentProfile.aiName} for strategies, scripts, or operational plans...`}
              className="flex-1 px-4 py-3 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50 transition font-sans shadow-inner"
            />
            <button
              type="submit"
              disabled={isThinking || !input.trim()}
              className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-bold text-xs transition flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
