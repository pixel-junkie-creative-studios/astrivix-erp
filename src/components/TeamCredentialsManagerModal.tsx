'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  KeyRound,
  Shield,
  Eye,
  EyeOff,
  Copy,
  Check,
  CheckCircle2,
  X,
  Lock,
  UserCheck,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

interface TeamCredentialsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TeamCredentialsManagerModal: React.FC<TeamCredentialsManagerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { users, updateUserPassword, currentUser } = useErp();

  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [editingPasswords, setEditingPasswords] = useState<Record<string, string>>({});
  const [copiedUserId, setCopiedUserId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleVisibility = (userId: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [userId]: !prev[userId] }));
  };

  const handlePasswordInputChange = (userId: string, val: string) => {
    setEditingPasswords((prev) => ({ ...prev, [userId]: val }));
  };

  const handleSavePassword = (userId: string, userName: string) => {
    const newPass = editingPasswords[userId];
    if (!newPass || !newPass.trim()) return;

    updateUserPassword(userId, newPass.trim());
    setSavedNotice(`Password updated successfully for ${userName}.`);
    setEditingPasswords((prev) => {
      const copy = { ...prev };
      delete copy[userId];
      return copy;
    });

    setTimeout(() => setSavedNotice(null), 3000);
  };

  const handleCopyCredentials = (user: (typeof users)[0]) => {
    const currentPass = user.password || `astrivix@${user.employeeId}`;
    const textToCopy = `Astrivix Workspace Login Credentials
Name: ${user.name}
Employee ID: ${user.employeeId}
Corporate Email: ${user.customEmail || user.email}
Password: ${currentPass}
Portal: http://localhost:3000`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedUserId(user.id);
    setTimeout(() => setCopiedUserId(null), 2500);
  };

  // Only display the 5 Client Acquisition Team members
  const teamMembers = users.filter((u) =>
    ['user-founder', 'user-akshay', 'user-romy', 'user-binil', 'user-jithin'].includes(u.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#11121d] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-white font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#141624]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lime-400/10 text-lime-400 flex items-center justify-center font-bold">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">
                  Team Credentials &amp; Access Manager
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-lime-400/10 text-lime-400 border border-lime-400/30 font-bold">
                  Co-Founders Exclusive
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                View, reset, and distribute login credentials for the Client Acquisition Team
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toast Notification */}
        {savedNotice && (
          <div className="mx-6 mt-4 p-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono rounded-xl flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Member Credentials List */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {teamMembers.map((member) => {
            const currentPass = member.password || `astrivix@${member.employeeId}`;
            const isVisible = !!visiblePasswords[member.id];
            const isEditing = editingPasswords[member.id] !== undefined;
            const isCopied = copiedUserId === member.id;

            return (
              <div
                key={member.id}
                className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3 hover:border-white/10 transition"
              >
                {/* User Top Metas */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-zinc-200 flex items-center justify-center font-bold text-xs">
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{member.name}</span>
                        <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-white/5 text-zinc-300 border border-white/10">
                          ID: {member.employeeId}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-400 font-mono">
                        {member.customEmail || member.email} • {member.designation}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopyCredentials(member)}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white text-xs font-mono flex items-center gap-1.5 border border-white/5 transition"
                    title="Copy onboarding login credentials packet"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300 font-bold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Copy Login Info</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Password Display & Edit Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/5 text-xs">
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    <span className="text-zinc-400">Password:</span>

                    {isEditing ? (
                      <input
                        type="text"
                        value={editingPasswords[member.id]}
                        onChange={(e) => handlePasswordInputChange(member.id, e.target.value)}
                        placeholder="Enter new password"
                        className="px-2.5 py-1 rounded-lg bg-black/50 border border-lime-400/50 text-white font-mono text-xs focus:outline-none"
                      />
                    ) : (
                      <span className="font-mono bg-black/40 px-2.5 py-1 rounded-lg border border-white/5 text-lime-300 tracking-wider">
                        {isVisible ? currentPass : '••••••••••••'}
                      </span>
                    )}

                    {!isEditing && (
                      <button
                        onClick={() => toggleVisibility(member.id)}
                        className="p-1 text-zinc-400 hover:text-white"
                        title={isVisible ? 'Hide password' : 'Show password'}
                      >
                        {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>

                  {/* Actions: Edit / Save / Cancel */}
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => {
                            setEditingPasswords((prev) => {
                              const copy = { ...prev };
                              delete copy[member.id];
                              return copy;
                            });
                          }}
                          className="px-2.5 py-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 font-medium"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSavePassword(member.id, member.name)}
                          className="px-3 py-1 rounded-lg bg-lime-400 hover:bg-lime-500 text-black font-bold flex items-center gap-1 shadow-sm"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save Password</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handlePasswordInputChange(member.id, currentPass)}
                        className="text-xs text-lime-400 hover:text-lime-300 font-semibold"
                      >
                        Change Password
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/10 bg-[#141624] text-xs text-zinc-400">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <Shield className="w-3.5 h-3.5 text-lime-400" />
            <span>Passkeys stored locally in verified workspace session</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
