'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  Lock,
  User,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  KeyRound,
  Sparkles,
  Info,
  CheckCircle2,
  Building2,
  Briefcase,
  Layers,
  LineChart,
  Users,
} from 'lucide-react';

export const AstrivixLoginPortal: React.FC = () => {
  const { loginWithCredentials, loginWithGoogle, selectedTeam, setSelectedTeam } = useErp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // 3 Teams
  const TEAMS = [
    {
      id: 'client_acquisition',
      name: 'Client Acquisition Team',
      desc: 'Led by Akshay Kamal (BDM) & Romy Roy (Operations Manager)',
      status: 'Active Workspace',
      active: true,
      icon: Users,
    },
    {
      id: 'finance_audit',
      name: 'Finance & Audit Team',
      desc: 'Corporate treasury, invoicing audits, and ledger books',
      status: 'Coming Soon',
      active: false,
      icon: LineChart,
    },
    {
      id: 'business_consultation',
      name: 'Business Consultation Team',
      desc: 'Enterprise consulting, advisory decks, and M&A advisory',
      status: 'Coming Soon',
      active: false,
      icon: Briefcase,
    },
  ];

  const handleSelectTeam = (teamId: string) => {
    if (teamId === 'client_acquisition') {
      setSelectedTeam(teamId as any);
      setErrorMsg(null);
    } else {
      setErrorMsg('This team workspace is currently in provisioning. Please select Client Acquisition Team.');
    }
  };

  const handleJithinGoogleLogin = () => {
    loginWithGoogle('jithin.dme@astrivix.in', 'Jithin Raj V P');
  };

  const handleFounderGoogleLogin = (founderRole: 'romy' | 'akshay' = 'romy') => {
    const targetUserId = founderRole === 'romy' ? 'user-romy' : 'user-akshay';
    loginWithGoogle('pixeljunkiestudios.in@gmail.com', 'Founders Login', targetUserId);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!identifier.trim() || !password.trim()) {
      setErrorMsg('Please enter your Employee ID / Email and Password.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const result = loginWithCredentials(identifier, password);
      if (!result.success) {
        setErrorMsg(result.message || 'Authentication failed. Please verify your credentials.');
        setIsSubmitting(false);
      }
    }, 300);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#000000] text-white relative font-sans">
      <div className="relative w-full max-w-lg">
        {/* Main Login Card */}
        <div className="relative rounded-[32px] bg-[#0d0f17] border border-white/10 p-8 shadow-2xl space-y-6">

          {/* Header & Logo */}
          <div className="flex flex-col items-center text-center space-y-3">
            <img
              src="/astrivixwhitetransprnts.png"
              alt="Astrivix Corp."
              className="h-14 w-auto object-contain transition-transform duration-300 hover:scale-105"
            />

            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-white">Astrivix Corp.</h1>
              <p className="text-xs text-zinc-400 font-mono">
                Private Workspace Portal · Select Your Team
              </p>
            </div>
          </div>

          {/* STEP 1: SELECT YOUR TEAM (3 TEAMS) */}
          <div className="space-y-2.5">
            <label className="text-[11px] font-mono text-zinc-400 block font-semibold uppercase tracking-wider">
              1. Choose Workspace Department
            </label>

            <div className="grid grid-cols-1 gap-2">
              {TEAMS.map((team) => {
                const Icon = team.icon;
                const isSelected = selectedTeam === team.id;
                return (
                  <div
                    key={team.id}
                    onClick={() => handleSelectTeam(team.id)}
                    className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-white/10 border-white/30 text-white shadow-md'
                        : team.active
                        ? 'bg-black/40 border-white/5 hover:border-white/20 text-zinc-300'
                        : 'bg-black/20 border-white/5 opacity-60 text-zinc-500'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-white text-black' : 'bg-white/5 text-zinc-400'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-2">
                          <span>{team.name}</span>
                          {team.active && (
                            <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-zinc-400 font-mono line-clamp-1">{team.desc}</div>
                      </div>
                    </div>

                    <div className="w-4 h-4 rounded-full border border-white/20 flex items-center justify-center shrink-0">
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 2: INSTANT GOOGLE 1-CLICK SIGN-IN */}
          <div className="space-y-2.5 pt-1">
            <label className="text-[11px] font-mono text-zinc-400 block font-semibold uppercase tracking-wider">
              2. 1-Click Google Sign-In (No Passwords Required)
            </label>

            {/* Google Login as Jithin */}
            <button
              type="button"
              onClick={handleJithinGoogleLogin}
              className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-neutral-100 text-black font-semibold text-xs flex items-center justify-between transition shadow-md cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <div className="text-left">
                  <div className="font-bold">Sign in as Jithin Raj V P</div>
                  <div className="text-[10px] text-zinc-500 font-mono">jithin.dme@astrivix.in</div>
                </div>
              </div>
              <span className="text-[11px] font-mono text-emerald-600 font-bold group-hover:translate-x-1 transition">
                Enter →
              </span>
            </button>

            {/* Google Login as Founders (pixeljunkiestudios.in@gmail.com) */}
            <div className="p-3 rounded-2xl bg-black/60 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                <div className="flex items-center gap-2 text-white font-bold">
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Founders Login (pixeljunkiestudios.in@gmail.com)</span>
                </div>
                <span className="text-[10px] text-zinc-500 font-mono">Select Profile:</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleFounderGoogleLogin('romy')}
                  className="py-2.5 px-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-black font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <span>Enter as Romy (Ops)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleFounderGoogleLogin('akshay')}
                  className="py-2.5 px-3 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <span>Enter as Akshay (BDM)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Always Remember Me Toggle */}
          <div className="flex items-center gap-2.5 pt-1 text-xs font-mono text-zinc-400">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded bg-black/60 border border-white/20 text-emerald-500 focus:ring-0 cursor-pointer"
            />
            <label htmlFor="rememberMe" className="cursor-pointer select-none">
              Always keep me logged in on this browser (Never ask again)
            </label>
          </div>

          {/* Footer note */}
          <div className="pt-2 border-t border-white/[0.06] text-center">
            <span className="text-[11px] text-zinc-500 font-mono flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Astrivix Client Acquisition Team · Data Persisted Locally</span>
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};
