'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useErp } from '@/lib/store';
import { AVAILABLE_AVATARS } from '@/lib/constants';
import { Role } from '@/types';
import {
  Send,
  Brain,
  MessageSquare,
  Shield,
  Bot,
  Briefcase,
  Code2,
  Users,
  Paperclip,
  CheckCircle2,
  XCircle,
  FileText,
  UserCheck,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

interface CollaborationFloorProps {
  onOpenMemo: () => void;
}

function getSenderInitials(name?: string): string {
  if (!name) return 'A';
  const clean = name.replace(/\[\d+\]/g, '').replace(/[\(\[\{].*?[\)\]\}]/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'A';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const CollaborationFloor: React.FC<CollaborationFloorProps> = ({ onOpenMemo }) => {
  const {
    currentUser,
    chatMessages,
    sendChatMessage,
    updateChatMessageApproval,
    isAiThinking,
    isCoFounder,
  } = useErp();

  const [input, setInput] = useState('');
  const [activeChannel, setActiveChannel] = useState('general-strategy');
  const [postType, setPostType] = useState<'standard' | 'pending_approval' | 'for_discussion'>('standard');
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string; type: string } | null>(null);

  // Founder persona selector for team chat
  const isFounderUser = isCoFounder || currentUser.role === 'founder';
  const [selectedPersona, setSelectedPersona] = useState<string>(
    currentUser.id === 'user-jithin' ? 'user-jithin' : currentUser.id
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const channels = [
    {
      id: 'general-strategy',
      name: 'General Strategy & Growth',
      desc: 'Client acquisition targets and company updates',
      icon: TrendingUp,
      unread: 2,
    },
    {
      id: 'client-deliverables',
      name: 'Client Projects & Deliverables',
      desc: 'Active onboarding pipelines and deliverable sign-offs',
      icon: Briefcase,
      unread: 1,
    },
    {
      id: 'lead-conversions',
      name: 'Sales & Client Acquisition',
      desc: 'BDM pipeline, outreach, and enterprise proposals',
      icon: Users,
      unread: 4,
    },
    {
      id: 'engineering-systems',
      name: 'Engineering & Technology',
      desc: 'System architecture, Next.js, and Cloudflare deployments',
      icon: Code2,
      unread: 0,
    },
  ];

  const currentChannelInfo = channels.find((c) => c.id === activeChannel) || channels[0];

  const filteredMessages = chatMessages.filter(
    (m) => (m.channelId || 'general-strategy') === activeChannel
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [filteredMessages, isAiThinking]);

  // Handle mock file attachment upload
  const handleSimulateFileUpload = () => {
    const mockFiles = [
      { name: 'Q4_Enterprise_Client_Proposal_v2.pdf', size: '2.4 MB', type: 'PDF Document' },
      { name: 'Meta_Ads_High_ROAS_Creative_Set.zip', size: '14.8 MB', type: 'Asset Archive' },
      { name: 'Client_Onboarding_SLA_Terms.docx', size: '840 KB', type: 'Word Document' },
      { name: 'PostgreSQL_Connection_Pool_Config.json', size: '12 KB', type: 'JSON Config' },
    ];
    const picked = mockFiles[Math.floor(Math.random() * mockFiles.length)];
    setAttachedFile(picked);
    setPostType('pending_approval');
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && !attachedFile) return;

    let overrideSender: { id: string; name: string; role: Role; icon: string } | undefined = undefined;

    if (isFounderUser) {
      if (selectedPersona === 'dwaiiypayan') {
        overrideSender = {
          id: 'user-founder',
          name: 'Dwaiiypayan Chakrabhorthy [001]',
          role: 'founder',
          icon: 'executive',
        };
      } else if (selectedPersona === 'binil') {
        overrideSender = {
          id: 'user-binil',
          name: 'Binil Jayan [006]',
          role: 'developer',
          icon: 'systems',
        };
      } else if (selectedPersona === 'user-romy') {
        overrideSender = {
          id: 'user-romy',
          name: 'Romy Roy [007]',
          role: 'founder',
          icon: 'advisory',
        };
      } else if (selectedPersona === 'user-akshay') {
        overrideSender = {
          id: 'user-akshay',
          name: 'Akshay Kamal [003]',
          role: 'founder',
          icon: 'growth',
        };
      }
    }

    sendChatMessage(input || (attachedFile ? `Attached deliverable: ${attachedFile.name}` : ''), activeChannel, overrideSender, {
      postType,
      deliverableFile: attachedFile || undefined,
    });

    setInput('');
    setAttachedFile(null);
    setPostType('standard');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[660px] animate-in fade-in font-sans">
      
      
      <div className="lg:col-span-1 rounded-[26px] bg-[#12141c] border border-white/[0.07] p-5 shadow-2xl flex flex-col justify-between">
        <div className="space-y-5">
          <div className="pb-3 border-b border-white/[0.06]">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 font-semibold">
              Client Acquisition Team
            </div>
            <div className="text-sm font-bold text-white mt-0.5">Team Channels</div>
          </div>

          <div className="space-y-1.5">
            {channels.map((ch) => {
              const isActive = activeChannel === ch.id;
              const IconComponent = ch.icon;

              return (
                <button
                  key={ch.id}
                  onClick={() => setActiveChannel(ch.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-left transition ${
                    isActive
                      ? 'bg-white text-black font-semibold shadow-md'
                      : 'text-zinc-300 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <IconComponent className={`w-4 h-4 shrink-0 ${isActive ? 'text-black' : 'text-zinc-400'}`} />
                    <div className="truncate">
                      <div className="text-xs font-semibold">{ch.name}</div>
                      <div className={`text-[10px] truncate ${isActive ? 'text-zinc-600' : 'text-zinc-500'}`}>
                        {ch.desc}
                      </div>
                    </div>
                  </div>
                  {ch.unread > 0 && !isActive && (
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-white/10 text-zinc-300 shrink-0 font-bold">
                      {ch.unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* astrixx AI Team Assistant Card */}
          <div className="p-4 rounded-2xl bg-[#161922] border border-white/[0.06] text-xs space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/10 text-zinc-200 flex items-center justify-center font-bold">
                <Bot className="w-4 h-4 text-slate-800" />
              </div>
              <div>
                <div className="font-bold text-white flex items-center gap-1.5">
                  astrixx
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-800 border border-slate-200 font-mono font-bold">
                    AI AGENT
                  </span>
                </div>
                <div className="text-[10px] text-zinc-500 font-mono">Local Intelligence Engine</div>
              </div>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
              Mention <span className="font-mono text-zinc-200 font-semibold">@astrixx</span> in any thread to synthesize client proposals, extract review objections, or summarize action points.
            </p>
          </div>
        </div>

        {/* Deliverable Review Note */}
        <div className="p-4 rounded-2xl bg-[#161922] border border-white/[0.04] text-xs text-zinc-400 space-y-2 mt-4">
          <div className="flex items-center gap-2 font-bold text-white text-[11px]">
            <Shield className="w-3.5 h-3.5 text-zinc-400" />
            <span>Deliverable Review Gate</span>
          </div>
          <p className="text-[11px] leading-relaxed text-zinc-400">
            Share client decks or proposals with the "For Approval" tag for formal founder review and sign-off.
          </p>
          <button
            onClick={onOpenMemo}
            className="w-full py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 hover:text-white border border-white/[0.08] text-xs font-medium transition cursor-pointer"
          >
            Submit Direct Memo
          </button>
        </div>
      </div>

      
      <div className="lg:col-span-3 rounded-[26px] bg-[#12141c] border border-white/[0.07] p-6 shadow-2xl flex flex-col justify-between">
        
        {/* Chat Room Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-white/[0.06] flex items-center justify-center text-zinc-300">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{currentChannelInfo.name}</h3>
              <p className="text-xs text-zinc-400">{currentChannelInfo.desc}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Workspace Stream
            </span>
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3.5 max-h-[460px] pr-2">
          {filteredMessages.map((msg) => {
            const avatar = AVAILABLE_AVATARS.find((a) => a.id === msg.senderIcon) || AVAILABLE_AVATARS[0];
            const isAi = msg.isAi;
            const isPendingApproval = msg.postType === 'pending_approval';
            const isDiscussion = msg.postType === 'for_discussion';
            const isDwaiiypayan = msg.senderName.includes('Dwaiiypayan') || msg.senderId === 'user-founder';

            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3.5 p-3.5 rounded-2xl transition border ${
                  isDwaiiypayan
                    ? 'bg-[#171a24] border-white/10 shadow-sm'
                    : isAi
                    ? 'bg-[#151821] border-white/[0.06]'
                    : isPendingApproval
                    ? 'bg-[#181b25] border-amber-500/25 shadow-sm'
                    : 'bg-[#14161f] border-white/[0.04] hover:bg-white/[0.02]'
                }`}
              >
                {/* Clean Avatar Circle with Name Initials */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 shadow-sm ${
                    isDwaiiypayan
                      ? 'bg-white text-black font-extrabold ring-1 ring-white/20'
                      : isAi
                      ? 'bg-emerald-50 text-slate-800 border border-emerald-200 font-mono'
                      : 'bg-[#222533] text-zinc-200 border border-white/10'
                  }`}
                >
                  {isDwaiiypayan ? 'DC' : isAi ? 'AI' : getSenderInitials(msg.senderName)}
                </div>

                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        {msg.senderName}
                        {isDwaiiypayan && (
                          <span className="text-[10px] font-mono px-2 py-0.2 rounded-full font-bold bg-white/10 text-zinc-200 border border-white/15 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-slate-800" />
                            <span>Executive Director</span>
                          </span>
                        )}
                        {isAi && (
                          <span className="text-[9px] px-2 py-0.2 rounded-full bg-slate-100 text-slate-800 border border-slate-200 font-mono font-bold">
                            AI AGENT
                          </span>
                        )}
                        {!isAi && !isDwaiiypayan && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/5 text-zinc-400 font-mono uppercase">
                            {msg.senderRole}
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">{msg.timestamp}</span>
                    </div>

                    {/* Status Badges for Deliverables */}
                    {isPendingApproval && (
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border ${
                        msg.approvalStatus === 'approved'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : msg.approvalStatus === 'revision_requested'
                          ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}>
                        {msg.approvalStatus === 'approved'
                          ? `Approved by ${msg.approvedBy || 'Founder'}`
                          : msg.approvalStatus === 'revision_requested'
                          ? 'Revision Requested'
                          : 'Pending Founder Approval'}
                      </span>
                    )}

                    {isDiscussion && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-medium bg-blue-500/15 text-blue-300 border border-blue-500/30">
                        For Team Discussion
                      </span>
                    )}
                  </div>

                  {/* Clean Message Body */}
                  <div className="text-xs leading-relaxed font-sans whitespace-pre-line text-zinc-200">
                    {msg.text}
                  </div>

                  
                  {msg.deliverableFile && (
                    <div className="p-3 rounded-2xl bg-[#0e1017] border border-white/[0.08] flex items-center justify-between gap-3 mt-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300">
                          <FileText className="w-4 h-4 text-slate-800" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-white">{msg.deliverableFile.name}</div>
                          <div className="text-[10px] text-zinc-500 font-mono">
                            {msg.deliverableFile.size} • {msg.deliverableFile.type}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {msg.deliverableFile.url && msg.deliverableFile.url !== '#' && (
                          <a
                            href={msg.deliverableFile.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={msg.deliverableFile.url.startsWith('/uploads')}
                            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-mono flex items-center gap-1 transition border border-white/10"
                          >
                            <span>{msg.deliverableFile.url.startsWith('/uploads') ? 'Download' : 'Open'}</span>
                            <ExternalLink className="w-3 h-3 text-zinc-400" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {/* One-Click Approval & Revision Action Bar for Deliverables */}
                  {isPendingApproval && (
                    <div className="mt-2.5 p-3 rounded-xl bg-black/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-zinc-400">
                          Review Gate:
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border ${
                            msg.approvalStatus === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : msg.approvalStatus === 'revision_requested'
                              ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          }`}
                        >
                          {msg.approvalStatus === 'approved'
                            ? `✓ Approved by ${msg.approvedBy || 'Founder'}`
                            : msg.approvalStatus === 'revision_requested'
                            ? `✕ Revision Requested by ${msg.approvedBy || 'Founder'}`
                            : 'Pending Executive Review'}
                        </span>
                      </div>

                      {/* Founder 1-Click Action Controls */}
                      {isFounderUser && msg.approvalStatus === 'pending' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => updateChatMessageApproval(msg.id, 'approved', currentUser.name)}
                            className="px-3 py-1.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-black" />
                            <span>Approve Deliverable</span>
                          </button>
                          <button
                            onClick={() => updateChatMessageApproval(msg.id, 'revision_requested', currentUser.name)}
                            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-rose-400 border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Request Revision</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isAiThinking && (
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-xs text-zinc-300 animate-pulse">
              <Brain className="w-4 h-4 text-slate-800 animate-spin" />
              <span>astrixx is processing local intelligence...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        
        <div className="pt-3 border-t border-white/[0.06] space-y-2.5">
          
          {/* Post Header Bar: Sender Identity & Post Type */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            {/* 1-Click Identity Switcher (For Founders: Send As Romy, Akshay, DC, Binil) */}
            {isFounderUser ? (
              <div className="flex flex-wrap items-center gap-1.5 bg-[#12151f] p-1 rounded-2xl border border-white/10">
                <span className="text-[10px] text-zinc-400 font-mono px-2 font-bold uppercase">Send As:</span>
                <button
                  type="button"
                  onClick={() => setSelectedPersona('user-romy')}
                  className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
                    selectedPersona === 'user-romy'
                      ? 'bg-sky-400 text-black shadow-sm'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  Romy [007]
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPersona('user-akshay')}
                  className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
                    selectedPersona === 'user-akshay'
                      ? 'bg-[#0f172a] text-white shadow-sm'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  Akshay [003]
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium px-1">
                <span>Posting as:</span>
                <span className="text-white font-bold">{currentUser.name}</span>
              </div>
            )}

            {/* Post Category / Intent Selector */}
            <div className="flex items-center gap-1 bg-[#161922] p-1 rounded-xl border border-white/[0.08] text-[11px]">
              <button
                type="button"
                onClick={() => setPostType('standard')}
                className={`px-2.5 py-1 rounded-lg transition font-medium ${
                  postType === 'standard' ? 'bg-white text-black font-bold shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Message
              </button>
              <button
                type="button"
                onClick={() => setPostType('pending_approval')}
                className={`px-2.5 py-1 rounded-lg transition font-medium ${
                  postType === 'pending_approval' ? 'bg-amber-400 text-black font-bold shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                For Approval
              </button>
              <button
                type="button"
                onClick={() => setPostType('for_discussion')}
                className={`px-2.5 py-1 rounded-lg transition font-medium ${
                  postType === 'for_discussion' ? 'bg-white/20 text-white font-bold shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Discussion
              </button>
            </div>
          </div>

          {/* Attached File Preview Bar */}
          {attachedFile && (
            <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between text-xs animate-in fade-in">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-800" />
                <span className="text-white font-medium">{attachedFile.name}</span>
                <span className="text-[10px] text-zinc-400 font-mono">({attachedFile.size})</span>
              </div>
              <button
                type="button"
                onClick={() => setAttachedFile(null)}
                className="text-zinc-400 hover:text-white text-xs font-mono cursor-pointer"
              >
                ✕ Remove
              </button>
            </div>
          )}

          
          <form onSubmit={handleSend} className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Write message to ${currentChannelInfo.name} (tag @astrixx for AI)...`}
                className="w-full px-4 py-3 rounded-2xl bg-[#0c0e14] border border-white/10 text-white placeholder-zinc-500 text-xs focus:outline-none focus:border-white/30 transition pr-28 font-sans"
              />
              
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                {/* Attach File Button */}
                <button
                  type="button"
                  onClick={handleSimulateFileUpload}
                  className="p-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white transition cursor-pointer"
                  title="Attach deliverable file for team review"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                </button>

                {/* Tag @astrixx Quick Action */}
                <button
                  type="button"
                  onClick={() => setInput((prev) => (prev ? `${prev} @astrixx ` : '@astrixx '))}
                  className="px-2 py-0.5 rounded-full bg-white/10 text-zinc-200 border border-white/15 text-[10px] font-mono font-bold hover:bg-white/20 transition cursor-pointer"
                  title="Tag astrixx AI"
                >
                  @astrixx
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="p-3 rounded-2xl bg-white hover:bg-zinc-200 text-black font-bold shadow-md transition shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
