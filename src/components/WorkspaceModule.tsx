'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { BorderBeam } from './ui/BorderBeam';
import { ThinkingOrb } from './ui/ThinkingOrb';
import { Interactive3DCard } from './ui/Interactive3DCard';
import {
  Search,
  Filter,
  Plus,
  ArrowUpRight,
  Video,
  Phone,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Volume2,
  PhoneOff,
  CheckCircle2,
  Calendar,
  Clock,
  Download,
  FileText,
  Mail,
  ChevronDown,
  X,
  Target,
  Sparkles,
  MessageSquare,
} from 'lucide-react';

interface WorkspaceModuleProps {
  onOpenNewTask?: () => void;
  onOpenChat?: () => void;
}

export const WorkspaceModule: React.FC<WorkspaceModuleProps> = ({ onOpenNewTask, onOpenChat }) => {
  const { users, currentUser } = useErp();

  const [leadFilter, setLeadFilter] = useState<'all' | 'hot' | 'great' | 'medium'>('all');
  const [taskFilter, setTaskFilter] = useState<'all' | 'hot' | 'due' | 'overdue' | 'completed'>('all');
  const [searchLead, setSearchLead] = useState('');
  const [isSummaryOpen, setIsSummaryOpen] = useState(true);
  const [inCall, setInCall] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  // The 5 Astrivix Team Members
  const teamMembers = users.slice(0, 5);

  
  const leads = [
    {
      id: 'l-1',
      name: 'Dr. Michael Chen',
      title: 'VP Engineering at Starlight Bio',
      source: 'LinkedIn',
      source2: 'Job Board',
      interest: 'hot',
      dots: 5,
      budget: '₹14,50,000',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    },
    {
      id: 'l-2',
      name: 'Ananya Rao',
      title: 'Head of Product at Apex FinTech',
      source: 'LinkedIn',
      source2: 'Review Miner',
      interest: 'great',
      dots: 4,
      budget: '₹18,00,000',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    },
    {
      id: 'l-3',
      name: 'David Sterling',
      title: 'CTO at Omni Health Cloud',
      source: 'Typeform',
      source2: 'Email',
      interest: 'medium',
      dots: 3,
      budget: '₹12,00,000',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    },
    {
      id: 'l-4',
      name: 'Kavita Patel',
      title: 'Growth Director at Vanguard SaaS',
      source: 'Typeform',
      source2: 'Referral',
      interest: 'hot',
      dots: 5,
      budget: '₹4,80,000',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
    },
  ];

  
  const tasks = [
    {
      id: 't-1',
      type: 'lime', 
      client: 'Peter Thomas',
      role: 'CEO at Modra Ink',
      title: 'Google Meet Call',
      date: '30.10.2026 at 2 pm',
      status: 'Call scheduled',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
    },
    {
      id: 't-2',
      type: 'dark',
      client: 'Alesha Hyacinth',
      role: 'CEO at Metamorphosis',
      title: 'Send Proposal',
      amount: '$ 20,000',
      status: 'Waiting Proposal',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80',
    },
    {
      id: 't-3',
      type: 'dark',
      client: 'Miriam Fannie',
      role: 'Brand Manager at Summit Marketing',
      title: 'Google Meet Call',
      date: '30.10.2026 at 8 pm',
      status: 'Call scheduled',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    },
  ];

  const filteredLeads = leads.filter((l) => {
    if (leadFilter === 'hot') return l.interest === 'hot';
    if (leadFilter === 'great') return l.interest === 'great';
    if (leadFilter === 'medium') return l.interest === 'medium';
    return true;
  });

  return (
    <div className="space-y-6 pb-12 animate-in fade-in font-sans">
      
      <div className="w-full rounded-full bg-white/[0.04] border border-white/[0.08] p-1.5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-3 pl-4">
          <span className="font-bold text-white">Your Schedule</span>
          <span className="text-[#848e9f] flex items-center gap-1.5 bg-white/[0.04] px-3 py-1 rounded-full border border-white/[0.06]">
            <Calendar className="w-3.5 h-3.5 text-[#a3e635]" />
            <span>30 October</span>
          </span>
        </div>

        {/* Horizontal interactive timeline with attendee clusters */}
        <div className="flex-1 max-w-2xl w-full flex items-center justify-between bg-[#14171f] rounded-full p-1 border border-white/[0.08] overflow-x-auto text-[11px]">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#a3e635]/20 text-[#a3e635] font-bold">
            <span className="w-2 h-2 rounded-full bg-[#a3e635] animate-ping" />
            <span>36 min</span>
            <ArrowUpRight className="w-3 h-3 text-[#a3e635]" />
          </div>

          <div className="flex items-center gap-2 px-3 text-[#cbd5e1]">
            <span>2:00 pm</span>
            <div className="flex -space-x-1.5">
              <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 border border-black flex items-center justify-center text-[9px] font-bold font-mono">
                001
              </span>
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 border border-black flex items-center justify-center text-[9px] font-bold font-mono">
                003
              </span>
            </div>
          </div>

          {/* Active green block in timeline */}
          <div className="flex items-center gap-2 bg-[#a3e635] text-black px-4 py-1 rounded-full font-bold shadow-md">
            <span>2:15 pm</span>
            <Video className="w-3 h-3 text-black" />
          </div>

          <div className="flex items-center gap-2 px-3 text-[#cbd5e1]">
            <span>3:00 pm</span>
            <div className="flex -space-x-1.5">
              <span className="w-6 h-6 rounded-full bg-lime-400/20 text-lime-300 border border-black flex items-center justify-center text-[9px] font-bold font-mono">
                006
              </span>
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 border border-black flex items-center justify-center text-[9px] font-bold font-mono">
                007
              </span>
            </div>
            <ArrowUpRight className="w-3 h-3 text-[#848e9f]" />
          </div>
        </div>

        {/* 5 Core Member Avatars */}
        <div className="flex items-center gap-2 pr-4">
          <div className="flex -space-x-2">
            {teamMembers.map((m) => (
              <div
                key={m.id}
                title={`${m.name} [ID: ${m.employeeId}]`}
                className="w-7 h-7 rounded-full bg-[#1e2330] border-2 border-black flex items-center justify-center text-[8px] font-mono font-bold text-[#a3e635]"
              >
                {m.employeeId}
              </div>
            ))}
          </div>
        </div>
      </div>

      
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-4">
          {/* Back arrow */}
          <button className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.1] text-white flex items-center justify-center transition">
            ←
          </button>

          {/* WORKSPACE Title with neon green target O */}
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-wider text-white font-mono flex items-center">
            W
            <span className="inline-flex items-center justify-center mx-0.5">
              <span className="w-6 h-6 rounded-full border-2 border-[#a3e635] flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-[#a3e635]" />
              </span>
            </span>
            RKSPACE
          </h1>

          {/* New Task Button */}
          <button
            onClick={onOpenNewTask}
            className="px-4 py-2 rounded-full bg-white text-black font-bold text-xs hover:bg-neutral-200 transition flex items-center gap-1.5 shadow-md ml-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Task</span>
          </button>
        </div>

        
        <div className="flex flex-wrap items-center gap-6 font-mono text-sm">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-extrabold text-white">34</span>
            <span className="text-xs text-[#848e9f]">Deals</span>
            <span className="text-[10px] bg-[#a3e635] text-black px-1.5 py-0.2 rounded-full font-bold">
              +3
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-2xl font-extrabold text-white">20</span>
            <span className="text-xs text-[#848e9f]">won</span>
            <span className="text-[10px] bg-[#a3e635] text-black px-1.5 py-0.2 rounded-full font-bold">
              +2
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-2xl font-extrabold text-white">3</span>
            <span className="text-xs text-[#848e9f]">lost</span>
            <span className="text-[10px] bg-rose-500 text-white px-1.5 py-0.2 rounded-full font-bold">
              -1
            </span>
          </div>

          {/* astrixx status orb from libraries.dev */}
          <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-white/10 bg-black/30 px-3 py-1 rounded-full border border-white/5">
            <ThinkingOrb state="solving" size={20} showLabel={false} />
            <span className="text-xs text-white font-medium">astrixx</span>
            <span className="text-[10px] text-lime-400 font-mono">Qwen2.5-Coder • Active</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <div className={`${isSummaryOpen ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-8`}>
          {/* SECTION 1: NEW LEADS */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-extrabold text-white">New Leads</h2>
                <span className="text-xs font-mono text-[#848e9f] border-b border-[#848e9f]/40 pb-0.5">
                  7 Leads
                </span>
                <div className="flex items-center gap-2 text-[#848e9f]">
                  <button className="p-1 hover:text-white transition">
                    <Search className="w-3.5 h-3.5" />
                  </button>
                  <button className="p-1 hover:text-white transition">
                    <Filter className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Lead Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-mono">
                <button
                  onClick={() => setLeadFilter('all')}
                  className={`px-3.5 py-1.5 rounded-full transition font-semibold ${
                    leadFilter === 'all'
                      ? 'bg-white text-black'
                      : 'bg-white/[0.04] text-[#848e9f] hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setLeadFilter('hot')}
                  className={`px-3.5 py-1.5 rounded-full transition font-semibold flex items-center gap-1 ${
                    leadFilter === 'hot'
                      ? 'bg-white text-black'
                      : 'bg-white/[0.04] text-[#848e9f] hover:text-white'
                  }`}
                >
                  <span>🔥</span>
                  <span>Hot Client</span>
                </button>
                <button
                  onClick={() => setLeadFilter('great')}
                  className={`px-3.5 py-1.5 rounded-full transition font-semibold ${
                    leadFilter === 'great'
                      ? 'bg-white text-black'
                      : 'bg-white/[0.04] text-[#848e9f] hover:text-white'
                  }`}
                >
                  Great interest
                </button>
                <button
                  onClick={() => setLeadFilter('medium')}
                  className={`px-3.5 py-1.5 rounded-full transition font-semibold ${
                    leadFilter === 'medium'
                      ? 'bg-white text-black'
                      : 'bg-white/[0.04] text-[#848e9f] hover:text-white'
                  }`}
                >
                  Medium interest
                </button>
              </div>
            </div>

            
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {filteredLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-5 rounded-[26px] bg-[#14171f] border border-white/[0.08] hover:border-white/[0.18] transition flex flex-col justify-between min-h-[190px] relative group cursor-pointer"
                >
                  {/* Top diagonal arrow button */}
                  <div className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/[0.05] group-hover:bg-white/[0.12] flex items-center justify-center text-white transition">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>

                  {/* Avatar */}
                  <div>
                    <div className="w-12 h-12 rounded-full overflow-hidden border border-white/[0.1] mb-3">
                      <img src={lead.avatar} alt={lead.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="font-extrabold text-white text-sm tracking-tight">{lead.name}</div>
                    <div className="text-[11px] text-[#848e9f] mt-0.5 line-clamp-1">{lead.title}</div>
                  </div>

                  {/* Footer tags and heat dots */}
                  <div className="pt-3 border-t border-white/[0.06] space-y-2">
                    <div className="flex items-center gap-1.5 text-[9px] font-mono text-[#848e9f]">
                      <span>Source</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/[0.05] text-[#cbd5e1]">
                        {lead.source}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/[0.05] text-[#cbd5e1]">
                        {lead.source2}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-[#848e9f] font-mono">
                        {lead.interest === 'hot' ? '🔥 Hot Client' : 'Interest Level'}
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((dot) => (
                          <span
                            key={dot}
                            className={`w-1.5 h-1.5 rounded-full ${
                              dot <= lead.dots ? 'bg-[#a3e635]' : 'bg-white/10'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-extrabold text-white">Your Days Tasks</h2>
                <span className="text-xs font-mono text-[#848e9f] border-b border-[#848e9f]/40 pb-0.5">
                  16 Tasks
                </span>
                <div className="flex items-center gap-2 text-[#848e9f]">
                  <button className="p-1 hover:text-white transition">
                    <Search className="w-3.5 h-3.5" />
                  </button>
                  <button className="p-1 hover:text-white transition">
                    <Filter className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Task Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-mono">
                <button
                  onClick={() => setTaskFilter('all')}
                  className={`px-3.5 py-1.5 rounded-full transition font-semibold ${
                    taskFilter === 'all'
                      ? 'bg-white text-black'
                      : 'bg-white/[0.04] text-[#848e9f] hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setTaskFilter('hot')}
                  className={`px-3.5 py-1.5 rounded-full transition font-semibold flex items-center gap-1 ${
                    taskFilter === 'hot'
                      ? 'bg-white text-black'
                      : 'bg-white/[0.04] text-[#848e9f] hover:text-white'
                  }`}
                >
                  <span>🔥</span>
                  <span>Hot</span>
                </button>
                <button
                  onClick={() => setTaskFilter('due')}
                  className={`px-3.5 py-1.5 rounded-full transition font-semibold ${
                    taskFilter === 'due'
                      ? 'bg-white text-black'
                      : 'bg-white/[0.04] text-[#848e9f] hover:text-white'
                  }`}
                >
                  Due Today
                </button>
                <button
                  onClick={() => setTaskFilter('overdue')}
                  className={`px-3.5 py-1.5 rounded-full transition font-semibold ${
                    taskFilter === 'overdue'
                      ? 'bg-white text-black'
                      : 'bg-white/[0.04] text-[#848e9f] hover:text-white'
                  }`}
                >
                  Overdue
                </button>
                <button
                  onClick={() => setTaskFilter('completed')}
                  className={`px-3.5 py-1.5 rounded-full transition font-semibold ${
                    taskFilter === 'completed'
                      ? 'bg-white text-black'
                      : 'bg-white/[0.04] text-[#848e9f] hover:text-white'
                  }`}
                >
                  Completed
                </button>
              </div>
            </div>

            {/* Task Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              <Interactive3DCard maxTilt={8} className="rounded-[28px] overflow-hidden">
                <div className="p-6 rounded-[28px] bg-[#a3e635] text-black shadow-xl flex flex-col justify-between min-h-[220px] relative">
                  <BorderBeam size={180} duration={8} colorFrom="#ffffff" colorTo="#a3e635" />
                  {/* Client info */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={tasks[0].avatar}
                        alt={tasks[0].client}
                        className="w-10 h-10 rounded-full border border-black/20 object-cover"
                      />
                      <div>
                        <div className="font-extrabold text-sm text-black">{tasks[0].client}</div>
                        <div className="text-[11px] text-black/70 font-medium">{tasks[0].role}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button className="w-7 h-7 rounded-full bg-black/10 flex items-center justify-center text-black">
                        <Mic className="w-3.5 h-3.5" />
                      </button>
                      <button className="w-7 h-7 rounded-full bg-black/10 flex items-center justify-center text-black">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Meet title */}
                  <div className="space-y-1.5 my-3">
                    <div className="flex items-center gap-2">
                      <Video className="w-4 h-4 text-black" />
                      <span className="font-extrabold text-base text-black tracking-tight">
                        {tasks[0].title}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-black/80 font-mono">
                      {tasks[0].date}
                    </div>
                  </div>

                  {/* Status Dropdown + Video action */}
                  <div className="pt-3 border-t border-black/15 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 bg-black/10 px-3 py-1.5 rounded-full text-xs font-semibold">
                      <img
                        src={tasks[0].avatar}
                        alt="user"
                        className="w-4 h-4 rounded-full object-cover"
                      />
                      <span>{tasks[0].status}</span>
                      <ChevronDown className="w-3 h-3 text-black/70 ml-1" />
                    </div>
                    <button
                      onClick={() => {
                        setInCall(true);
                        setIsSummaryOpen(true);
                      }}
                      className="w-8 h-8 rounded-full bg-black text-[#a3e635] flex items-center justify-center shadow-md transition hover:scale-105"
                      title="Launch Live Meet"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Interactive3DCard>

              {/* Card 2: DARK SLATE TASK CARD (Send Proposal $20,000) */}
              <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] text-white shadow-xl flex flex-col justify-between min-h-[220px]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={tasks[1].avatar}
                      alt={tasks[1].client}
                      className="w-10 h-10 rounded-full border border-white/10 object-cover"
                    />
                    <div>
                      <div className="font-extrabold text-sm text-white">{tasks[1].client}</div>
                      <div className="text-[11px] text-[#848e9f] font-medium">{tasks[1].role}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button className="w-7 h-7 rounded-full bg-white/[0.05] flex items-center justify-center text-[#848e9f]">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 my-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#a3e635]" />
                    <span className="font-extrabold text-base text-white tracking-tight">
                      {tasks[1].title}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-[#a3e635] font-mono">
                    Amount {tasks[1].amount}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 bg-[#0b0d11] px-3 py-1.5 rounded-full text-xs font-semibold text-[#cbd5e1] border border-white/[0.06]">
                    <img
                      src={tasks[1].avatar}
                      alt="user"
                      className="w-4 h-4 rounded-full object-cover"
                    />
                    <span>{tasks[1].status}</span>
                    <ChevronDown className="w-3 h-3 text-[#848e9f] ml-1" />
                  </div>
                  <button
                    onClick={onOpenChat}
                    className="w-8 h-8 rounded-full bg-white/[0.08] text-white flex items-center justify-center hover:bg-white/[0.15] transition"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#a3e635]" />
                  </button>
                </div>
              </div>

              {/* Card 3: DARK SLATE TASK CARD (Google Meet Call) */}
              <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] text-white shadow-xl flex flex-col justify-between min-h-[220px]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={tasks[2].avatar}
                      alt={tasks[2].client}
                      className="w-10 h-10 rounded-full border border-white/10 object-cover"
                    />
                    <div>
                      <div className="font-extrabold text-sm text-white">{tasks[2].client}</div>
                      <div className="text-[11px] text-[#848e9f] font-medium">{tasks[2].role}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button className="w-7 h-7 rounded-full bg-white/[0.05] flex items-center justify-center text-[#848e9f]">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 my-3">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-blue-400" />
                    <span className="font-extrabold text-base text-white tracking-tight">
                      {tasks[2].title}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-[#848e9f]">
                    {tasks[2].date}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 bg-[#0b0d11] px-3 py-1.5 rounded-full text-xs font-semibold text-[#cbd5e1] border border-white/[0.06]">
                    <img
                      src={tasks[2].avatar}
                      alt="user"
                      className="w-4 h-4 rounded-full object-cover"
                    />
                    <span>{tasks[2].status}</span>
                    <ChevronDown className="w-3 h-3 text-[#848e9f] ml-1" />
                  </div>
                  <button className="w-8 h-8 rounded-full bg-white/[0.08] text-white flex items-center justify-center hover:bg-white/[0.15] transition">
                    <Video className="w-3.5 h-3.5 text-blue-400" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        
        {isSummaryOpen && (
          <div className="lg:col-span-4 rounded-[32px] bg-[#14171f] border border-white/[0.1] p-6 shadow-2xl space-y-5 animate-in fade-in">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-black flex items-center justify-center text-[#a3e635]">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <h3 className="font-extrabold text-white text-base">Summary</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button className="w-7 h-7 rounded-full bg-white/[0.05] text-[#848e9f] hover:text-white flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsSummaryOpen(false)}
                  className="w-7 h-7 rounded-full bg-white/[0.05] text-[#848e9f] hover:text-white flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            
            <div className="relative rounded-[26px] overflow-hidden bg-black aspect-video border border-white/[0.1] shadow-inner group">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80"
                alt="Client in Meeting"
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-mono text-white">
                <span className="w-2 h-2 rounded-full bg-[#a3e635] animate-pulse" />
                <span>Live Call (Dwaiiypayan + Peter)</span>
              </div>

              {/* Call Controls Bar */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/75 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/[0.15]">
                <button
                  onClick={() => setCameraOff(!cameraOff)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                    cameraOff ? 'bg-rose-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {cameraOff ? <CameraOff className="w-3 h-3" /> : <Camera className="w-3 h-3" />}
                </button>

                <button
                  onClick={() => setMicMuted(!micMuted)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                    micMuted ? 'bg-rose-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {micMuted ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                </button>

                <button className="w-7 h-7 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition">
                  <Volume2 className="w-3 h-3" />
                </button>

                <button
                  onClick={() => setInCall(false)}
                  className="w-7 h-7 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center transition"
                >
                  <PhoneOff className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Timeline Notes */}
            <div className="space-y-4 pt-2">
              {/* Note 1: Documents */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#848e9f]">3:15 pm</span>
                  <span className="font-bold text-white">Documents:</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 rounded-2xl bg-[#0b0d11] border border-white/[0.08] hover:border-[#a3e635]/40 transition space-y-1 group">
                    <FileText className="w-5 h-5 text-[#a3e635]" />
                    <div className="text-[11px] font-bold text-white truncate">Brief_SOP.pdf</div>
                    <div className="text-[9px] text-[#848e9f] font-mono">1.4 MB • Starlight</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0b0d11] border border-white/[0.08] hover:border-[#a3e635]/40 transition space-y-1 group">
                    <FileText className="w-5 h-5 text-blue-400" />
                    <div className="text-[11px] font-bold text-white truncate">Requirements.pdf</div>
                    <div className="text-[9px] text-[#848e9f] font-mono">2.8 MB • Contract</div>
                  </div>
                </div>
              </div>

              {/* Note 2: Goal Box */}
              <div className="p-4 rounded-2xl bg-[#0b0d11] border border-white/[0.08] space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-[#a3e635] font-bold">
                    <Target className="w-3.5 h-3.5" />
                    <span>Goal:</span>
                  </div>
                  <span className="text-[10px] text-[#848e9f]">2:46 pm</span>
                </div>
                <p className="text-xs text-[#cbd5e1] leading-relaxed">
                  Reduce the edge database query latency by 50% for enterprise dashboard exports.
                  All deliverables are quantitative, measurable, and verified before staging sign-off.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
