'use client';

import React, { useEffect, useState } from 'react';
import { useErp } from '@/lib/store';
import { Navbar } from '@/components/Navbar';
import { JithinMarketingDashboard } from '@/components/JithinMarketingDashboard';
import { RoleOnboardingModal } from '@/components/RoleOnboardingModal';
import { GoogleLoginModal } from '@/components/GoogleLoginModal';
import { TeamInviteVerificationModal } from '@/components/TeamInviteVerificationModal';

export default function JithinPage() {
  const { users, currentUser, switchUser } = useErp();
  const [activeTab, setActiveTab] = useState('jithin-marketing');
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  // Automatically switch context to Jithin Raj V P (008) if not already
  useEffect(() => {
    if (currentUser.employeeId !== '008') {
      const jithin = users.find((u) => u.employeeId === '008');
      if (jithin) switchUser(jithin.id);
    }
  }, [currentUser.employeeId, users, switchUser]);

  return (
    <div className="min-h-screen bg-[#0c0d14] text-[#cbd5e1] font-sans antialiased selection:bg-purple-600/30 selection:text-purple-300">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenGoogleLogin={() => setIsLoginModalOpen(true)}
        onOpenRoleModal={() => setIsRoleModalOpen(true)}
        onOpenTeamInviteModal={() => setIsInviteModalOpen(true)}
      />

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-8 py-6">
        <JithinMarketingDashboard />
      </main>

      <footer className="border-t border-white/[0.05] py-6 px-4 bg-[#0a0b10] text-center text-xs text-zinc-500 font-mono">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            <span className="text-white font-medium">astrivix.in • Astrivix Corp.</span>
          </div>
          <div className="text-zinc-400">
            Jithin Raj V P • Digital Marketing (008)
          </div>
          <div className="text-zinc-600">
            Cloudflare Edge Proxied • Astrixx Engine
          </div>
        </div>
      </footer>

      <RoleOnboardingModal isOpen={isRoleModalOpen} onClose={() => setIsRoleModalOpen(false)} />
      <GoogleLoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} onSuccessOpenRoleModal={() => setIsRoleModalOpen(true)} />
      <TeamInviteVerificationModal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)} />
    </div>
  );
}
