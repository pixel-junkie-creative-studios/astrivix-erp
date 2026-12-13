'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { TeamInviteVerificationModal } from '@/components/TeamInviteVerificationModal';
import {
  Shield,
  ArrowUpRight,
  CheckCircle2,
  Users,
  Send,
  Plus,
  Clock,
  Check,
  Search,
  Phone,
  Mail,
  Calendar,
  FileText,
  Download,
  Flame,
  MessageSquare,
  Paperclip,
  Image as ImageIcon,
  MoreVertical,
  ExternalLink,
  Sparkles,
  TrendingUp,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  X,
} from 'lucide-react';

interface ClientDeal {
  id: string;
  companyName: string;
  category: string;
  city: string;
  website: string;
  phone: string;
  email: string;
  decisionMaker: string;
  decisionMakerTitle: string;
  avatar: string;
  estimatedBudget: string;
  tier: string;
  stage: 'Discovery' | 'Friction Audit' | 'Proposal Sent' | 'In Negotiation' | 'Closed Won';
  interestLevel: 'Hot' | 'High' | 'Medium';
  priority: 'High' | 'Mid' | 'Low';
  statusBadge: string;
  assignedTo: string;
  assignedManager: string;
  detectedFriction: string;
  speedAuditSec: number;
  bounceRiskPercent: number;
  documents: { title: string; type: string; size: string }[];
  timeline: { time: string; title: string; note: string; author: string; tag: string }[];
  messages: { id: string; sender: 'client' | 'agent'; text: string; time: string }[];
}

export const FounderGodModeConsole: React.FC = () => {
  const {
    memos,
    respondToMemo,
    sendChatMessage,
    currentUser,
  } = useErp();

  const [activeFilter, setActiveFilter] = useState<'all' | 'hot' | 'negotiation' | 'won'>('all');
  const [activeTab, setActiveTab] = useState<'summary' | 'analytics' | 'files' | 'history'>('summary');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [teamCommandMode, setTeamCommandMode] = useState(false);
  const [activeMemoId, setActiveMemoId] = useState<string | null>(null);
  const [founderNote, setFounderNote] = useState('');
  const [inlineMessageInput, setInlineMessageInput] = useState('');

  // Client Acquisition Team Members
  const teamMembers = [
    {
      id: 'user-founder',
      employeeId: '001',
      name: 'Dwaiiypayan Chakrabhorthy',
      roleTitle: 'Founder & Managing Director',
      badge: 'Founder & MD',
      status: 'Active · Executive Office',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
      initials: 'DC',
    },
    {
      id: 'user-akshay',
      employeeId: '003',
      name: 'Akshay Kamal',
      roleTitle: 'Co-Founder & Head of Business Development',
      badge: 'Co-Founder & BD Head',
      status: 'Active Outbound · 3 Demos Today',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
      initials: 'AK',
    },
    {
      id: 'user-romy',
      employeeId: '007',
      name: 'Romy Roy',
      roleTitle: 'Co-Founder & Head of Operations',
      badge: 'Co-Founder & Operations Head',
      status: '98% Delivery Velocity',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
      initials: 'RR',
    },
    {
      id: 'user-jithin',
      employeeId: '008',
      name: 'Jithin Raj V P',
      roleTitle: 'Digital Marketing Executive',
      badge: 'Performance Marketing',
      status: '4.6x ROAS Active · 24 Leads',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80',
      initials: 'JR',
    },
    {
      id: 'user-binil',
      employeeId: '006',
      name: 'Binil Jayan',
      roleTitle: 'Developer & Systems Architect',
      badge: 'Systems Architect',
      status: 'Synchronized · Sub-50ms Edge',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&auto=format&fit=crop&q=80',
      initials: 'BJ',
    },
  ];

  
  const clientDeals: ClientDeal[] = [
    {
      id: 'deal-1',
      companyName: 'Apex HealthTech Global',
      category: 'Clinical SaaS & Digital Health',
      city: 'Dubai (DIFC) / Bangalore',
      website: 'https://apexhealth.ae',
      phone: '+971 4 312 8890',
      email: 'tariq@apexhealth.ae',
      decisionMaker: 'Tariq Al-Mansoor',
      decisionMakerTitle: 'Product Manager - Microsoft (221,000 employs)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      estimatedBudget: '₹14,50,000 / mo',
      tier: 'Tier 3: Executive Partner',
      stage: 'In Negotiation',
      interestLevel: 'Hot',
      priority: 'High',
      statusBadge: 'Awaiting our proposal',
      assignedTo: 'Akshay Kamal [003]',
      assignedManager: 'Marty C.',
      detectedFriction: 'Mobile checkout drops and appointment booking sync failures on iOS Safari.',
      speedAuditSec: 4.8,
      bounceRiskPercent: 42,
      documents: [
        { title: 'Executive_Terms_Sheet_v2.pdf', type: 'PDF Document', size: '2.4 MB' },
        { title: 'Lighthouse_Performance_Audit.pdf', type: 'PDF Document', size: '1.1 MB' },
      ],
      timeline: [
        { time: '12 May', title: 'Information Provided to Customer', note: 'Checked customer and product information. Create follow-up.', author: 'Marty C.', tag: 'Discovery' },
        { time: '15 May', title: 'Gathering additional information from the client', note: 'The client has confirmed interest and is awaiting our Proposal', author: 'Marty C.', tag: 'Negotiation' },
      ],
      messages: [
        { id: 'm1', sender: 'agent', text: 'Hey, how are you? We discussed your mobile checkout latency with the engineering team and prepared the edge proposal.', time: '9:30 am' },
        { id: 'm2', sender: 'agent', text: 'Sending it to you, I hope it meets your wishes.', time: '9:30 am' },
        { id: 'm3', sender: 'client', text: "Great, looking forward to it. I'll talk to our finance guy and give you an answer.", time: '9:31 am' },
      ],
    },
    {
      id: 'deal-2',
      companyName: 'Starlight Bio Therapeutics',
      category: 'Bioinformatics & Research Labs',
      city: 'Bangalore / Singapore',
      website: 'https://starlightbio.io',
      phone: '+65 6789 0123',
      email: 'arthur.vance@starlightbio.io',
      decisionMaker: 'Dr. Arthur Vance',
      decisionMakerTitle: 'VP of Technology & Genomics',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      estimatedBudget: '₹18,00,000 / mo',
      tier: 'Tier 3: Executive Partner',
      stage: 'In Negotiation',
      interestLevel: 'Hot',
      priority: 'High',
      statusBadge: 'Awaiting our proposal',
      assignedTo: 'Romy Roy [007]',
      assignedManager: 'Romy R.',
      detectedFriction: 'Monolithic data pipeline causing multi-hour delays in clinical trials exports.',
      speedAuditSec: 3.4,
      bounceRiskPercent: 28,
      documents: [
        { title: 'FDA_Compliance_Architecture.pdf', type: 'PDF Document', size: '4.8 MB' },
        { title: 'Retainer_Service_Agreement.pdf', type: 'PDF Document', size: '1.9 MB' },
      ],
      timeline: [
        { time: '29 Oct', title: 'Discovery Deck Delivered', note: '12-slide architecture presentation completed.', author: 'Akshay Kamal', tag: 'Discovery' },
        { time: 'Today', title: 'Contract In Review', note: 'Legal counsel reviewing SLA terms for 14-day edge pipeline provisioning.', author: 'Romy Roy', tag: 'Negotiation' },
      ],
      messages: [
        { id: 'm201', sender: 'agent', text: 'Dr. Vance, our team benchmarked your query export latency down from 4.2h to 6 minutes.', time: '11:00 am' },
        { id: 'm202', sender: 'client', text: 'Reviewed the preliminary benchmark with the board. Ready to sign off pending SLA verification.', time: '11:22 am' },
      ],
    },
    {
      id: 'deal-3',
      companyName: 'Zephyr Logistics & Supply',
      category: 'Freight & Fleet Operations',
      city: 'Bangalore (Indiranagar)',
      website: 'https://zephyrfreight.in',
      phone: '+91 80 4455 6677',
      email: 'kavita.m@zephyrfreight.in',
      decisionMaker: 'Jack Donovan',
      decisionMakerTitle: 'CEO - ACME Logistics',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      estimatedBudget: '₹8,50,000 / mo',
      tier: 'Tier 2: Scale Retainer',
      stage: 'Proposal Sent',
      interestLevel: 'High',
      priority: 'Mid',
      statusBadge: 'Phone call',
      assignedTo: 'Akshay Kamal [003]',
      assignedManager: 'Akshay K.',
      detectedFriction: 'Shipment tracking map takes over 10 seconds to load on 4G cellular data.',
      speedAuditSec: 5.6,
      bounceRiskPercent: 54,
      documents: [
        { title: 'Logistics_Edge_Teardown.pdf', type: 'PDF Document', size: '3.1 MB' },
      ],
      timeline: [
        { time: '30 Oct', title: 'Initial Outbound Touch', note: 'Sourced from logistics hiring intent signal.', author: 'Jithin Raj', tag: 'Outbound' },
        { time: 'Today', title: 'WhatsApp Pitch Dispatched', note: 'Sent direct preview of sub-50ms mapping demo.', author: 'Akshay Kamal', tag: 'Pitch' },
      ],
      messages: [
        { id: 'm301', sender: 'agent', text: 'Hi Jack, following up on your mobile dispatch view.', time: '2:15 pm' },
      ],
    },
    {
      id: 'deal-4',
      companyName: 'Nova Luxury Interiors',
      category: 'Architecture & High-Ticket Design',
      city: 'Dubai (Downtown) / Delhi',
      website: 'https://novainteriors.ae',
      phone: '+971 4 555 9012',
      email: 'zaid@novainteriors.ae',
      decisionMaker: 'Barry White',
      decisionMakerTitle: 'CEO - Arasaka Design',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      estimatedBudget: '₹6,50,000 / mo',
      tier: 'Tier 2: Scale Retainer',
      stage: 'Discovery',
      interestLevel: 'Medium',
      priority: 'Low',
      statusBadge: 'Follow up',
      assignedTo: 'Jithin Raj [008]',
      assignedManager: 'Jithin R.',
      detectedFriction: 'Missing interactive 3D model viewer on mobile, causing 60%+ bounce on portfolio.',
      speedAuditSec: 6.2,
      bounceRiskPercent: 61,
      documents: [
        { title: 'Interactive_WebGL_Showcase.pdf', type: 'PDF Document', size: '2.0 MB' },
      ],
      timeline: [
        { time: 'Yesterday', title: 'Lighthouse Audit Attached', note: 'Noted 6.2s load on mobile gallery.', author: 'Jithin Raj', tag: 'Audit' },
      ],
      messages: [
        { id: 'm401', sender: 'agent', text: 'Portfolio 3D renders analyzed. WebGL frame drops identified.', time: '4:00 pm' },
      ],
    },
  ];

  const [selectedDeal, setSelectedDeal] = useState<ClientDeal>(clientDeals[0]);
  const [dealMessages, setDealMessages] = useState<Record<string, { id: string; sender: 'client' | 'agent'; text: string; time: string }[]>>({
    'deal-1': clientDeals[0].messages,
    'deal-2': clientDeals[1].messages,
    'deal-3': clientDeals[2].messages,
    'deal-4': clientDeals[3].messages,
  });

  const filteredDeals = clientDeals.filter((d) => {
    if (activeFilter === 'hot') return d.interestLevel === 'Hot';
    if (activeFilter === 'negotiation') return d.stage === 'In Negotiation';
    if (activeFilter === 'won') return d.stage === 'Closed Won';
    return true;
  });

  const handleApproveMemo = (memoId: string) => {
    respondToMemo(memoId, 'approved', founderNote || 'Authorized by Founder (001).');
    setActiveMemoId(null);
    setFounderNote('');
    setActionNotice('Memo approved and signed off with governance signature.');
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleDispatchProposal = (deal: ClientDeal) => {
    sendChatMessage(
      `[Official Proposal Dispatched]\nClient: ${deal.companyName}\nRecipient: ${deal.decisionMaker} (${deal.decisionMakerTitle})\nRetainer: ${deal.estimatedBudget}\nTier: ${deal.tier}`,
      'general-strategy',
      { id: 'user-founder', name: 'Dwaiiypayan Chakrabhorthy [001]', role: 'founder', icon: 'founder' }
    );
    setActionNotice(`Proposal for ${deal.companyName} dispatched as Dwaiiypayan Chakrabhorthy [001]!`);
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handleSendInlineMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineMessageInput.trim()) return;

    const newMsg = {
      id: `msg-${Date.now()}`,
      sender: 'agent' as const,
      text: inlineMessageInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setDealMessages((prev) => ({
      ...prev,
      [selectedDeal.id]: [...(prev[selectedDeal.id] || []), newMsg],
    }));

    setInlineMessageInput('');
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in text-white font-sans">
      
      {/* Action Notification Toast */}
      {actionNotice && (
        <div className="p-3 bg-white/10 border border-white/20 text-zinc-200 text-xs font-mono rounded-2xl flex items-center gap-2 animate-in fade-in shadow-2xl backdrop-blur-xl">
          <CheckCircle2 className="w-4 h-4 text-lime-400 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      
      <div className="rounded-[28px] bg-[#12141c] border border-white/[0.07] p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* Left: Schedule & Shift Hours Ribbon */}
          <div className="flex items-center gap-3.5 flex-wrap">
            <div className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-zinc-200 text-xs font-mono font-semibold flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-lime-400" />
              <span>Shift: 10:00 AM – 4:30 PM</span>
            </div>

            {/* De-congested Team Avatars Ribbon with Generous Spacing & Custom Dossiers */}
            <div className="flex items-center gap-3 pl-3 border-l border-white/[0.08]">
              <div className="flex items-center gap-2">
                {teamMembers.map((m) => (
                  <div key={m.id} className="relative group cursor-pointer">
                    <div className="w-8 h-8 rounded-full ring-1 ring-white/20 overflow-hidden transition-all duration-200 group-hover:scale-110 group-hover:ring-lime-400 group-hover:shadow-[0_0_14px_rgba(163,230,53,0.35)] relative">
                      <img
                        src={m.avatar}
                        alt={m.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-black absolute bottom-0 right-0" />
                    </div>

                    {/* Custom Floating Dossier Popover (Zero Default Browser Tooltip) */}
                    <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 z-50 w-56 p-3 rounded-2xl bg-[#141724] border border-white/10 shadow-2xl backdrop-blur-xl">
                      <div className="flex items-center gap-2.5 mb-2">
                        <img
                          src={m.avatar}
                          alt={m.name}
                          className="w-8 h-8 rounded-full object-cover ring-1 ring-lime-400"
                        />
                        <div className="leading-tight">
                          <div className="text-xs font-bold text-white tracking-tight">{m.name}</div>
                          <div className="text-[10px] text-zinc-400 font-mono mt-0.5">{m.badge}</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.06] text-[10px] font-mono">
                        <span className="text-lime-400 font-bold">ID: {m.employeeId}</span>
                        <span className="text-zinc-400">{m.status}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Glowing Active Status Beacon */}
              <div className="flex items-center gap-1.5 pl-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-xs font-semibold text-zinc-300 font-mono">5 Active</span>
              </div>
            </div>
          </div>

          {/* Center / Right: High-Level Client Metrics */}
          <div className="flex items-center gap-6 sm:gap-8 flex-wrap">
            <div className="space-y-0.5">
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-baseline gap-1">
                <span>34</span>
                <span className="text-xs font-mono text-zinc-400 uppercase font-semibold">Deals</span>
              </div>
              <span className="text-[11px] text-zinc-400 block font-mono">Active Pipeline</span>
            </div>

            <div className="space-y-0.5">
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-baseline gap-1">
                <span>20</span>
                <span className="text-xs font-mono text-lime-400 uppercase font-semibold">Won</span>
              </div>
              <span className="text-[11px] text-zinc-400 block font-mono">Retainers Closed</span>
            </div>

            <div className="space-y-0.5">
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-baseline gap-1">
                <span>₹36.8L</span>
              </div>
              <span className="text-[11px] text-zinc-400 block font-mono">Monthly Revenue</span>
            </div>

            <div className="space-y-0.5">
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-baseline gap-1">
                <span>3</span>
                <span className="text-xs font-mono text-amber-400 uppercase font-semibold">Due</span>
              </div>
              <span className="text-[11px] text-zinc-400 block font-mono">Follow-ups Today</span>
            </div>
          </div>

        </div>
      </div>

      {/* Filter Tabs & Quick Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase tracking-wider text-zinc-400 mr-1">
            Filter Pipeline:
          </span>
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-white text-black font-bold shadow-md'
                : 'bg-[#14161f] text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            All Deals ({clientDeals.length})
          </button>
          <button
            onClick={() => setActiveFilter('hot')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 cursor-pointer ${
              activeFilter === 'hot'
                ? 'bg-lime-400 text-black font-bold shadow-md'
                : 'bg-[#14161f] text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Hot Retainers (₹14L–₹18L)</span>
          </button>
          <button
            onClick={() => setActiveFilter('negotiation')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeFilter === 'negotiation'
                ? 'bg-white text-black font-bold shadow-md'
                : 'bg-[#14161f] text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            In Final Negotiation
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTeamCommandMode(!teamCommandMode)}
            className="px-4 py-1.5 rounded-full bg-[#181a24] hover:bg-[#202330] border border-white/10 text-zinc-200 text-xs font-mono font-medium transition cursor-pointer"
          >
            {teamCommandMode ? 'Hide Team Memos' : 'Team Memos (Approvals)'}
          </button>
        </div>
      </div>

      {/* Team Memos Drawer (If toggled) */}
      {teamCommandMode && (
        <div className="p-6 rounded-[28px] bg-[#14161f] border border-white/10 space-y-4 animate-in fade-in shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-zinc-400" />
              <span className="text-sm font-bold text-white">
                Client Acquisition Team Approvals &amp; Directives
              </span>
            </div>
            <span className="text-xs font-mono text-zinc-400">
              Executive Office Gate
            </span>
          </div>

          <div className="space-y-3">
            {memos.length === 0 ? (
              <div className="p-4 rounded-xl bg-white/[0.02] text-center text-xs text-zinc-400 font-mono">
                No pending requests. All client pipelines synchronized.
              </div>
            ) : (
              memos.map((memo) => (
                <div
                  key={memo.id}
                  className="p-4 rounded-2xl bg-[#0f1118] border border-white/5 space-y-2 text-xs font-mono"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{memo.subject}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-zinc-300">
                      {memo.status}
                    </span>
                  </div>
                  <p className="text-zinc-400 text-xs font-sans">{memo.details}</p>
                  
                  {memo.status === 'pending' && (
                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="text"
                        value={activeMemoId === memo.id ? founderNote : ''}
                        onChange={(e) => {
                          setActiveMemoId(memo.id);
                          setFounderNote(e.target.value);
                        }}
                        placeholder="Add executive sign-off directive..."
                        className="flex-1 px-3.5 py-1.5 rounded-xl bg-[#14161f] border border-white/10 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-white/30"
                      />
                      <button
                        onClick={() => handleApproveMemo(memo.id)}
                        className="px-4 py-1.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-bold text-xs transition shadow-md cursor-pointer"
                      >
                        Approve
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ================= COLUMN 1 (LEFT 3 COLS): 2x2 Stats & Worklist Leads ================= */}
        <div className="lg:col-span-3 space-y-4">
          
          
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3.5 rounded-2xl bg-[#12141c] border border-white/[0.06] flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-sans">
                <span className="w-2.5 h-2.5 rounded-sm border border-zinc-500" />
                <span>Worklist</span>
              </div>
              <div className="text-2xl font-bold text-white mt-2 tabular-nums">6</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#12141c] border border-white/[0.06] flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-sans">
                <span className="w-2.5 h-2.5 rounded-sm border border-rose-500/60" />
                <span>New leads</span>
              </div>
              <div className="text-2xl font-bold text-white mt-2 tabular-nums">27</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#12141c] border border-white/[0.06] flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-sans">
                <span className="w-2.5 h-2.5 rounded-sm border border-blue-500/60" />
                <span>Updates</span>
              </div>
              <div className="text-2xl font-bold text-white mt-2 tabular-nums">22</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#12141c] border border-white/[0.06] flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-sans">
                <span className="w-2.5 h-2.5 rounded-sm border border-zinc-500" />
                <span>Assigned</span>
              </div>
              <div className="text-2xl font-bold text-white mt-2 tabular-nums">3</div>
            </div>
          </div>

          {/* Worklist Header */}
          <div className="flex items-center justify-between px-1 pt-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <span className="w-3 h-3 rounded-sm border border-zinc-500" />
              <span>Worklist</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
          </div>

          
          <div className="space-y-2.5">
            {filteredDeals.map((deal) => {
              const isSelected = selectedDeal.id === deal.id;

              return (
                <div
                  key={deal.id}
                  onClick={() => setSelectedDeal(deal)}
                  className={`relative p-3.5 rounded-[22px] transition cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'bg-lime-400 text-black shadow-xl shadow-lime-950/20'
                      : 'bg-[#12141c] text-white border border-white/[0.06] hover:bg-[#171a25]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={deal.avatar}
                        alt={deal.decisionMaker}
                        className={`w-9 h-9 rounded-full object-cover shrink-0 ${isSelected ? 'ring-1 ring-black/20' : 'ring-1 ring-white/10'}`}
                      />
                      <div className="leading-tight">
                        <div className={`text-xs font-bold ${isSelected ? 'text-black' : 'text-white'}`}>
                          {deal.decisionMaker}
                        </div>
                        <div className={`text-[10px] ${isSelected ? 'text-black/70' : 'text-zinc-400'}`}>
                          {deal.companyName}
                        </div>
                      </div>
                    </div>

                    <ArrowUpRight className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-black' : 'text-zinc-500'}`} />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5">
                      <FileText className={`w-3 h-3 ${isSelected ? 'text-black/60' : 'text-zinc-400'}`} />
                      <span className={`text-[10px] ${isSelected ? 'text-black/80 font-medium' : 'text-zinc-400'}`}>
                        {deal.statusBadge}
                      </span>
                    </div>

                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        deal.priority === 'High'
                          ? isSelected
                            ? 'bg-rose-500 text-white'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : deal.priority === 'Mid'
                          ? isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : isSelected
                          ? 'bg-black/20 text-black'
                          : 'bg-white/10 text-zinc-400'
                      }`}
                    >
                      {deal.priority}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* ================= COLUMN 2 (CENTER 6 COLS): Client Header, Timeline & Real Messenger ================= */}
        <div className="lg:col-span-6 space-y-4">
          
          
          <div className="rounded-[28px] bg-white text-black p-6 shadow-2xl space-y-5">
            
            
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-neutral-200">
              <div className="flex items-start gap-4">
                <img
                  src={selectedDeal.avatar}
                  alt={selectedDeal.decisionMaker}
                  className="w-16 h-16 rounded-full object-cover shrink-0 border border-neutral-200 shadow-sm"
                />
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-neutral-900 tracking-tight">
                    {selectedDeal.decisionMaker}
                  </h2>
                  <div className="text-xs text-neutral-600 font-medium">
                    {selectedDeal.decisionMakerTitle} · {selectedDeal.companyName}
                  </div>
                  <div className="text-[11px] text-neutral-500 font-mono">
                    {selectedDeal.city} · Priority Account
                  </div>

                  
                  <div className="flex items-center gap-1.5 pt-2">
                    <a
                      href={`tel:${selectedDeal.phone}`}
                      className="w-7 h-7 rounded-full bg-lime-400 hover:bg-lime-500 flex items-center justify-center text-black transition shadow-sm"
                      title="Direct Outreach Line"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`mailto:${selectedDeal.email}`}
                      className="w-7 h-7 rounded-full bg-lime-400 hover:bg-lime-500 flex items-center justify-center text-black transition shadow-sm"
                      title="Direct Corporate Inquiries"
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`Hi ${selectedDeal.decisionMaker.split(' ')[0]}, following up on ${selectedDeal.companyName}'s technical proposal from Astrivix Corp.`);
                        setActionNotice('Copied WhatsApp message text to clipboard!');
                        setTimeout(() => setActionNotice(null), 3000);
                      }}
                      className="w-7 h-7 rounded-full bg-lime-400 hover:bg-lime-500 flex items-center justify-center text-black transition shadow-sm cursor-pointer"
                      title="Client WhatsApp Message"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setActionNotice('Meeting schedule dispatched to client calendar.');
                        setTimeout(() => setActionNotice(null), 3000);
                      }}
                      className="w-7 h-7 rounded-full bg-lime-400 hover:bg-lime-500 flex items-center justify-center text-black transition shadow-sm cursor-pointer"
                      title="Schedule Client Briefing"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setActionNotice('Note added to client file.');
                        setTimeout(() => setActionNotice(null), 3000);
                      }}
                      className="w-7 h-7 rounded-full bg-lime-400 hover:bg-lime-500 flex items-center justify-center text-black transition shadow-sm cursor-pointer"
                      title="Add Client Note"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              
              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-xs whitespace-nowrap shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&auto=format&fit=crop&q=80"
                      alt="Manager"
                      className="w-4 h-4 rounded-full object-cover shrink-0"
                    />
                    <span className="text-neutral-500 text-[11px] whitespace-nowrap">Manager:</span>
                    <span className="font-bold text-neutral-800 text-[11px] whitespace-nowrap">{selectedDeal.assignedManager}</span>
                  </div>
                  <button className="text-neutral-400 hover:text-black">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white font-bold text-[10px] uppercase whitespace-nowrap">
                    High
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-lime-400 text-black font-bold text-[10px] uppercase whitespace-nowrap">
                    Warm
                  </span>
                </div>
              </div>
            </div>

            
            <div className="flex items-center gap-4 border-b border-neutral-200 pb-2 text-xs overflow-x-auto">
              <button
                onClick={() => setActiveTab('summary')}
                className={`font-semibold transition flex items-center gap-1 pb-1 shrink-0 ${
                  activeTab === 'summary' ? 'text-black border-b-2 border-black font-bold' : 'text-neutral-500 hover:text-black'
                }`}
              >
                <span>Deal #32636276</span>
              </button>
              <button
                onClick={() => setActiveTab('summary')}
                className={`transition pb-1 shrink-0 ${activeTab === 'summary' ? 'text-black font-bold' : 'text-neutral-500 hover:text-black'}`}
              >
                Summary
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`transition pb-1 shrink-0 ${activeTab === 'analytics' ? 'text-black font-bold' : 'text-neutral-500 hover:text-black'}`}
              >
                Analytics
              </button>
              <button
                onClick={() => setActiveTab('files')}
                className={`transition pb-1 shrink-0 ${activeTab === 'files' ? 'text-black font-bold' : 'text-neutral-500 hover:text-black'}`}
              >
                Details
              </button>
              <button
                onClick={() => setActiveTab('files')}
                className={`transition pb-1 shrink-0 ${activeTab === 'files' ? 'text-black font-bold' : 'text-neutral-500 hover:text-black'}`}
              >
                Files
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`transition pb-1 shrink-0 ${activeTab === 'history' ? 'text-black font-bold' : 'text-neutral-500 hover:text-black'}`}
              >
                History
              </button>
            </div>

            
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-neutral-400 text-xs px-1">
                <span className="font-semibold text-neutral-600 text-[11px] uppercase tracking-wider">
                  Timeline Activity
                </span>
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 cursor-pointer hover:text-black" />
                  <Calendar className="w-3.5 h-3.5 cursor-pointer hover:text-black" />
                  <Search className="w-3.5 h-3.5 cursor-pointer hover:text-black" />
                </div>
              </div>

              {selectedDeal.timeline.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold shrink-0">
                      {idx === 0 ? <Phone className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <div className="font-bold text-neutral-900">{item.title}</div>
                      <div className="text-[11px] text-neutral-500">{item.note}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="text-[10px] text-neutral-400 font-mono">{item.time}</div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-700 font-bold uppercase">
                        {item.tag}
                      </span>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400" />
                  </div>
                </div>
              ))}
            </div>

            
            <div className="pt-3 border-t border-neutral-200 space-y-3">
              
              {/* Chat Sub-Bar & Status */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-neutral-900">{selectedDeal.decisionMaker}</span>
                  <span className="text-[10px] font-mono text-neutral-500">Online</span>
                </div>

                <div className="flex items-center gap-2 text-neutral-400">
                  <Phone className="w-3.5 h-3.5 cursor-pointer hover:text-black" />
                  <Mail className="w-3.5 h-3.5 cursor-pointer hover:text-black" />
                  <Check className="w-3.5 h-3.5 cursor-pointer hover:text-black" />
                  <Calendar className="w-3.5 h-3.5 cursor-pointer hover:text-black" />
                  <FileText className="w-3.5 h-3.5 cursor-pointer hover:text-black" />
                </div>
              </div>

              {/* Chat Messages Stream */}
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                {(dealMessages[selectedDeal.id] || selectedDeal.messages).map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'client' ? 'items-start' : 'items-end'}`}
                  >
                    <div
                      className={`max-w-[85%] p-3 rounded-2xl text-xs ${
                        msg.sender === 'client'
                          ? 'bg-[#12141c] text-white shadow-md'
                          : 'bg-neutral-100 text-neutral-900 border border-neutral-200'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-neutral-400 font-mono mt-0.5 px-1">{msg.time}</span>
                  </div>
                ))}
              </div>

              
              <form onSubmit={handleSendInlineMessage} className="relative flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={inlineMessageInput}
                  onChange={(e) => setInlineMessageInput(e.target.value)}
                  placeholder="Enter message..."
                  className="flex-1 px-4 py-2.5 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-900 text-xs placeholder-neutral-400 focus:outline-none focus:border-neutral-400"
                />

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActionNotice('Image attached.');
                      setTimeout(() => setActionNotice(null), 2000);
                    }}
                    className="p-2 rounded-full text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActionNotice('Attached proposal document.');
                      setTimeout(() => setActionNotice(null), 2000);
                    }}
                    className="p-2 rounded-full text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <button
                    type="submit"
                    className="p-2.5 rounded-full bg-lime-400 hover:bg-lime-500 text-black transition shadow-sm cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>

            </div>

          </div>

        </div>

        
        <div className="lg:col-span-3 space-y-4">
          
          
          <div className="p-5 rounded-[28px] bg-[#1a1c2b] border border-white/[0.08] space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white tracking-tight">
                Interested in Enterprise Retainer
              </h3>
              <ArrowUpRight className="w-4 h-4 text-zinc-400" />
            </div>

            {/* Negotiation & Close Stage Pills */}
            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-full text-[11px] border border-white/5">
              <span className="flex-1 py-1 text-center rounded-full bg-white text-black font-bold">
                ✓ Negotiation
              </span>
              <span className="flex-1 py-1 text-center rounded-full text-zinc-400">
                Close
              </span>
            </div>

            {/* Potential Profit Value */}
            <div>
              <div className="text-[11px] text-zinc-400 font-mono">Potential monthly profit:</div>
              <div className="text-3xl font-extrabold text-white font-mono mt-0.5 tracking-tight">
                {selectedDeal.estimatedBudget}
              </div>
            </div>

            {/* Checklist */}
            <div className="space-y-1.5 text-xs font-sans border-t border-white/[0.06] pt-3">
              <div className="flex items-center gap-2 text-zinc-200">
                <Check className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                <span>Client&apos;s portrait &amp; budget verified</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-200">
                <Check className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                <span>Successful similar cases in SaaS</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-400">
                <X className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>Low budget tire-kicker (eliminated)</span>
              </div>
            </div>
          </div>

          
          <div className="p-5 rounded-[28px] bg-lime-400 text-black space-y-4 shadow-xl">
            <div>
              <span className="text-[11px] font-mono uppercase font-bold text-black/60 block">
                Primary Task
              </span>
              <h3 className="text-base font-bold text-black mt-0.5">
                Send our executive proposal
              </h3>
            </div>

            {/* Deliverable Proposal Attachment Card */}
            <div className="p-3 rounded-2xl bg-white text-black flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-black" />
                <div>
                  <div className="text-xs font-bold">Proposal</div>
                  <div className="text-[10px] text-neutral-500 font-mono">Terms_SLA_v2.pdf</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setActionNotice('Downloaded proposal document.');
                  setTimeout(() => setActionNotice(null), 3000);
                }}
                className="p-1 rounded-lg hover:bg-neutral-100 cursor-pointer"
              >
                <Download className="w-4 h-4 text-black" />
              </button>
            </div>

            {/* Comparison: Us vs Competitor */}
            <div className="space-y-1.5 text-xs">
              <div className="text-[11px] font-bold text-black/70">The customer chooses between:</div>
              <div className="grid grid-cols-2 gap-2 text-center text-[11px] font-bold">
                <div className="py-1 rounded-lg bg-black text-white">Astrivix Corp.</div>
                <div className="py-1 rounded-lg bg-black/10 text-black">Traditional Agency</div>
              </div>
              <div className="space-y-1 pt-1 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-black shrink-0" />
                  <span>Sub-50ms Edge, 14-Day Delivery</span>
                </div>
                <div className="flex items-center gap-1.5 text-black/60">
                  <X className="w-3.5 h-3.5 text-black/50 shrink-0" />
                  <span>3-Month Delay, High Latency</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/10">
              <button
                onClick={() => handleDispatchProposal(selectedDeal)}
                className="py-2.5 px-3 rounded-full bg-black text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-neutral-800 transition shadow-sm cursor-pointer"
              >
                <Send className="w-3 h-3" />
                <span>Send Proposal</span>
              </button>
              <button
                onClick={() => {
                  setActionNotice(`Client ${selectedDeal.companyName} marked as Closed Won!`);
                  setTimeout(() => setActionNotice(null), 4000);
                }}
                className="py-2.5 px-3 rounded-full bg-white text-black font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-neutral-100 transition shadow-sm cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Mark Won</span>
              </button>
            </div>

          </div>

          {/* Client Acquisition Team Roster Overview */}
          <div className="rounded-[28px] bg-[#12141c] border border-white/[0.06] p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white font-mono uppercase tracking-wider">Acquisition Team</span>
              <button
                onClick={() => setIsInviteModalOpen(true)}
                className="px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300 text-[11px] font-mono transition cursor-pointer"
              >
                Manage
              </button>
            </div>

            <div className="space-y-2">
              {teamMembers.map((m) => (
                <div
                  key={m.id}
                  className="p-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.03] flex items-center justify-between text-xs font-mono transition"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-white/10 text-zinc-200 font-bold text-[9px] flex items-center justify-center">
                      {m.employeeId}
                    </span>
                    <div>
                      <div className="font-semibold text-white text-[11px]">{m.name}</div>
                      <div className="text-[9px] text-zinc-500">{m.badge}</div>
                    </div>
                  </div>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/[0.03] text-zinc-400">
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      <TeamInviteVerificationModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
      />
    </div>
  );
};
