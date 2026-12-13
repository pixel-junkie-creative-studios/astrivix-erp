'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { AVAILABLE_AVATARS, FOUNDER_CONFIG } from '@/lib/constants';
import {
  Search,
  Bell,
  ChevronDown,
  Check,
  UserCheck,
  Users,
  Shield,
  Clock,
  Sparkles,
  LogOut,
  KeyRound,
  Palette,
  LayoutDashboard,
  Receipt,
  Presentation,
  MessageSquare,
  Target,
  CheckSquare,
  Flame,
  Activity,
  Layers,
} from 'lucide-react';
import { TeamCredentialsManagerModal } from './TeamCredentialsManagerModal';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenGoogleLogin: () => void;
  onOpenRoleModal: () => void;
  onOpenTeamInviteModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenGoogleLogin,
  onOpenRoleModal,
  onOpenTeamInviteModal,
}) => {
  const {
    currentUser,
    users,
    switchUser,
    isCoFounder,
    actingPersona,
    setActingPersona,
    approvalRequests,
    logout,
  } = useErp();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [teamViewsOpen, setTeamViewsOpen] = useState(false);
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);
  const pendingApprovalsCount = approvalRequests.filter((r) => r.status === 'pending').length;

  const isFounderUser =
    isCoFounder ||
    currentUser.role === 'founder' ||
    currentUser.id === 'user-akshay' ||
    currentUser.id === 'user-romy' ||
    currentUser.id === 'user-founder';

  return (
    <header className="sticky top-0 z-50 bg-black/95 backdrop-blur-2xl border-b border-white/[0.08] px-4 sm:px-6 md:px-8 py-3 transition-all duration-300">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        
        {/* 1. Left: Astrivix Corp. Standalone Logo & Live Indicator */}
        <div
          className="flex items-center gap-3.5 cursor-pointer shrink-0 group"
          onClick={() => {
            if (isFounderUser) setActiveTab('god-mode');
            else if (currentUser.id === 'user-jithin') setActiveTab('jithin-marketing');
          }}
        >
          <img
            src="/astrivixwhitetransprnts.png"
            alt="Astrivix Corp. Logo"
            className="h-10 w-auto object-contain transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_16px_rgba(163,230,53,0.35)]"
          />
          <div className="flex items-center gap-2">
            <span className="font-bold text-xl text-white tracking-tight">
              Astrivix Corp.
            </span>
          </div>
        </div>

        {/* 2. Center Connected Luxury Capsule Bar (With Icons, Badges, and Micro-Interactions) */}
        <nav className="hidden lg:flex items-center bg-[#131520]/95 p-1 rounded-full border border-white/[0.1] text-xs shadow-[0_8px_32px_rgba(0,0,0,0.4)] ring-1 ring-white/[0.05] backdrop-blur-xl gap-0.5">
          {isFounderUser ? (
            /* Founders Navigation (Akshay Kamal, Romy Roy, Dwaiiypayan): Full Overview */
            <>
              {/* Executive Dashboard */}
              <button
                onClick={() => setActiveTab('god-mode')}
                className={`px-3.5 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'god-mode'
                    ? 'bg-white text-black font-extrabold shadow-[0_2px_12px_rgba(255,255,255,0.25)] scale-[1.02]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <LayoutDashboard className={`w-3.5 h-3.5 ${activeTab === 'god-mode' ? 'text-black' : 'text-zinc-400'}`} />
                <span>Dashboard</span>
                {pendingApprovalsCount > 0 && (
                  <span className="w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center bg-lime-400 text-black shadow-sm">
                    {pendingApprovalsCount}
                  </span>
                )}
              </button>

              {/* Invoices */}
              <button
                onClick={() => setActiveTab('invoices')}
                className={`px-3.5 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'invoices'
                    ? 'bg-white text-black font-extrabold shadow-[0_2px_12px_rgba(255,255,255,0.25)] scale-[1.02]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <Receipt className={`w-3.5 h-3.5 ${activeTab === 'invoices' ? 'text-black' : 'text-zinc-400'}`} />
                <span>Invoices</span>
              </button>

              {/* Client Hunter */}
              <button
                onClick={() => setActiveTab('hunter')}
                className={`px-3.5 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'hunter'
                    ? 'bg-white text-black font-extrabold shadow-[0_2px_12px_rgba(255,255,255,0.25)] scale-[1.02]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <Target className={`w-3.5 h-3.5 ${activeTab === 'hunter' ? 'text-black' : 'text-lime-400'}`} />
                <span>Lead Engine</span>
                <span className={`px-1.5 py-0.2 rounded-full font-mono text-[9px] font-bold ${
                  activeTab === 'hunter' ? 'bg-black text-lime-400' : 'bg-lime-400/20 text-lime-400 border border-lime-400/30'
                }`}>
                  27
                </span>
              </button>

              {/* Presentations */}
              <button
                onClick={() => setActiveTab('astrodeck')}
                className={`px-3.5 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'astrodeck'
                    ? 'bg-white text-black font-extrabold shadow-[0_2px_12px_rgba(255,255,255,0.25)] scale-[1.02]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <Presentation className={`w-3.5 h-3.5 ${activeTab === 'astrodeck' ? 'text-black' : 'text-zinc-400'}`} />
                <span>Decks</span>
              </button>

              {/* Content Lab */}
              <button
                onClick={() => setActiveTab('content-lab')}
                className={`px-3.5 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'content-lab'
                    ? 'bg-white text-black font-extrabold shadow-[0_2px_12px_rgba(255,255,255,0.25)] scale-[1.02]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 ${activeTab === 'content-lab' ? 'text-black' : 'text-zinc-400'}`} />
                <span>Content Lab</span>
              </button>

              {/* Team Chat Floor */}
              <button
                onClick={() => setActiveTab('floor')}
                className={`px-3.5 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'floor'
                    ? 'bg-white text-black font-extrabold shadow-[0_2px_12px_rgba(255,255,255,0.25)] scale-[1.02]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <MessageSquare className={`w-3.5 h-3.5 ${activeTab === 'floor' ? 'text-black' : 'text-zinc-400'}`} />
                <span>Team Chat</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </button>

              {/* Daily Work Reports Review */}
              <button
                onClick={() => setActiveTab('daily-drop')}
                className={`px-3.5 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'daily-drop'
                    ? 'bg-white text-black font-extrabold shadow-[0_2px_12px_rgba(255,255,255,0.25)] scale-[1.02]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <CheckSquare className={`w-3.5 h-3.5 ${activeTab === 'daily-drop' ? 'text-black' : 'text-zinc-400'}`} />
                <span>Daily Drops</span>
              </button>

              {/* Member Workspaces Quick Switcher */}
              <div className="relative">
                <button
                  onClick={() => setTeamViewsOpen(!teamViewsOpen)}
                  className={`px-3 py-1.5 rounded-full transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                    ['akshay-bdm', 'romy-ops', 'jithin-marketing'].includes(activeTab)
                      ? 'bg-white/20 text-white font-bold border border-white/20'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Dashes</span>
                  <ChevronDown className="w-3 h-3 text-zinc-400" />
                </button>

                {teamViewsOpen && (
                  <div className="absolute top-full mt-2 left-0 w-48 rounded-2xl bg-[#141724] border border-white/10 p-1.5 shadow-2xl z-50 animate-in fade-in">
                    <button
                      onClick={() => {
                        setActiveTab('akshay-bdm');
                        setTeamViewsOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-white/10 flex items-center justify-between text-zinc-200 hover:text-white"
                    >
                      <span>Akshay (003)</span>
                      <span className="text-[10px] font-mono text-zinc-400">BDM</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('romy-ops');
                        setTeamViewsOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-white/10 flex items-center justify-between text-zinc-200 hover:text-white"
                    >
                      <span>Romy (007)</span>
                      <span className="text-[10px] font-mono text-zinc-400">Operations</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('jithin-marketing');
                        setTeamViewsOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-white/10 flex items-center justify-between text-zinc-200 hover:text-white"
                    >
                      <span>Jithin (008)</span>
                      <span className="text-[10px] font-mono text-zinc-400">Marketing</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Employee Navigation (Jithin Raj V P): Clean, Dedicated Workspace */
            <>
              {/* Jithin's Marketing Dashboard */}
              <button
                onClick={() => setActiveTab('jithin-marketing')}
                className={`px-4 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'jithin-marketing'
                    ? 'bg-white text-black font-extrabold shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>My Dashboard</span>
              </button>

              {/* Content Lab */}
              <button
                onClick={() => setActiveTab('content-lab')}
                className={`px-4 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'content-lab'
                    ? 'bg-white text-black font-extrabold shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Content Lab</span>
              </button>

              {/* Daily Report EOD */}
              <button
                onClick={() => setActiveTab('daily-drop')}
                className={`px-4 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'daily-drop'
                    ? 'bg-white text-black font-extrabold shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Daily Work Report</span>
              </button>

              {/* Team Chat */}
              <button
                onClick={() => setActiveTab('floor')}
                className={`px-4 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'floor'
                    ? 'bg-white text-black font-extrabold shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Team Chat</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </button>
            </>
          )}
        </nav>

        {/* 3. Right Utilities: Ghost Founder Toggle, Search, Bell, Profile Avatar */}
        <div className="flex items-center gap-3 shrink-0">
          
          {/* Ghost Founder Persona Switcher for Actual Founders (Akshay & Romy) */}
          {(currentUser.id === 'user-akshay' || currentUser.id === 'user-romy') ? (
            <button
              onClick={() => setActingPersona(actingPersona === 'self' ? 'dwaiiypayan' : 'self')}
              className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono transition-all font-medium border cursor-pointer ${
                actingPersona === 'dwaiiypayan'
                  ? 'bg-lime-400/20 text-lime-300 border-lime-400/40 shadow-[0_0_12px_rgba(163,230,53,0.25)]'
                  : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:text-white hover:bg-white/[0.08]'
              }`}
              title="Toggle identity to issue memos and proposals as Dwaiiypayan Chakrabhorthy [001]"
            >
              <UserCheck className="w-3.5 h-3.5 text-lime-400" />
              <span>
                {actingPersona === 'dwaiiypayan'
                  ? 'Acting: Dwaiiypayan [001]'
                  : 'Send As: Dwaiiypayan [001]'}
              </span>
            </button>
          ) : currentUser.id === 'user-founder' ? (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono border bg-white/10 text-zinc-200 border-white/15">
              <Shield className="w-3.5 h-3.5 text-lime-400" />
              <span>Founder &amp; MD Persona</span>
            </div>
          ) : null}

          {/* Quick Search Trigger with Keyboard Shortcut */}
          <div
            onClick={() => setActiveTab('god-mode')}
            className="hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#131520] hover:bg-[#1c1f2e] border border-white/[0.08] text-xs text-zinc-400 transition cursor-pointer group hover:border-white/20"
          >
            <Search className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition" />
            <span>Search Workspace</span>
            <kbd className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/5 border border-white/10 text-zinc-500">
              ⌘K
            </kbd>
          </div>

          {/* Notification Bell Button with Animated Beacon */}
          <button
            onClick={() => setActiveTab('god-mode')}
            className="relative w-9 h-9 rounded-full bg-[#131520] hover:bg-[#1c1f2e] flex items-center justify-center text-zinc-300 border border-white/[0.08] transition group cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4 text-zinc-300 group-hover:text-white transition" />
            <span className="relative flex h-2 w-2 absolute top-2 right-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-400" />
            </span>
          </button>

          
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-full bg-[#131520] hover:bg-[#1c1f2e] border border-white/[0.08] hover:border-lime-400/40 hover:shadow-[0_0_16px_rgba(163,230,53,0.15)] transition text-left cursor-pointer group shadow-sm"
              title="User Account & Switcher"
            >
              <div className="relative w-7 h-7 rounded-full overflow-hidden ring-1 ring-white/20 group-hover:ring-lime-400 transition shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                  alt={currentUser.name}
                  className="w-full h-full object-cover"
                />
                <span className="w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-black absolute bottom-0 right-0" />
              </div>
              <div className="hidden xl:flex flex-col text-left leading-tight pr-1">
                <span className="text-[10px] text-zinc-400 font-mono">
                  @{currentUser.customEmail?.split('@')[0] || (currentUser.id === 'user-romy' ? 'romy' : currentUser.id === 'user-akshay' ? 'akshay' : currentUser.id === 'user-jithin' ? 'jithin' : 'executive')}
                </span>
                <span className="text-xs font-semibold text-white tracking-tight">
                  {currentUser.name}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition" />
            </button>

            {/* Account Switcher Dropdown */}
            {userMenuOpen && (
              <div className="absolute right-0 mt-3 w-72 rounded-2xl bg-[#141724] border border-white/10 p-2 shadow-2xl z-50 animate-in fade-in backdrop-blur-2xl">
                <div className="px-3 py-2 border-b border-white/[0.06]">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{currentUser.name}</span>
                    <span className="text-[9px] font-mono text-zinc-300 bg-white/10 px-1.5 py-0.2 rounded font-bold">
                      {currentUser.employeeId}
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-400 font-mono mt-0.5">{currentUser.customEmail || currentUser.email}</div>
                  <div className="text-[10px] text-zinc-400 font-mono mt-0.5">{currentUser.designation}</div>
                </div>

                {/* Client Acquisition Team Roster Overview */}
                <div className="py-1.5 space-y-1">
                  <span className="text-[10px] font-mono text-zinc-500 px-3 uppercase tracking-wider block pt-1">
                    Client Acquisition Team Roster:
                  </span>
                  {users.map((u) => {
                    const isCurrentUser = u.id === currentUser.id;
                    return (
                      <div
                        key={u.id}
                        className={`w-full flex items-center justify-between p-2 rounded-xl text-left ${
                          isCurrentUser
                            ? 'bg-white/10 border border-white/15 text-white font-medium'
                            : 'text-zinc-400'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-lg bg-white/5 text-[9px] font-mono flex items-center justify-center text-zinc-300">
                            {u.employeeId}
                          </span>
                          <div className="flex flex-col">
                            <span className="text-xs">{u.name}</span>
                            <span className="text-[9px] text-zinc-500">{u.designation}</span>
                          </div>
                        </div>
                        {isCurrentUser ? (
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                            Logged In
                          </span>
                        ) : (
                          <span className="text-[9px] font-mono text-zinc-500">
                            {u.clockedIn ? 'Online' : 'Offline'}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-white/[0.06] pt-1.5 space-y-1">
                  {isFounderUser && (
                    <>
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          setIsCredentialsModalOpen(true);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-zinc-300 hover:text-white hover:bg-white/[0.04] rounded-lg transition font-medium flex items-center gap-1.5 cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-lime-400" />
                        <span>Team Passwords &amp; Passkeys</span>
                      </button>

                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          onOpenTeamInviteModal();
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.04] rounded-lg transition font-medium flex items-center gap-1.5 cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Team Directory &amp; Invites</span>
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs text-rose-400 hover:bg-white/[0.04] rounded-lg transition font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out of Astrivix</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Modals */}
      <TeamCredentialsManagerModal
        isOpen={isCredentialsModalOpen}
        onClose={() => setIsCredentialsModalOpen(false)}
      />
    </header>
  );
};
