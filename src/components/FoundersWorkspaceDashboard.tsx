'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { CollaborationFloor } from './CollaborationFloor';
import { GlassStatsCard } from './ui/GlassStatsCard';
import { GlassHeaderBanner } from './ui/GlassHeaderBanner';
import { GlassDonutMeter } from './ui/GlassDonutMeter';
import { GlassDirectivesBoard } from './ui/GlassDirectivesBoard';
import {
  MessageSquare,
  FileText,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Shield,
  Send,
  Phone,
  Mail,
  Search,
  Filter,
  Check,
  Building2,
  Calendar,
  Layers,
  Sparkles,
  TrendingUp,
  DollarSign,
  Flame,
  LayoutDashboard,
} from 'lucide-react';

export function FoundersWorkspaceDashboard() {
  const {
    currentUser,
    users,
    switchUser,
    dailyDrops,
    reviewDailyDrop,
    leads,
    updateLeadStatus,
    clockIn,
    clockOut,
  } = useErp();

  // Active founder tab
  const [activeTab, setActiveTab] = useState<'overview' | 'chats' | 'reports' | 'leads' | 'attendance'>('overview');
  const [reportsFilter, setReportsFilter] = useState<'jithin' | 'all'>('jithin');
  const [leadsSearch, setLeadsSearch] = useState('');
  const [reviewSuccessNotice, setReviewSuccessNotice] = useState<string | null>(null);

  // Toggle current active founder profile between Romy and Akshay
  const isRomy = currentUser.id === 'user-romy';
  const isAkshay = currentUser.id === 'user-akshay';

  const handleToggleFounder = (targetId: 'user-romy' | 'user-akshay') => {
    switchUser(targetId);
  };

  // Filter daily reports
  const displayReports = dailyDrops.filter((d) => {
    if (reportsFilter === 'jithin') {
      return d.userId === 'user-jithin' || d.userName.toLowerCase().includes('jithin');
    }
    return true;
  });

  // Filter leads
  const displayLeads = leads.filter((l) => {
    const q = leadsSearch.toLowerCase();
    return (
      l.companyName.toLowerCase().includes(q) ||
      (l.decisionMaker && l.decisionMaker.toLowerCase().includes(q)) ||
      (l.signalSource && l.signalSource.toLowerCase().includes(q))
    );
  });

  const handleApproveReport = (reportId: string) => {
    const reviewer = isRomy ? 'Romy Roy (Operations)' : isAkshay ? 'Akshay Kamal (BDM)' : 'Founders';
    reviewDailyDrop(reportId, 'approved', 'Approved by Client Acquisition Leadership', reviewer);
    setReviewSuccessNotice(`Report approved and signed off by ${reviewer}.`);
    setTimeout(() => setReviewSuccessNotice(null), 4000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans pb-16">
      {/* 1. Glass Header Banner (Admin Dashboard V2 Style) */}
      <GlassHeaderBanner
        userName={currentUser.name}
        roleTitle={`${currentUser.designation} · Client Acquisition Team`}
        onAddNewLead={() => setActiveTab('leads')}
      />

      {/* 2. Profile Bar + Sub-Nav Tabs */}
      <div className="p-5 rounded-3xl bg-[#0d0f17] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg font-mono shrink-0 shadow-lg ${
              isRomy
                ? 'bg-sky-400 text-black shadow-sky-400/20'
                : 'bg-lime-400 text-black shadow-lime-400/20'
            }`}>
              {isRomy ? 'RR' : isAkshay ? 'AK' : 'DC'}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-white tracking-tight">{currentUser.name}</span>
                <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold text-black ${
                  isRomy ? 'bg-sky-400' : 'bg-lime-400'
                }`}>
                  Co-Founder
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-zinc-400 border border-white/10">
                  ID: {currentUser.employeeId}
                </span>
              </div>
              <div className="text-xs text-zinc-400 font-mono mt-0.5">
                Working Shift: 10:00 AM – 4:30 PM · Reports before 4:30 PM
              </div>
            </div>
          </div>

          {/* Quick Switch between Romy and Akshay */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="flex items-center bg-black/60 rounded-2xl p-1 border border-white/10 text-xs font-mono">
              <button
                onClick={() => handleToggleFounder('user-romy')}
                className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                  isRomy ? 'bg-sky-400 text-black shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Romy (Ops)
              </button>
              <button
                onClick={() => handleToggleFounder('user-akshay')}
                className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                  isAkshay ? 'bg-lime-400 text-black shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Akshay (BDM)
              </button>
            </div>

            <button
              onClick={() => (currentUser.clockedIn ? clockOut() : clockIn())}
              className={`px-4 py-2 rounded-2xl text-xs font-bold font-mono transition shadow-md cursor-pointer ${
                currentUser.clockedIn
                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                  : 'bg-white hover:bg-neutral-200 text-black'
              }`}
            >
              {currentUser.clockedIn ? 'Clock Out' : 'Clock In'}
            </button>
          </div>
        </div>

        {/* 5 Clean Glass Sub-Nav Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 border-t border-white/10">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'overview'
                ? isRomy
                  ? 'bg-sky-400 text-black font-bold shadow-md'
                  : 'bg-lime-400 text-black font-bold shadow-md'
                : 'bg-black/40 text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Overview &amp; Metrics</span>
          </button>

          <button
            onClick={() => setActiveTab('chats')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'chats'
                ? isRomy
                  ? 'bg-sky-400 text-black font-bold shadow-md'
                  : 'bg-lime-400 text-black font-bold shadow-md'
                : 'bg-black/40 text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Team Chats (Send As Persona)</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'reports'
                ? isRomy
                  ? 'bg-sky-400 text-black font-bold shadow-md'
                  : 'bg-lime-400 text-black font-bold shadow-md'
                : 'bg-black/40 text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Jithin&apos;s Daily Reports ({displayReports.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('leads')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'leads'
                ? isRomy
                  ? 'bg-sky-400 text-black font-bold shadow-md'
                  : 'bg-lime-400 text-black font-bold shadow-md'
                : 'bg-black/40 text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Acquired Client Leads ({leads.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('attendance')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'attendance'
                ? isRomy
                  ? 'bg-sky-400 text-black font-bold shadow-md'
                  : 'bg-lime-400 text-black font-bold shadow-md'
                : 'bg-black/40 text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Team Shift &amp; Hours</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 0: OVERVIEW & ADMIN DASHBOARD V2 METRICS */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in">
          {/* 4 Frosted Glass Stats Cards with Framer Motion Physics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassStatsCard
              title="Active Pipeline Value"
              value="₹49,30,000"
              change="18.4%"
              isPositive={true}
              icon={DollarSign}
              subtitle="34 Qualified Deals"
              gradient="from-emerald-500/15 to-teal-500/5"
              onClick={() => setActiveTab('leads')}
            />

            <GlassStatsCard
              title="Total Leads Acquired"
              value={leads.length}
              change="12.0%"
              isPositive={true}
              icon={Users}
              subtitle="Logged by Jithin & Scraper"
              gradient="from-sky-500/15 to-blue-500/5"
              onClick={() => setActiveTab('leads')}
            />

            <GlassStatsCard
              title="Daily Report Submissions"
              value={dailyDrops.length}
              change="100%"
              isPositive={true}
              icon={FileText}
              subtitle="Shift SLA: 10:00 – 4:30"
              gradient="from-amber-500/15 to-orange-500/5"
              onClick={() => setActiveTab('reports')}
            />

            <GlassStatsCard
              title="Delivery Velocity"
              value="98.4%"
              change="3.2%"
              isPositive={true}
              icon={Flame}
              subtitle="0 Critical Breaches"
              gradient="from-emerald-500/15 to-lime-500/5"
            />
          </div>

          {/* Donut Progress Gauge + Directives Board Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <GlassDonutMeter
                title="Client Acquisition SLA"
                percentage={98}
                label="On-Track"
                sublabel="Sprints delivered under 2-week commitment"
                breakdown={[
                  { name: 'High-Ticket Sprints', value: '45.2%', color: 'bg-emerald-400' },
                  { name: 'Retainer Clients', value: '38.8%', color: 'bg-sky-400' },
                  { name: 'Discovery Audits', value: '16.0%', color: 'bg-zinc-500' },
                ]}
              />
            </div>

            <div className="lg:col-span-2">
              <GlassDirectivesBoard />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: TEAM CHATS WITH "SEND AS" PERSONA SWITCHER */}
      {/* ========================================================================= */}
      {activeTab === 'chats' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="p-4 rounded-2xl bg-[#0d0f17] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">Client Acquisition Team Channel</h3>
              <p className="text-[11px] text-zinc-400 font-mono">
                Direct chat with Jithin Raj V P, Binil Jayan, and Founders. Choose your &quot;Send As&quot; persona below.
              </p>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 self-start sm:self-auto">
              Live Local State · Never Lost
            </span>
          </div>

          <CollaborationFloor onOpenMemo={() => {}} />
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: JITHIN'S DAILY REPORTS REVIEW & SIGN-OFF */}
      {/* ========================================================================= */}
      {activeTab === 'reports' && (
        <div className="space-y-6 animate-in fade-in">
          {reviewSuccessNotice && (
            <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{reviewSuccessNotice}</span>
            </div>
          )}

          <div className="p-6 rounded-3xl bg-[#0d0f17] border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Daily Reports &amp; Work Proof</h3>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Review daily submissions, tasks completed, and attached proof documents from Jithin.
                </p>
              </div>

              <div className="flex items-center gap-2 bg-black/60 p-1 rounded-2xl border border-white/10 text-xs font-mono">
                <button
                  onClick={() => setReportsFilter('jithin')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                    reportsFilter === 'jithin'
                      ? 'bg-white text-black'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Jithin&apos;s Reports Only
                </button>
                <button
                  onClick={() => setReportsFilter('all')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                    reportsFilter === 'all'
                      ? 'bg-white text-black'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  All Team Reports
                </button>
              </div>
            </div>

            {displayReports.length === 0 ? (
              <div className="p-12 text-center text-xs text-zinc-500 font-mono">
                No reports found matching the selected filter.
              </div>
            ) : (
              <div className="space-y-4">
                {displayReports.map((report) => (
                  <div
                    key={report.id}
                    className="p-5 rounded-2xl bg-[#080a0f] border border-white/5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold font-mono text-xs">
                          {report.userName.includes('Jithin') ? 'JR' : report.userName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">{report.userName}</span>
                          <span className="text-[10px] text-zinc-500 font-mono">{report.timestamp}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {report.reviewStatus === 'approved' ? (
                          <span className="text-[10px] font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Signed Off by {report.reviewedBy || 'Leadership'}</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => handleApproveReport(report.id)}
                            className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition font-mono flex items-center gap-1.5 cursor-pointer shadow-md"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Acknowledge &amp; Sign Off</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <span className="text-[11px] font-mono text-zinc-400 block font-semibold uppercase">Tasks Accomplished:</span>
                        <p className="text-zinc-200 mt-1 whitespace-pre-wrap">{report.wins}</p>
                      </div>

                      {report.blockers && report.blockers !== 'None reported.' && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                          <span className="text-[11px] font-mono text-amber-300 block font-semibold uppercase">Blockers / Support Needed:</span>
                          <p className="text-amber-200 mt-0.5">{report.blockers}</p>
                        </div>
                      )}

                      {report.planTomorrow && (
                        <div>
                          <span className="text-[11px] font-mono text-zinc-400 block font-semibold uppercase">Plan for Tomorrow:</span>
                          <p className="text-zinc-300 mt-0.5">{report.planTomorrow}</p>
                        </div>
                      )}
                    </div>

                    {/* Attached files preview */}
                    {report.mediaAttachments && report.mediaAttachments.length > 0 && (
                      <div className="pt-3 border-t border-white/5 space-y-2">
                        <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold">Attached Proof / Work Deliverables:</span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {report.mediaAttachments.map((att, i) => (
                            <a
                              key={i}
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/30 transition flex items-center gap-2 group"
                            >
                              {att.type === 'image' ? (
                                <img src={att.url} alt={att.name} className="w-8 h-8 rounded-lg object-cover" />
                              ) : (
                                <FileText className="w-5 h-5 text-emerald-400 shrink-0" />
                              )}
                              <span className="text-[11px] text-zinc-200 group-hover:text-white truncate">{att.name}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ACQUIRED CLIENT LEADS PIPELINE */}
      {/* ========================================================================= */}
      {activeTab === 'leads' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-6 rounded-3xl bg-[#0d0f17] border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Acquired Client Leads Pipeline</h3>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Leads logged by Jithin and outbound marketing. Track status and reach out via WhatsApp.
                </p>
              </div>

              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-white/5 text-zinc-300 border border-white/10">
                Total Leads: {leads.length}
              </span>
            </div>

            {/* Search filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search leads by business name, contact person, or industry..."
                value={leadsSearch}
                onChange={(e) => setLeadsSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
              />
            </div>

            {/* Leads Table */}
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-xs font-mono">
                <thead className="text-[10px] text-zinc-500 uppercase border-b border-white/5">
                  <tr>
                    <th className="py-3 px-4">Business / Client</th>
                    <th className="py-3 px-4">Decision Maker</th>
                    <th className="py-3 px-4">WhatsApp / Phone</th>
                    <th className="py-3 px-4">Industry / Niche</th>
                    <th className="py-3 px-4">Deal Status</th>
                    <th className="py-3 px-4 text-right">Quick Contact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {displayLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-white/[0.02] transition">
                      <td className="py-3.5 px-4 font-bold text-white font-sans">{lead.companyName}</td>
                      <td className="py-3.5 px-4 text-zinc-300">{lead.decisionMaker || 'Owner'}</td>
                      <td className="py-3.5 px-4 text-emerald-400 font-mono">
                        {lead.contactPhone ? (
                          <a href={`https://wa.me/${lead.contactPhone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            <span>{lead.contactPhone}</span>
                          </a>
                        ) : (
                          <span className="text-zinc-500">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-400">{lead.signalSource || 'Outbound'}</td>
                      <td className="py-3.5 px-4">
                        <select
                          value={lead.outboundStatus}
                          onChange={(e) => updateLeadStatus(lead.id, e.target.value as any)}
                          className="px-2.5 py-1 rounded-xl bg-black/80 border border-white/10 text-[11px] text-white focus:outline-none focus:border-emerald-500"
                        >
                          <option value="Drafted">New Lead</option>
                          <option value="Dispatched">Outreach Sent</option>
                          <option value="Replied">In Discussion</option>
                          <option value="Deal Active">Closed / Proposal Active</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {lead.contactPhone ? (
                          <a
                            href={`https://wa.me/${lead.contactPhone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[11px] font-mono font-bold transition inline-flex items-center gap-1"
                          >
                            <span>WhatsApp</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-[10px] text-zinc-500 font-mono">No Phone</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: TEAM ATTENDANCE & WORKING HOURS */}
      {/* ========================================================================= */}
      {activeTab === 'attendance' && (
        <div className="p-6 rounded-3xl bg-[#0d0f17] border border-white/10 space-y-4 animate-in fade-in">
          <div className="border-b border-white/10 pb-4">
            <h3 className="text-lg font-bold text-white">Team Working Hours &amp; Shift Status</h3>
            <p className="text-xs text-zinc-400 font-mono mt-0.5">
              Client Acquisition Team core hours: 10:00 AM – 4:30 PM. Daily reports required prior to 4:30 PM.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {users.map((u) => (
              <div
                key={u.id}
                className="p-5 rounded-2xl bg-[#080a0f] border border-white/5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center font-bold font-mono text-xs text-white">
                    {u.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      u.clockedIn
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {u.clockedIn ? 'Clocked In' : 'Off Duty'}
                  </span>
                </div>

                <div>
                  <div className="text-xs font-bold text-white">{u.name}</div>
                  <div className="text-[10px] text-zinc-500 font-mono">{u.designation}</div>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-zinc-400">
                  <span>Shift: 10:00 AM – 4:30 PM</span>
                  <span className="text-white font-bold">{u.clockInTime || '10:00 AM'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
