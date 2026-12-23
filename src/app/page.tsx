'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { AstrivixMark } from '@/components/brand/AstrivixMark';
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
import { DirectMemoSystem } from '@/components/DirectMemoSystem';
import { AssetVault } from '@/components/AssetVault';
import { GlassDirectivesBoard } from '@/components/ui/GlassDirectivesBoard';
import { ProjectKanban } from '@/components/ProjectKanban';
import { DailyReportsReviewPanel } from '@/components/DailyReportsReviewPanel';
import { PendingApprovalScreen } from '@/components/PendingApprovalScreen';
import { AstrivixLoginPortal } from '@/components/AstrivixLoginPortal';
import { ReportReminderPill } from '@/components/ReportReminderPill';

export default function Home() {
  const { currentUser, isBooting, isAuthenticated, isFounder } = useErp();
  const [activeTab, setActiveTab] = useState<string>('overview');

  if (isBooting) {
    return (
      <div className="min-h-screen w-full bg-[#eaedf2] text-[#0f172a] flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-sm rounded-[28px] bg-[#ffffff] border border-slate-900/[0.08] p-8 shadow-[0_20px_60px_rgba(15,23,42,0.06)] flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0f172a] flex items-center justify-center">
            <AstrivixMark variant="mark" tone="obsidian" size={26} />
          </div>
          <div className="space-y-1">
            <div className="text-sm font-extrabold text-[#0f172a] tracking-tight">
              Astrivix Corp. Workspace
            </div>
            <div className="text-xs font-mono text-[#64748b]">
              Verifying D1 session...
            </div>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#f1f5f9] overflow-hidden">
            <div className="h-full w-1/2 rounded-full bg-[#0f172a] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AstrivixLoginPortal />;
  }

  if (currentUser.status !== 'approved' && !isFounder) {
    return <PendingApprovalScreen />;
  }

  const effectiveTab = isFounder ? activeTab : 'supervision';

  return (
    <div className="min-h-screen bg-[#eaedf2] text-[#0f172a] flex flex-col font-sans selection:bg-[#0f172a] selection:text-white overflow-x-hidden p-2 sm:p-4 md:p-6">
      <GlassySidebarV5 activeView={effectiveTab} setActiveView={setActiveTab} />

      <div className="relative z-10 w-full max-w-[1540px] mx-auto bg-[#f8fafc] border border-slate-900/[0.08] rounded-[32px] shadow-[0_20px_60px_rgba(15,23,42,0.05)] p-4 sm:p-6 flex flex-col min-h-[92vh] overflow-hidden pl-4 sm:pl-[88px] md:pl-[96px]">
        <SolvikTopBar
          activeTab={effectiveTab}
          setActiveTab={setActiveTab}
          onOpenSearch={isFounder ? () => setActiveTab('pipeline') : undefined}
        />

        <div className="mt-4 flex-1 min-w-0">
          <main className="w-full">
            {!isFounder ? (
              <TeamSupervisionView />
            ) : effectiveTab === 'overview' ? (
              <SalesOverviewView onNavigateTab={setActiveTab} />
            ) : effectiveTab === 'pipeline' || effectiveTab === 'leads' ? (
              <SalesPipelineKanban />
            ) : effectiveTab === 'customers' ? (
              <SalesCustomersView />
            ) : effectiveTab === 'schedule' ? (
              <SalesScheduleView />
            ) : effectiveTab === 'finance' || effectiveTab === 'invoices' ? (
              <CodeXRFinanceView />
            ) : effectiveTab === 'growth' ? (
              <SalesGrowthView />
            ) : effectiveTab === 'supervision' || effectiveTab === 'interns' ? (
              <TeamSupervisionView />
            ) : effectiveTab === 'reports' ? (
              <DailyReportsReviewPanel
                reviewerName={currentUser.name}
                reviewerRole="founder"
              />
            ) : effectiveTab === 'audit' ? (
              <AuditLogPanel />
            ) : effectiveTab === 'chat' || effectiveTab === 'floor' ? (
              <div className="bg-[#ffffff] p-4 sm:p-6 rounded-[28px] border border-slate-900/[0.08] shadow-sm">
                <CollaborationFloor onOpenMemo={() => setActiveTab('memo')} />
              </div>
            ) : effectiveTab === 'memo' ? (
              <DirectMemoSystem />
            ) : effectiveTab === 'vault' ? (
              <AssetVault />
            ) : effectiveTab === 'announcements' ? (
              <GlassDirectivesBoard />
            ) : effectiveTab === 'projects' || effectiveTab === 'kanban' ? (
              <ProjectKanban />
            ) : (
              <SalesOverviewView onNavigateTab={setActiveTab} />
            )}
          </main>
        </div>
      </div>

      {isFounder &&
        effectiveTab !== 'supervision' &&
        effectiveTab !== 'interns' &&
        effectiveTab !== 'reports' && (
          <ReportReminderPill onOpenReportTab={() => setActiveTab('reports')} />
        )}
    </div>
  );
}
