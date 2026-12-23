'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { FOUNDER_CONFIG } from '@/lib/constants';
import { AstrivixMark } from '@/components/brand/AstrivixMark';
import { Lock, LogOut, RefreshCw, Shield } from 'lucide-react';

export const PendingApprovalScreen: React.FC = () => {
  const { currentUser, logout } = useErp();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const initials = (currentUser.name || 'AX')
    .replace(/\[\d+\]/g, '')
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const isRejected = currentUser.status === 'rejected';

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.location.reload();
  };

  return (
    <div className="min-h-screen w-full bg-[#eaedf2] text-[#0f172a] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-xl rounded-[28px] bg-[#ffffff] border border-slate-900/[0.08] p-8 shadow-[0_20px_60px_rgba(15,23,42,0.06)] space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-900/[0.08]">
          <AstrivixMark variant="lockup" tone="ceramic" size={32} />
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase ${
              isRejected ? 'badge-rose' : 'badge-amber'
            }`}
          >
            <Lock className="w-3 h-3" />
            <span>{isRejected ? 'ACCESS DECLINED' : 'PENDING FOUNDER APPROVAL'}</span>
          </span>
        </div>

        <div className="flex flex-col items-center text-center pt-1">
          <div className="w-16 h-16 rounded-full bg-[#0f172a] text-white flex items-center justify-center text-base font-bold font-mono shadow-sm">
            {initials || 'AX'}
          </div>
          <h2 className="text-lg font-extrabold text-[#0f172a] mt-3 tracking-tight">
            {currentUser.name || 'Workspace Member'}
          </h2>
          <div className="flex items-center gap-2 mt-1 font-mono text-xs text-[#64748b] flex-wrap justify-center">
            <span>{currentUser.email || currentUser.employeeId}</span>
            <span>•</span>
            <span className="text-[#0f172a] uppercase font-bold">
              Role: {currentUser.role}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.08] text-left text-xs space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#0f172a] text-white flex items-center justify-center shrink-0 mt-0.5">
              <Shield className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <div className="font-bold text-[#0f172a]">
                {isRejected ? 'Account Access Suspended' : 'Awaiting Executive Authorization'}
              </div>
              <p className="text-[#475569] leading-relaxed">
                {isRejected
                  ? `Your workspace account is currently declined. Contact ${FOUNDER_CONFIG.name} (${FOUNDER_CONFIG.email}) for access updates.`
                  : `Your account is registered and awaiting Founder approval from ${FOUNDER_CONFIG.name} (${FOUNDER_CONFIG.email}). Workspace telemetry remains locked until approved.`}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#ffffff] border border-slate-900/[0.08] text-[11px] text-[#475569] space-y-1 font-mono">
            <div>
              <span className="text-[#64748b]">Employee ID:</span>{' '}
              <strong className="text-[#0f172a]">{currentUser.employeeId || 'Pending'}</strong>
            </div>
            <div>
              <span className="text-[#64748b]">Approver Desk:</span> {FOUNDER_CONFIG.email}
            </div>
            <div>
              <span className="text-[#64748b]">Account Status:</span>{' '}
              <span className="uppercase font-bold text-[#0f172a]">
                {currentUser.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="w-full sm:w-auto btn-black-pill px-5 py-2.5 flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Status</span>
          </button>

          <button
            type="button"
            onClick={() => void logout()}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#f1f5f9] hover:bg-slate-200 text-[#0f172a] border border-slate-900/[0.08] font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
