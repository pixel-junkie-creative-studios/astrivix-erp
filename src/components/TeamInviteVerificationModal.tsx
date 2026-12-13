'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { FOUNDER_CONFIG } from '@/lib/constants';
import {
  X,
  Mail,
  ShieldCheck,
  UserCheck,
  Send,
  Copy,
  Check,
  Upload,
  Sparkles,
  ExternalLink,
  IdCard,
  QrCode,
  Users,
} from 'lucide-react';

interface TeamInviteVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TeamInviteVerificationModal: React.FC<TeamInviteVerificationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { users, invites, sendTeamInvite, verifyUserHolder } = useErp();

  const [activeTab, setActiveTab] = useState<'team' | 'verify' | 'invite_new'>('team');
  const [selectedMemberEmail, setSelectedMemberEmail] = useState<string>('jithin.dme@astrivix.in');
  const [verificationInput, setVerificationInput] = useState('');
  const [verificationResult, setVerificationResult] = useState<{
    success: boolean;
    message: string;
    employeeId?: string;
    customEmail?: string;
  } | null>(null);

  // New Invite form state
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'bdm' | 'operations' | 'marketer' | 'developer'>('bdm');
  const [newMemberDesignation, setNewMemberDesignation] = useState('');
  const [newMemberEmpId, setNewMemberEmpId] = useState('');

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [inviteSentNotification, setInviteSentNotification] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopyLink = (code: string, link: string) => {
    navigator.clipboard.writeText(link);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleSendInviteToMember = (user: typeof users[0]) => {
    const invite = sendTeamInvite({
      name: user.name,
      email: user.email,
      role: user.role,
      designation: user.designation,
      employeeId: user.employeeId,
    });
    setInviteSentNotification(`Invitation and custom email dispatch simulated for ${user.name} (${user.employeeId})`);
    setTimeout(() => setInviteSentNotification(null), 3500);
  };

  const handleVerifyHolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationInput.trim()) return;

    const res = verifyUserHolder(verificationInput);
    setVerificationResult(res);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        // Extract first email or identifier
        const emails = text.match(/[\w.-]+@[\w.-]+\.\w+/g);
        if (emails && emails.length > 0) {
          setVerificationInput(emails[0]);
          const res = verifyUserHolder(emails[0]);
          setVerificationResult(res);
        } else {
          setVerificationResult({
            success: false,
            message: 'No valid email address found in the uploaded file.',
          });
        }
      }
    };
    reader.readAsText(file);
  };

  const handleCreateNewInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName || !newMemberEmail) return;

    const invite = sendTeamInvite({
      name: newMemberName,
      email: newMemberEmail,
      role: newMemberRole,
      designation: newMemberDesignation || 'Client Specialist',
      employeeId: newMemberEmpId || undefined,
    });

    setInviteSentNotification(`Created invite for ${invite.name} with Employee ID ${invite.employeeId} and email ${invite.email}`);
    setNewMemberName('');
    setNewMemberEmail('');
    setNewMemberDesignation('');
    setNewMemberEmpId('');
    setTimeout(() => setInviteSentNotification(null), 3500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in font-sans">
      <div className="relative w-full max-w-3xl rounded-[28px] bg-[#14171f] border border-white/[0.12] p-6 md:p-8 shadow-2xl text-white max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-white/[0.04] text-[#848e9f] hover:text-white hover:bg-white/[0.08] transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-[#a3e635] flex items-center justify-center text-black font-extrabold shadow-lg shadow-[#a3e635]/20">
            AX
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold tracking-tight">Team Members & Invites</h2>
              <span className="text-[10px] font-mono uppercase text-[#a3e635] bg-[#a3e635]/15 border border-[#a3e635]/30 px-2 py-0.5 rounded-full font-bold">
                5 Members
              </span>
            </div>
            <p className="text-xs text-[#848e9f] font-mono mt-0.5">
              Astrivix Corp Team • astrivix.in
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mb-6 border-b border-white/[0.08] pb-3 text-xs font-mono">
          <button
            onClick={() => setActiveTab('team')}
            className={`px-4 py-2 rounded-full transition font-bold flex items-center gap-1.5 ${
              activeTab === 'team'
                ? 'bg-[#a3e635] text-black shadow-md'
                : 'text-[#848e9f] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Team Roster & Links</span>
          </button>
          <button
            onClick={() => setActiveTab('verify')}
            className={`px-4 py-2 rounded-full transition font-bold flex items-center gap-1.5 ${
              activeTab === 'verify'
                ? 'bg-[#a3e635] text-black shadow-md'
                : 'text-[#848e9f] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verify Employee Email</span>
          </button>
          <button
            onClick={() => setActiveTab('invite_new')}
            className={`px-4 py-2 rounded-full transition font-bold flex items-center gap-1.5 ${
              activeTab === 'invite_new'
                ? 'bg-[#a3e635] text-black shadow-md'
                : 'text-[#848e9f] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Invite New Member</span>
          </button>
        </div>

        {/* Notification Toast */}
        {inviteSentNotification && (
          <div className="mb-4 p-3 rounded-2xl bg-[#a3e635]/15 border border-[#a3e635]/30 text-[#a3e635] text-xs font-mono flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{inviteSentNotification}</span>
          </div>
        )}

        {/* TAB 1: The 5 Core Team Members */}
        {activeTab === 'team' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[#848e9f] font-mono px-1">
              <span>Astrivix Corp Registered Staff Registry</span>
              <span>All 5 Assigned Official Employee IDs</span>
            </div>

            <div className="space-y-3">
              {users.map((member) => {
                const invite = invites.find((i) => i.employeeId === member.employeeId);
                const inviteCode = invite ? invite.inviteCode : `AX-${member.employeeId}-${member.name.split(' ')[0].toUpperCase()}`;
                const inviteLink = invite ? invite.inviteLink : `https://astrivix.in/verify?code=${inviteCode}`;
                const isCopied = copiedCode === inviteCode;

                return (
                  <div
                    key={member.id}
                    className="p-4 rounded-2xl bg-[#0b0d11] border border-white/[0.08] hover:border-white/[0.18] transition flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/[0.08] flex flex-col items-center justify-center text-center">
                        <span className="text-[10px] font-mono text-[#a3e635] font-extrabold uppercase">
                          ID
                        </span>
                        <span className="text-sm font-mono font-extrabold text-white">
                          {member.employeeId}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-white text-sm">{member.name}</span>
                          <span className="text-[9px] font-mono text-[#a3e635] bg-[#a3e635]/15 border border-[#a3e635]/30 px-2 py-0.2 rounded-full font-bold">
                            {member.role.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-xs text-[#848e9f] font-mono mt-0.5">
                          {member.designation}
                        </div>
                        <div className="text-[11px] text-[#cbd5e1] font-mono mt-0.5 flex items-center gap-2">
                          <span>{member.customEmail || member.email}</span>
                          <span className="text-white/20">•</span>
                          <span className="text-emerald-400 text-[10px]">Active & Verified</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleCopyLink(inviteCode, inviteLink)}
                        className="px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono transition flex items-center gap-1.5 text-[#cbd5e1]"
                        title="Copy official invite link"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-[#a3e635]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? 'Link Copied!' : 'Copy Link'}</span>
                      </button>

                      {member.role !== 'founder' && (
                        <button
                          onClick={() => handleSendInviteToMember(member)}
                          className="px-3.5 py-1.5 rounded-full bg-[#a3e635] hover:bg-[#bef264] text-black text-xs font-mono font-bold transition flex items-center gap-1.5 shadow-md shadow-[#a3e635]/20"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Dispatch Invite</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: Verify User Holder */}
        {activeTab === 'verify' && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-[#0b0d11] border border-white/[0.08] space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">Employee Identity & User Holder Verification</h3>
                <p className="text-xs text-[#848e9f] font-mono mt-0.5">
                  Upload an email address or paste a verification code. The system will issue or look up the official Astrivix Employee ID and corporate email.
                </p>
              </div>

              <form onSubmit={handleVerifyHolder} className="space-y-3 font-mono text-xs">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={verificationInput}
                    onChange={(e) => setVerificationInput(e.target.value)}
                    placeholder="Enter email (e.g. jithin.dme@astrivix.in or akshay.bde@astrivix.in)..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#14171f] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635] transition"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-black font-bold text-xs transition flex items-center gap-1.5 shadow-lg shadow-[#a3e635]/20"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify Holder</span>
                  </button>
                </div>
              </form>

              {/* Upload Dropzone */}
              <div className="p-4 rounded-xl border border-dashed border-white/[0.12] bg-[#14171f] text-center space-y-2">
                <Upload className="w-5 h-5 text-[#a3e635] mx-auto" />
                <div className="text-xs font-semibold text-white">Or Upload User Email File (.txt / .csv)</div>
                <p className="text-[11px] text-[#848e9f] font-mono">
                  Upload employee roster to automatically verify and assign official Employee IDs.
                </p>
                <label className="inline-block px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-[#cbd5e1] cursor-pointer transition">
                  <span>Choose File</span>
                  <input type="file" accept=".txt,.csv" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>

            {/* Verification Result Card */}
            {verificationResult && (
              <div
                className={`p-5 rounded-2xl border transition animate-in fade-in space-y-3 ${
                  verificationResult.success
                    ? 'bg-[#a3e635]/10 border-[#a3e635]/40 text-white'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#a3e635]" />
                    <span className="font-bold text-sm">
                      {verificationResult.success ? 'Identity Verified & Employee ID Granted' : 'Verification Issue'}
                    </span>
                  </div>
                  {verificationResult.employeeId && (
                    <span className="text-xs font-mono bg-[#a3e635] text-black px-2.5 py-0.5 rounded-full font-extrabold">
                      Employee ID: {verificationResult.employeeId}
                    </span>
                  )}
                </div>

                <p className="text-xs font-mono text-[#cbd5e1]">{verificationResult.message}</p>

                {verificationResult.customEmail && (
                  <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono">
                    <span className="text-[#848e9f]">Custom Mail ID:</span>
                    <span className="text-[#a3e635] font-bold">{verificationResult.customEmail}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Custom Invitation */}
        {activeTab === 'invite_new' && (
          <form onSubmit={handleCreateNewInvite} className="space-y-4 font-mono text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1 font-medium">Full Name</label>
                <input
                  type="text"
                  required
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="e.g. Jithin Raj V P"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635] transition"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1 font-medium">Personal / Work Email</label>
                <input
                  type="email"
                  required
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  placeholder="e.g. jithin@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635] transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1 font-medium">Department Role</label>
                <select
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635] transition"
                >
                  <option value="bdm">Business Development Manager (BDM)</option>
                  <option value="developer">Lead Developer & Systems</option>
                  <option value="operations">Operations & Client Acquisition</option>
                  <option value="marketer">Digital Marketing Executive</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1 font-medium">Designation Title</label>
                <input
                  type="text"
                  value={newMemberDesignation}
                  onChange={(e) => setNewMemberDesignation(e.target.value)}
                  placeholder="e.g. Digital Marketing Executive"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635] transition"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1 font-medium">Employee ID (Optional)</label>
                <input
                  type="text"
                  value={newMemberEmpId}
                  onChange={(e) => setNewMemberEmpId(e.target.value)}
                  placeholder="e.g. 008"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635] transition"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-black font-extrabold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-[#a3e635]/20 mt-2"
            >
              <Send className="w-4 h-4" />
              <span>Issue Official Astrivix Employee ID & Send Invite</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
