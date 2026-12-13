'use client';

import { AstrodeckModule } from '@/components/AstrodeckModule';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { FOUNDER_CONFIG } from '@/lib/constants';
import { GlassySidebarV5 } from '@/components/ui/GlassySidebarV5';
import { SolvikTopBar } from '@/components/ui/SolvikTopBar';
import { SalesOverviewView } from '@/components/ui/SalesOverviewView';
import { SalesPipelineKanban } from '@/components/ui/SalesPipelineKanban';
import { SalesCustomersView } from '@/components/ui/SalesCustomersView';
import { SalesScheduleView } from '@/components/ui/SalesScheduleView';
import { CodeXRFinanceView } from '@/components/ui/CodeXRFinanceView';
import { SalesGrowthView } from '@/components/ui/SalesGrowthView';
import { TeamSupervisionView } from '@/components/ui/TeamSupervisionView';
import { AuditLogPanel } from '@/components/ui/AuditLogPanel';
import { CollaborationFloor } from '@/components/CollaborationFloor';
import { AstrixxMarketerModule } from '@/components/AstrixxMarketerModule';
import { DirectMemoSystem } from '@/components/DirectMemoSystem';
import { AssetVault } from '@/components/AssetVault';
import { GlassDirectivesBoard } from '@/components/ui/GlassDirectivesBoard';
import { ProjectKanban } from '@/components/ProjectKanban';
import { AdminDashboardV2 } from '@/components/ui/AdminDashboardV2';
import { RoleOnboardingModal } from '@/components/RoleOnboardingModal';
import { GoogleLoginModal } from '@/components/GoogleLoginModal';
import { TeamInviteVerificationModal } from '@/components/TeamInviteVerificationModal';
import { PendingApprovalScreen } from '@/components/PendingApprovalScreen';
import { AstrivixLoginPortal } from '@/components/AstrivixLoginPortal';
import { ReportReminderPill } from '@/components/ReportReminderPill';

export default function Home() {
  const { currentUser, isCoFounder, isAuthenticated } = useErp();

  const isFounder =
    isCoFounder ||
    currentUser.role === 'founder' ||
    currentUser.email.toLowerCase() === FOUNDER_CONFIG.email.toLowerCase();

  const isRestrictedStaff =
    currentUser.role === 'intern' ||
    currentUser.role === 'marketing_exec' ||
    currentUser.role === 'marketer';

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [isTeamInviteModalOpen, setIsTeamInviteModalOpen] = useState(false);

  if (!isAuthenticated) {
    return <AstrivixLoginPortal />;
  }

  const isPendingApproval = currentUser.status === 'pending_approval' && !isFounder;

  return (
    <div className="min-h-screen bg-[#eaedf2] text-slate-900 flex flex-col font-sans selection:bg-slate-900 selection:text-white overflow-x-hidden p-2 sm:p-4 md:p-6">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[#eaedf2]" />
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-white/70 via-slate-200/30 to-transparent blur-[120px]" />
        <div className="absolute top-1/2 left-1/4 w-[700px] h-[500px] rounded-full bg-gradient-to-tr from-slate-200/40 via-sky-100/20 to-transparent blur-[140px]" />
      </div>

      <GlassySidebarV5 activeView={activeTab} setActiveView={setActiveTab} />

      <div className="relative z-10 w-full max-w-[1540px] mx-auto bg-[#f8fafc] backdrop-blur-2xl border border-slate-200/80 rounded-[36px] shadow-[0_20px_60px_rgba(15,23,42,0.05)] p-4 sm:p-6 flex flex-col min-h-[92vh] overflow-hidden pl-4 sm:pl-[88px] md:pl-[96px]">
        <SolvikTopBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenSearch={() => setActiveTab('pipeline')}
        />

        <div className="mt-5 flex-1 min-w-0">
          <main className="w-full">
            {isPendingApproval ? (
              <PendingApprovalScreen />
            ) : isRestrictedStaff ? (
              <TeamSupervisionView />
            ) : activeTab === 'overview' ? (
              <SalesOverviewView onNavigateTab={setActiveTab} />
            ) : activeTab === 'pipeline' || activeTab === 'leads' ? (
              <SalesPipelineKanban />
            ) : activeTab === 'customers' ? (
              <SalesCustomersView />
            ) : activeTab === 'schedule' ? (
              <SalesScheduleView />
            ) : activeTab === 'finance' ? (
              <CodeXRFinanceView />
            ) : activeTab === 'astrodeck' || activeTab === 'memedeck' ? (
              <AstrodeckModule />
            ) : activeTab === 'growth' ? (
              <SalesGrowthView />
            ) : activeTab === 'supervision' || activeTab === 'interns' ? (
              <TeamSupervisionView />
            ) : activeTab === 'audit' ? (
              <AuditLogPanel />
            ) : activeTab === 'chat' || activeTab === 'floor' ? (
              <div className="bg-white p-4 sm:p-6 rounded-[28px] border border-slate-200/80 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
                <CollaborationFloor onOpenMemo={() => setActiveTab('memo')} />
              </div>
            ) : activeTab === 'astrixx' ? (
              <div className="bg-white p-4 sm:p-6 rounded-[28px] border border-slate-200/80 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
                <AstrixxMarketerModule />
              </div>
            ) : activeTab === 'memo' ? (
              <DirectMemoSystem />
            ) : activeTab === 'vault' ? (
              <AssetVault />
            ) : activeTab === 'announcements' ? (
              <GlassDirectivesBoard />
            ) : activeTab === 'projects' || activeTab === 'kanban' ? (
              <ProjectKanban />
            ) : (
              <AdminDashboardV2 currentTab={activeTab} setCurrentTab={setActiveTab} />
            )}
          </main>
        </div>
      </div>

      <RoleOnboardingModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
      />

      <GoogleLoginModal
        isOpen={isGoogleModalOpen}
        onClose={() => setIsGoogleModalOpen(false)}
        onSuccessOpenRoleModal={() => setIsRoleModalOpen(true)}
      />

      <TeamInviteVerificationModal
        isOpen={isTeamInviteModalOpen}
        onClose={() => setIsTeamInviteModalOpen(false)}
      />

      {!isRestrictedStaff && activeTab !== 'supervision' && activeTab !== 'interns' && (
        <ReportReminderPill onOpenReportTab={() => setActiveTab('reports')} />
      )}
    </div>
  );
}
