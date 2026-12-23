'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useErp } from '@/lib/store';
import { safeHref } from '@/lib/validation';
import {
  Send,
  Brain,
  MessageSquare,
  Shield,
  Bot,
  Briefcase,
  Users,
  Paperclip,
  CheckCircle2,
  XCircle,
  FileText,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  Megaphone,
} from 'lucide-react';

interface CollaborationFloorProps {
  onOpenMemo: () => void;
}

function getSenderInitials(name?: string): string {
  if (!name) return 'AX';
  const clean = name.replace(/\[\d+\]/g, '').replace(/[\(\[\{].*?[\)\]\}]/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const CollaborationFloor: React.FC<CollaborationFloorProps> = ({ onOpenMemo }) => {
  const {
    currentUser,
    isFounder,
    chatMessages,
    sendChatMessage,
    updateChatMessageApproval,
    uploadDeliverableFile,
    isAiThinking,
  } = useErp();

  const [input, setInput] = useState('');
  const [activeChannel, setActiveChannel] = useState('general-strategy');
  const [postType, setPostType] = useState<'standard' | 'pending_approval' | 'for_discussion'>('standard');
  const [attachedFile, setAttachedFile] = useState<{
    name: string;
    size: string;
    type: string;
    url?: string;
  } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const allChannels = [
    {
      id: 'general-strategy',
      name: 'General Strategy & Growth',
      desc: 'Client acquisition targets and company updates',
      icon: TrendingUp,
      staffAllowed: true,
    },
    {
      id: 'interns-marketing',
      name: 'Marketing & Interns Desk',
      desc: 'Daily deliverables, ad hooks, and campaign check-ins',
      icon: Megaphone,
      staffAllowed: true,
    },
    {
      id: 'client-deliverables',
      name: 'Client Projects & Deliverables',
      desc: 'Active onboarding pipelines and deliverable sign-offs',
      icon: Briefcase,
      staffAllowed: false,
    },
    {
      id: 'lead-conversions',
      name: 'Sales & Client Acquisition',
      desc: 'BDM pipeline, outreach, and enterprise proposals',
      icon: Users,
      staffAllowed: false,
    },
  ];

  const channels = isFounder ? allChannels : allChannels.filter((c) => c.staffAllowed);
  const currentChannelInfo = channels.find((c) => c.id === activeChannel) || channels[0];

  const filteredMessages = chatMessages.filter(
    (m) => (m.channelId || 'general-strategy') === activeChannel
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [filteredMessages.length, isAiThinking]);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setIsUploading(true);
    try {
      const res = await uploadDeliverableFile(file);
      if (!res.ok || !res.data) {
        setErrorMsg(res.error || 'Failed to upload attachment.');
        return;
      }
      setAttachedFile({
        name: res.data.name,
        size: res.data.size,
        type: res.data.type,
        url: res.data.url,
      });
      setPostType('pending_approval');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !attachedFile) || isSending) return;
    setErrorMsg(null);
    setIsSending(true);

    try {
      const textToSend =
        input.trim() || (attachedFile ? `Attached deliverable: ${attachedFile.name}` : '');
      const res = await sendChatMessage(textToSend, activeChannel, {
        postType,
        deliverableFile: attachedFile || undefined,
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to send message.');
        return;
      }
      setInput('');
      setAttachedFile(null);
      setPostType('standard');
    } finally {
      setIsSending(false);
    }
  };

  const handleApproval = async (msgId: string, status: 'approved' | 'revision_requested') => {
    setErrorMsg(null);
    const res = await updateChatMessageApproval(msgId, status);
    if (!res.ok) {
      setErrorMsg(res.error || 'Failed to update approval status.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[640px] font-sans text-[#0f172a]">
      {/* Channel Rail */}
      <div className="lg:col-span-1 rounded-[24px] bg-[#f8fafc] border border-slate-200/80 p-5 flex flex-col justify-between">
        <div className="space-y-5">
          <div className="pb-3 border-b border-slate-200/80">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748b] font-semibold">
              Astrivix Workspace
            </div>
            <div className="text-sm font-extrabold text-[#0f172a] mt-0.5">Team Channels</div>
          </div>

          <div className="space-y-1.5">
            {channels.map((ch) => {
              const isActive = activeChannel === ch.id;
              const IconComponent = ch.icon;
              const count = chatMessages.filter((m) => (m.channelId || 'general-strategy') === ch.id).length;

              return (
                <button
                  type="button"
                  key={ch.id}
                  onClick={() => setActiveChannel(ch.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-left transition cursor-pointer ${
                    isActive
                      ? 'bg-[#0f172a] text-white font-semibold shadow-sm'
                      : 'text-[#475569] hover:text-[#0f172a] hover:bg-white border border-transparent hover:border-slate-200/70'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <IconComponent className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#64748b]'}`} />
                    <div className="truncate">
                      <div className="text-xs font-semibold">{ch.name}</div>
                      <div className={`text-[10px] truncate ${isActive ? 'text-slate-300' : 'text-[#64748b]'}`}>
                        {ch.desc}
                      </div>
                    </div>
                  </div>
                  {count > 0 && !isActive && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-white border border-slate-200 text-[#475569] shrink-0 font-bold">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* astrixx AI Team Assistant Card */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 text-xs space-y-2 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white flex items-center justify-center font-bold">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-[#0f172a] flex items-center gap-1.5">
                  astrixx
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#eff6ff] text-[#1e40af] border border-blue-200 font-mono font-bold">
                    AI AGENT
                  </span>
                </div>
                <div className="text-[10px] text-[#64748b] font-mono">Worker Intelligence</div>
              </div>
            </div>
            <p className="text-[11px] text-[#475569] leading-relaxed font-sans">
              Mention <span className="font-mono text-[#0f172a] font-semibold">@astrixx</span> in any channel for instant roster, SLA, or campaign guidance.
            </p>
          </div>
        </div>

        {/* Deliverable Review Note */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 text-xs text-[#475569] space-y-2 mt-4">
          <div className="flex items-center gap-2 font-bold text-[#0f172a] text-[11px]">
            <Shield className="w-3.5 h-3.5 text-[#0f172a]" />
            <span>Deliverable Review Gate</span>
          </div>
          <p className="text-[11px] leading-relaxed text-[#64748b]">
            Tag uploads with &ldquo;For Approval&rdquo; for formal Founder review and sign-off.
          </p>
          <button
            type="button"
            onClick={onOpenMemo}
            className="w-full py-2 rounded-xl bg-[#f1f5f9] hover:bg-slate-200 text-[#0f172a] border border-slate-200/80 text-xs font-semibold transition cursor-pointer"
          >
            Submit Direct Memo
          </button>
        </div>
      </div>

      {/* Message Stream Area */}
      <div className="lg:col-span-3 rounded-[24px] bg-[#f8fafc] border border-slate-200/80 p-5 sm:p-6 flex flex-col justify-between">
        {/* Chat Room Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#0f172a] flex items-center justify-center text-white">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#0f172a]">{currentChannelInfo.name}</h3>
              <p className="text-xs text-[#64748b]">{currentChannelInfo.desc}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-[#065f46] bg-[#ecfdf5] border border-emerald-200/80 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              D1 Synced
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-3 p-3 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3.5 max-h-[460px] pr-1">
          {filteredMessages.map((msg) => {
            const isAi = msg.isAi;
            const isPendingApproval = msg.postType === 'pending_approval';
            const isDiscussion = msg.postType === 'for_discussion';
            const isSenderFounder = msg.senderRole === 'founder';

            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3.5 p-4 rounded-2xl transition border bg-white ${
                  isPendingApproval
                    ? 'border-amber-200 shadow-sm'
                    : isSenderFounder
                    ? 'border-slate-300 shadow-sm'
                    : 'border-slate-200/80'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    isSenderFounder
                      ? 'bg-[#0f172a] text-white'
                      : isAi
                      ? 'bg-[#eff6ff] text-[#1e40af] border border-blue-200 font-mono'
                      : 'bg-[#f1f5f9] text-[#0f172a] border border-slate-200'
                  }`}
                >
                  {isAi ? 'AI' : getSenderInitials(msg.senderName)}
                </div>

                <div className="flex-1 space-y-1.5 min-w-0">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-[#0f172a] flex items-center gap-1.5">
                        {msg.senderName}
                        {isSenderFounder && (
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full font-bold bg-[#f1f5f9] text-[#0f172a] border border-slate-200 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Co-Founder</span>
                          </span>
                        )}
                        {isAi && (
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#eff6ff] text-[#1e40af] border border-blue-200 font-mono font-bold">
                            AI AGENT
                          </span>
                        )}
                        {!isAi && !isSenderFounder && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#f1f5f9] text-[#64748b] font-mono uppercase">
                            {msg.senderRole}
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] font-mono text-[#64748b]">{msg.timestamp}</span>
                    </div>

                    {isPendingApproval && (
                      <span
                        className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold border ${
                          msg.approvalStatus === 'approved'
                            ? 'bg-[#ecfdf5] text-[#065f46] border-emerald-200'
                            : msg.approvalStatus === 'revision_requested'
                            ? 'bg-[#fff1f2] text-[#9f1239] border-rose-200'
                            : 'bg-[#fffbeb] text-[#92400e] border-amber-200'
                        }`}
                      >
                        {msg.approvalStatus === 'approved'
                          ? `Approved by ${msg.approvedBy || 'Founder'}`
                          : msg.approvalStatus === 'revision_requested'
                          ? 'Revision Requested'
                          : 'Pending Founder Approval'}
                      </span>
                    )}

                    {isDiscussion && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-medium bg-[#eff6ff] text-[#1e40af] border border-blue-200">
                        For Team Discussion
                      </span>
                    )}
                  </div>

                  <div className="text-xs leading-relaxed font-sans whitespace-pre-line text-[#475569]">
                    {msg.text}
                  </div>

                  {msg.deliverableFile && (
                    <div className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-200/80 flex items-center justify-between gap-3 mt-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#0f172a] shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#0f172a] truncate">{msg.deliverableFile.name}</div>
                          <div className="text-[10px] text-[#64748b] font-mono">
                            {msg.deliverableFile.size} • {msg.deliverableFile.type}
                          </div>
                        </div>
                      </div>

                      {safeHref(msg.deliverableFile.url) && (
                        <a
                          href={safeHref(msg.deliverableFile.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#f1f5f9] text-[#0f172a] text-[11px] font-mono flex items-center gap-1 transition border border-slate-200 shrink-0"
                        >
                          <span>Download</span>
                          <ExternalLink className="w-3 h-3 text-[#64748b]" />
                        </a>
                      )}
                    </div>
                  )}

                  {isPendingApproval && (
                    <div className="mt-2.5 p-3 rounded-xl bg-[#f8fafc] border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-[#64748b]">Review Gate:</span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border ${
                            msg.approvalStatus === 'approved'
                              ? 'bg-[#ecfdf5] text-[#065f46] border-emerald-200'
                              : msg.approvalStatus === 'revision_requested'
                              ? 'bg-[#fff1f2] text-[#9f1239] border-rose-200'
                              : 'bg-[#fffbeb] text-[#92400e] border-amber-200'
                          }`}
                        >
                          {msg.approvalStatus === 'approved'
                            ? `Approved by ${msg.approvedBy || 'Founder'}`
                            : msg.approvalStatus === 'revision_requested'
                            ? `Revision Requested by ${msg.approvedBy || 'Founder'}`
                            : 'Pending Executive Review'}
                        </span>
                      </div>

                      {isFounder && msg.approvalStatus === 'pending' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleApproval(msg.id, 'approved')}
                            className="px-3 py-1.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve Deliverable</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleApproval(msg.id, 'revision_requested')}
                            className="px-3 py-1.5 rounded-xl bg-[#fff1f2] hover:bg-rose-100 text-[#9f1239] border border-rose-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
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

          {filteredMessages.length === 0 && (
            <div className="py-12 text-center text-xs text-[#64748b] bg-white rounded-2xl border border-dashed border-slate-200">
              No messages in #{currentChannelInfo.id} yet. Start the thread below.
            </div>
          )}

          {isAiThinking && (
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 text-xs text-[#475569] animate-pulse">
              <Brain className="w-4 h-4 text-[#0f172a] animate-spin" />
              <span>astrixx is processing...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Composer */}
        <div className="pt-3 border-t border-slate-200/80 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-xs text-[#64748b] font-medium px-1">
              <span>Posting as:</span>
              <span className="text-[#0f172a] font-bold">{currentUser.name}</span>
              <span className="font-mono text-[10px] text-[#64748b]">({currentUser.employeeId})</span>
            </div>

            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 text-[11px]">
              <button
                type="button"
                onClick={() => setPostType('standard')}
                className={`px-2.5 py-1 rounded-lg transition font-medium cursor-pointer ${
                  postType === 'standard' ? 'bg-[#0f172a] text-white font-bold shadow-sm' : 'text-[#475569] hover:text-[#0f172a]'
                }`}
              >
                Message
              </button>
              <button
                type="button"
                onClick={() => setPostType('pending_approval')}
                className={`px-2.5 py-1 rounded-lg transition font-medium cursor-pointer ${
                  postType === 'pending_approval' ? 'bg-[#fffbeb] text-[#92400e] border border-amber-200 font-bold' : 'text-[#475569] hover:text-[#0f172a]'
                }`}
              >
                For Approval
              </button>
              <button
                type="button"
                onClick={() => setPostType('for_discussion')}
                className={`px-2.5 py-1 rounded-lg transition font-medium cursor-pointer ${
                  postType === 'for_discussion' ? 'bg-[#eff6ff] text-[#1e40af] border border-blue-200 font-bold' : 'text-[#475569] hover:text-[#0f172a]'
                }`}
              >
                Discussion
              </button>
            </div>
          </div>

          {attachedFile && (
            <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0f172a]" />
                <span className="text-[#0f172a] font-medium">{attachedFile.name}</span>
                <span className="text-[10px] text-[#64748b] font-mono">({attachedFile.size})</span>
              </div>
              <button
                type="button"
                onClick={() => setAttachedFile(null)}
                className="text-[#64748b] hover:text-[#9f1239] text-xs font-mono cursor-pointer"
              >
                Remove
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.xlsx"
            onChange={(e) => void handleFileSelected(e)}
            className="hidden"
          />

          <form onSubmit={(e) => void handleSend(e)} className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Write message to ${currentChannelInfo.name} (tag @astrixx for AI)...`}
                className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-[#0f172a] placeholder-[#64748b] text-xs focus:outline-none focus:border-[#0f172a] transition pr-28 font-sans"
              />

              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="p-1.5 rounded-xl bg-[#f1f5f9] hover:bg-slate-200 text-[#475569] hover:text-[#0f172a] transition cursor-pointer disabled:opacity-50"
                  title="Upload deliverable file (PDF, PNG, JPEG, WEBP, TXT, CSV, XLSX <= 1.5MB)"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setInput((prev) => (prev ? `${prev} @astrixx ` : '@astrixx '))}
                  className="px-2 py-0.5 rounded-full bg-[#f1f5f9] text-[#0f172a] border border-slate-200 text-[10px] font-mono font-bold hover:bg-slate-200 transition cursor-pointer"
                  title="Tag astrixx AI"
                >
                  @astrixx
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSending || isUploading}
              className="p-3 rounded-2xl bg-[#0f172a] hover:bg-slate-800 text-white font-bold shadow-sm transition shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
