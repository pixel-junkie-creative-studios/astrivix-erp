'use client';

import React, { useState } from 'react';
import { useErp, type WorkspaceTeamId } from '@/lib/store';
import { AstrivixMark } from '@/components/brand/AstrivixMark';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Eye,
  EyeOff,
  LineChart,
  Lock,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';

interface TeamOption {
  id: WorkspaceTeamId;
  name: string;
  desc: string;
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

const TEAMS: TeamOption[] = [
  {
    id: 'client_acquisition',
    name: 'Client Acquisition Team',
    desc: 'Operations (007), Growth (003) & Marketing Execution Workspace',
    active: true,
    icon: Users,
  },
  {
    id: 'finance_audit',
    name: 'Finance & Audit Team',
    desc: 'Corporate treasury, invoicing audits, and ledger books',
    active: false,
    icon: LineChart,
  },
  {
    id: 'business_consultation',
    name: 'Business Consultation Team',
    desc: 'Enterprise consulting, advisory decks, and strategic operations',
    active: false,
    icon: Briefcase,
  },
];

export const AstrivixLoginPortal: React.FC = () => {
  const { loginWithCredentials, selectedTeam, setSelectedTeam } = useErp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelectTeam = (teamId: WorkspaceTeamId, active: boolean) => {
    if (active) {
      setSelectedTeam(teamId);
      setErrorMsg(null);
    } else {
      setErrorMsg(
        'This department workspace is currently provisioning. Select Client Acquisition Team to sign in.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedId = identifier.trim();
    if (!trimmedId || !password) {
      setErrorMsg('Please enter both your Employee ID (or corporate email) and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await loginWithCredentials(trimmedId, password);
      if (!result.ok) {
        setErrorMsg(result.error || 'Authentication failed. Verify your credentials and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-[#eaedf2] text-[#0f172a] font-sans">
      <div className="w-full max-w-lg">
        <div className="rounded-[28px] bg-[#ffffff] border border-slate-900/[0.08] shadow-[0_20px_60px_rgba(15,23,42,0.06)] overflow-hidden">
          {/* Architectural Obsidian Header */}
          <div className="bg-[#0f172a] px-7 py-6 flex items-center justify-between gap-4">
            <AstrivixMark
              variant="lockup"
              tone="obsidian"
              size={40}
              descriptor="PRIVATE ERP WORKSPACE"
            />
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-[10px] font-mono font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              D1 Auth
            </span>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Step 1: Workspace Department */}
            <div className="space-y-2.5">
              <label className="text-[11px] font-mono text-[#64748b] block font-semibold uppercase tracking-wider">
                1. Workspace Department
              </label>

              <div className="grid grid-cols-1 gap-2">
                {TEAMS.map((team) => {
                  const Icon = team.icon;
                  const isSelected = selectedTeam === team.id;
                  return (
                    <button
                      type="button"
                      key={team.id}
                      onClick={() => handleSelectTeam(team.id, team.active)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-[#f8fafc] border-[#0f172a] text-[#0f172a] shadow-sm'
                          : team.active
                          ? 'bg-[#ffffff] border-slate-900/[0.08] hover:border-slate-900/20 text-[#475569]'
                          : 'bg-[#f8fafc] border-slate-900/[0.06] opacity-65 text-[#64748b]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#0f172a] text-white'
                              : 'bg-[#f1f5f9] text-[#475569]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0f172a] flex items-center gap-2">
                            <span className="truncate">{team.name}</span>
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                                team.active ? 'badge-emerald' : 'soft-pill-badge'
                              }`}
                            >
                              {team.active ? 'Active' : 'Provisioning'}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#64748b] truncate mt-0.5">
                            {team.desc}
                          </div>
                        </div>
                      </div>

                      <div className="w-4 h-4 rounded-full border border-slate-900/25 flex items-center justify-center shrink-0 ml-2">
                        {isSelected && <div className="w-2 h-2 rounded-full bg-[#0f172a]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Error Alert */}
            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-2xl badge-rose text-xs flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {/* Step 2: Credential Sign-In */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="text-[11px] font-mono text-[#64748b] font-semibold uppercase tracking-wider">
                2. Credential Sign-In
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="astrivix-identifier"
                  className="text-xs font-semibold text-[#475569] block"
                >
                  Employee ID or Corporate Email
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-[#64748b] absolute left-3.5 pointer-events-none" />
                  <input
                    id="astrivix-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g., 007, AST-001, or name@astrivix.in"
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.12] text-sm text-[#0f172a] placeholder-[#64748b]/70 focus:outline-none focus:border-[#0f172a] focus:bg-[#ffffff] transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="astrivix-password"
                  className="text-xs font-semibold text-[#475569] block"
                >
                  Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-[#64748b] absolute left-3.5 pointer-events-none" />
                  <input
                    id="astrivix-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter workspace password"
                    className="w-full pl-10 pr-11 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-900/[0.12] text-sm text-[#0f172a] placeholder-[#64748b]/70 focus:outline-none focus:border-[#0f172a] focus:bg-[#ffffff] transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 p-1 text-[#64748b] hover:text-[#0f172a] transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn-black-pill py-3 text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <span>{isSubmitting ? 'Authenticating Session...' : 'Sign In to Workspace'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-3 border-t border-slate-900/[0.08] flex items-center justify-between text-[11px] text-[#64748b] font-mono">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#065f46]" />
                <span>HttpOnly Session Security</span>
              </span>
              <span>Astrivix Corp.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
