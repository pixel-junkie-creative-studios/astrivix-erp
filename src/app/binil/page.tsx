'use client';

import React, { useEffect, useState } from 'react';
import { useErp } from '@/lib/store';
import { Navbar } from '@/components/Navbar';
import { BinilDeveloperDashboard } from '@/components/BinilDeveloperDashboard';
import { RoleOnboardingModal } from '@/components/RoleOnboardingModal';
import { GoogleLoginModal } from '@/components/GoogleLoginModal';
import { TeamInviteVerificationModal } from '@/components/TeamInviteVerificationModal';

export default function BinilPage() {
  const { users, currentUser, switchUser } = useErp();
  const [activeTab, setActiveTab] = useState('binil-dev');
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  // Automatically switch context to Binil Jayan (006) if not already
  useEffect(() => {
    if (currentUser.employeeId !== '006') {
      const binil = users.find((u) => u.employeeId === '006');
      if (binil) switchUser(binil.id);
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
        <BinilDeveloperDashboard />
      </main>

      <footer className="border-t border-white/[0.05] py-6 px-4 bg-[#0a0b10] text-center text-xs text-zinc-500 font-mono">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            <span className="text-white font-medium">astrivix.in • Astrivix Corp.</span>
          </div>
          <div className="text-zinc-400">
            Binil Jayan • Systems &amp; Engineering (006)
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
