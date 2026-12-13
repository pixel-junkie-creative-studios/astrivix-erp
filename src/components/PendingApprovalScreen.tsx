'use client';

import React from 'react';
import { useErp } from '@/lib/store';
import { AVAILABLE_AVATARS, FOUNDER_CONFIG } from '@/lib/constants';
import {
  Shield,
  Clock,
  ArrowRight,
  RefreshCw,
  Lock,
} from 'lucide-react';

export const PendingApprovalScreen: React.FC = () => {
  const { currentUser, approvalRequests, switchUser } = useErp();

  const currentAvatar = AVAILABLE_AVATARS.find((a) => a.id === currentUser.avatarIcon) || AVAILABLE_AVATARS[0];
  const pendingReq = approvalRequests.find(
    (r) => r.userId === currentUser.id || r.applicantEmail === currentUser.email
  );

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4 font-sans">
      <div className="relative w-full max-w-xl rounded-[28px] bg-[#14171f] border border-white/[0.08] p-8 shadow-2xl">
        <div className="text-center space-y-6">
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#a3e635]/15 border border-[#a3e635]/30 text-[#a3e635] text-xs font-mono font-bold">
            <Lock className="w-3.5 h-3.5" />
            <span>PENDING FOUNDER APPROVAL</span>
          </div>

          {/* Profile Card */}
          <div className="flex flex-col items-center justify-center pt-2">
            <div className="w-16 h-16 rounded-full bg-[#1e2330] border-2 border-[#a3e635]/40 flex items-center justify-center text-sm font-bold text-[#a3e635] font-mono shadow-inner">
              {currentUser.name ? currentUser.name.replace(/\[\d+\]/g, '').trim().split(/\s+/).map((n) => n[0]).slice(0, 2).join('').toUpperCase() : currentAvatar.symbol}
            </div>

            <h2 className="text-lg font-bold text-white mt-3 tracking-tight">
              {currentUser.name}
            </h2>
            <div className="flex items-center gap-2 mt-1 font-mono text-xs text-[#848e9f]">
              <span>{currentUser.email}</span>
              <span>•</span>
              <span className="text-[#a3e635] uppercase font-bold">
                Requested Role: {currentUser.role}
              </span>
            </div>
          </div>

          {/* Status Notice */}
          <div className="p-5 rounded-2xl bg-[#0b0d11] border border-white/[0.06] text-left text-xs space-y-3 font-mono">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-[#a3e635]/15 text-[#a3e635] flex items-center justify-center shrink-0 mt-0.5">
                <Shield className="w-3.5 h-3.5" />
              </div>
              <div className="space-y-1">
                <div className="font-bold text-white">
                  Waiting for Approval
                </div>
                <p className="text-[#cbd5e1] leading-relaxed text-xs font-sans">
                  Your request has been received. Founder <strong className="text-white">{FOUNDER_CONFIG.name}</strong> ({FOUNDER_CONFIG.email}) will review and approve your account.
                </p>
              </div>
            </div>

            {/* Notification Audit Log */}
            <div className="p-3 rounded-xl bg-[#14171f] border border-white/[0.05] text-[11px] text-[#848e9f] space-y-1 font-mono">
              <div><span className="text-[#545c6b]">Sent To:</span> {FOUNDER_CONFIG.email} ({FOUNDER_CONFIG.name})</div>
              <div><span className="text-[#545c6b]">Role:</span> {currentUser.name} ({currentUser.role.toUpperCase()})</div>
              <div><span className="text-[#545c6b]">Status:</span> Awaiting Founder Review</div>
            </div>
          </div>

          {/* Action to switch to founder in demo */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 font-mono text-xs">
            <button
              onClick={() => switchUser('user-founder')}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#a3e635] hover:bg-[#bef264] text-black font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-[#a3e635]/20"
            >
              <span>Switch to Founder to Approve</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto px-4 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-[#cbd5e1] hover:text-white border border-white/[0.08] transition flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Status</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
