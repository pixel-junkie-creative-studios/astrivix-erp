'use client';

import React, { useState, useRef } from 'react';
import { useErp } from '@/lib/store';
import { AstrixxMarketerModule } from './AstrixxMarketerModule';
import { CollaborationFloor } from './CollaborationFloor';
import { ClockOutModal } from './ClockOutModal';
import { GlassStatsCard } from './ui/GlassStatsCard';
import { GlassHeaderBanner } from './ui/GlassHeaderBanner';
import {
  FileText,
  Users,
  MessageSquare,
  Bot,
  Send,
  Upload,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Paperclip,
  Image as ImageIcon,
  Trash2,
  Eye,
  ExternalLink,
  Search,
  Filter,
  Phone,
  Mail,
  Building2,
  Calendar,
  Shield,
  Layers,
} from 'lucide-react';

export function JithinMarketingDashboard() {
  const {
    currentUser,
    leads,
    addLead,
    updateLeadStatus,
    dailyDrops,
    submitDailyDrop,
    clockIn,
    clockOut,
  } = useErp();

  // 4 Primary Clean Tabs
  const [activeTab, setActiveTab] = useState<'daily_report' | 'client_leads' | 'astrixx_marketer' | 'team_chat'>('daily_report');

  const [isClockOutModalOpen, setIsClockOutModalOpen] = useState(false);

  // Daily Report Submission Form State
  const [reportWins, setReportWins] = useState('');
  const [reportHours, setReportHours] = useState('10:00 AM – 4:30 PM');
  const [reportLeadsCount, setReportLeadsCount] = useState<number>(0);
  const [reportBlockers, setReportBlockers] = useState('');
  const [reportTomorrow, setReportTomorrow] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<{ name: string; url: string; type: string; size?: string }[]>([]);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [reportSuccessNotice, setReportSuccessNotice] = useState<string | null>(null);

  // New Lead Entry Form State
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [newLeadCompany, setNewLeadCompany] = useState('');
  const [newLeadContact, setNewLeadContact] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadNiche, setNewLeadNiche] = useState('Aesthetic Clinics');
  const [newLeadNotes, setNewLeadNotes] = useState('');
  const [newLeadStage, setNewLeadStage] = useState<'Drafted' | 'Dispatched' | 'Replied' | 'Deal Active'>('Drafted');
  const [leadSearchQuery, setLeadSearchQuery] = useState('');

  // Handle local file / image attachment for Daily Report
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        const sizeKb = Math.round(file.size / 1024);
        const sizeStr = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

        setAttachedFiles((prev) => [
          ...prev,
          {
            name: file.name,
            url,
            type: file.type.startsWith('image/') ? 'image' : 'document',
            size: sizeStr,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Submit Jithin's Daily Report
  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportWins.trim()) return;

    setIsSubmittingReport(true);

    setTimeout(() => {
      submitDailyDrop({
        department: 'Digital Marketing & Client Acquisition',
        wins: reportWins,
        workingHours: reportHours,
        leadCount: Number(reportLeadsCount) || 0,
        blockers: reportBlockers || 'None reported.',
        planTomorrow: reportTomorrow || 'Follow up on active leads and scale outreach.',
        metrics: `${reportLeadsCount} Leads Acquired | Hours: ${reportHours}`,
        mediaAttachments: attachedFiles,
        tags: ['Marketing', 'Client Acquisition'],
      });

      setReportWins('');
      setReportBlockers('');
      setReportTomorrow('');
      setReportLeadsCount(0);
      setAttachedFiles([]);
      setIsSubmittingReport(false);
      setReportSuccessNotice('Daily Report submitted successfully! Logged for Operations & BDM review.');
      setTimeout(() => setReportSuccessNotice(null), 5000);
    }, 400);
  };

  // Submit New Lead
  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadCompany.trim()) return;

    addLead({
      companyName: newLeadCompany,
      decisionMaker: newLeadContact || 'Business Owner',
      contactPhone: newLeadPhone,
      contactEmail: newLeadEmail,
      signalSource: newLeadNiche,
      detectedFriction: newLeadNotes || 'Acquired via outbound marketing & scraper workflow.',
      estimatedBudget: '₹4,50,000',
      outboundStatus: newLeadStage,
      lastActivity: 'Just now',
    });

    setNewLeadCompany('');
    setNewLeadContact('');
    setNewLeadPhone('');
    setNewLeadEmail('');
    setNewLeadNotes('');
    setShowAddLeadModal(false);
  };

  // Filter leads acquired
  const filteredLeads = leads.filter((l) => {
    const q = leadSearchQuery.toLowerCase();
    return (
      l.companyName.toLowerCase().includes(q) ||
      (l.decisionMaker && l.decisionMaker.toLowerCase().includes(q)) ||
      (l.signalSource && l.signalSource.toLowerCase().includes(q))
    );
  });

  // Jithin's own reports history
  const jithinReports = dailyDrops.filter(
    (d) => d.userId === 'user-jithin' || d.userName.toLowerCase().includes('jithin')
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans pb-16">
      {/* Frosted Glass Header Greeting Banner (Admin Dashboard V2) */}
      <GlassHeaderBanner
        userName={currentUser.name || 'Jithin Raj'}
        roleTitle="Digital Marketing Executive • Client Acquisition Team"
        onAddNewLead={() => setShowAddLeadModal(true)}
        onOpenReport={() => setActiveTab('daily_report')}
      />

      {/* 4 Frosted Glass Stat Cards with Framer Motion Springs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassStatsCard
          title="Leads Acquired"
          value={leads.length}
          change="+18% vs target"
          isPositive={true}
          icon={Users}
          subtitle="Verified decision makers"
          gradient="from-emerald-500/15 to-teal-500/5"
          onClick={() => setActiveTab('client_leads')}
        />
        <GlassStatsCard
          title="Daily Working Hours"
          value={currentUser.clockedIn ? 'Clocked In' : 'Shift Ready'}
          change="10:00 – 4:30"
          isPositive={true}
          icon={Clock}
          subtitle="6.5 hours shift window"
          gradient="from-sky-500/15 to-blue-500/5"
          onClick={() => {
            if (currentUser.clockedIn) {
              setIsClockOutModalOpen(true);
            } else {
              clockIn();
            }
          }}
        />
        <GlassStatsCard
          title="Daily Reports Filed"
          value={jithinReports.length}
          change="100% on time"
          isPositive={true}
          icon={FileText}
          subtitle="Reviewed by Operations & BDM"
          gradient="from-amber-500/15 to-orange-500/5"
          onClick={() => setActiveTab('daily_report')}
        />
        <GlassStatsCard
          title="Astrixx AI Marketer"
          value="Online"
          change="Qwen 2.5 Coder"
          isPositive={true}
          icon={Bot}
          subtitle="Local scrapers & copy generation"
          gradient="from-purple-500/15 to-indigo-500/5"
          onClick={() => setActiveTab('astrixx_marketer')}
        />
      </div>

      {/* Header Profile & Attendance Bar */}
      <div className="glass-card p-5 rounded-3xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-black flex items-center justify-center font-bold text-lg font-mono shrink-0 shadow-lg shadow-emerald-500/20">
              JR
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white tracking-tight">Jithin Raj V P</h1>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold">
                  EMP ID: 008
                </span>
              </div>
              <div className="text-xs text-zinc-400 font-mono mt-0.5">
                Digital Marketing Executive · Client Acquisition Team
              </div>
              <div className="text-[11px] text-zinc-500 font-mono flex items-center gap-2 mt-1">
                <span>Leads: Akshay Kamal (BDM) &amp; Romy Roy (Operations)</span>
                <span>•</span>
                <span className="text-emerald-400 font-semibold">Shift: 10:00 AM – 4:30 PM</span>
              </div>
            </div>
          </div>

          {/* Attendance Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-black/40 border border-white/10 font-mono text-xs">
              <Clock className="w-4 h-4 text-emerald-400" />
              <div className="text-left">
                <span className="text-[9px] text-zinc-500 block leading-none uppercase">Status</span>
                <span className="text-white font-bold">{currentUser.clockedIn ? 'Clocked In' : 'Clocked Out'}</span>
              </div>
            </div>

            <button
              onClick={() => {
                if (currentUser.clockedIn) {
                  setIsClockOutModalOpen(true);
                } else {
                  clockIn();
                }
              }}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold font-mono transition shadow-md cursor-pointer ${
                currentUser.clockedIn
                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25'
                  : 'bg-emerald-500 text-black hover:bg-emerald-400'
              }`}
            >
              {currentUser.clockedIn ? 'Clock Out' : 'Clock In (10:00 AM)'}
            </button>
          </div>
        </div>

        {/* 4 Clean Navigation Tabs with Smooth Glass Styling */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 border-t border-white/[0.06]">
          <button
            onClick={() => setActiveTab('daily_report')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'daily_report'
                ? 'bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20'
                : 'bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Daily Report &amp; Attachments</span>
          </button>

          <button
            onClick={() => setActiveTab('client_leads')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'client_leads'
                ? 'bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20'
                : 'bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Client Leads ({leads.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('astrixx_marketer')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'astrixx_marketer'
                ? 'bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20'
                : 'bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Astrixx Marketer (Qwen AI)</span>
          </button>

          <button
            onClick={() => setActiveTab('team_chat')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'team_chat'
                ? 'bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20'
                : 'bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Team Chat</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: DAILY REPORT & ATTACHMENTS SUBMISSION */}
      {/* ========================================================================= */}
      {activeTab === 'daily_report' && (
        <div className="space-y-6">
          {reportSuccessNotice && (
            <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{reportSuccessNotice}</span>
            </div>
          )}

          {/* Submission Form */}
          <div className="p-6 rounded-3xl bg-[#0d0f17] border border-white/10 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Daily Report Submission</h3>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Submit daily tasks, work proof, leads acquired, and attached images/documents before 4:30 PM.
                </p>
              </div>
              <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-white/5 text-zinc-300 border border-white/10">
                Deadline: Today prior to 4:30 PM
              </span>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-zinc-400 font-semibold block">
                    WORKING HOURS TODAY *
                  </label>
                  <input
                    type="text"
                    required
                    value={reportHours}
                    onChange={(e) => setReportHours(e.target.value)}
                    placeholder="e.g. 10:00 AM – 4:30 PM"
                    className="w-full px-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-zinc-400 font-semibold block">
                    NEW LEADS ACQUIRED TODAY (COUNT)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={reportLeadsCount}
                    onChange={(e) => setReportLeadsCount(Number(e.target.value))}
                    placeholder="e.g. 8"
                    className="w-full px-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-zinc-400 font-semibold block">
                  TASKS COMPLETED TODAY / KEY WINS *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reportWins}
                  onChange={(e) => setReportWins(e.target.value)}
                  placeholder="Detail what was accomplished today (e.g. Meta ads campaign launched, 15 local clinics audited, 12 cold WhatsApp messages sent)..."
                  className="w-full px-4 py-3 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-zinc-400 font-semibold block">
                    BLOCKERS / HELP NEEDED FROM AKSHAY (BDM) OR ROMY (OPS)
                  </label>
                  <textarea
                    rows={2}
                    value={reportBlockers}
                    onChange={(e) => setReportBlockers(e.target.value)}
                    placeholder="Any blockers, missing ad creative assets, or questions..."
                    className="w-full px-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-zinc-400 font-semibold block">
                    PLAN FOR TOMORROW
                  </label>
                  <textarea
                    rows={2}
                    value={reportTomorrow}
                    onChange={(e) => setReportTomorrow(e.target.value)}
                    placeholder="Top 2-3 focus tasks for the next working day..."
                    className="w-full px-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              {/* Attach Images & Documents */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-mono text-zinc-400 font-semibold block">
                  ATTACH WORK PROOF (IMAGES, AD SCREENSHOTS, DOCUMENTS, PDFS)
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="px-4 py-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-300 hover:text-white cursor-pointer transition flex items-center gap-2">
                    <Upload className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Upload Images / Documents</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    PNG, JPG, PDF or spreadsheets
                  </span>
                </div>

                {/* Previews of attached files */}
                {attachedFiles.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                    {attachedFiles.map((file, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          {file.type === 'image' ? (
                            <img
                              src={file.url}
                              alt={file.name}
                              className="w-9 h-9 rounded-lg object-cover shrink-0 border border-white/10"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center shrink-0 text-emerald-400">
                              <FileText className="w-4 h-4" />
                            </div>
                          )}
                          <div className="overflow-hidden">
                            <div className="text-xs font-bold text-white truncate">{file.name}</div>
                            <div className="text-[10px] text-zinc-500 font-mono">{file.size}</div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          className="p-1 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          title="Remove file"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSubmittingReport || !reportWins.trim()}
                  className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-bold text-xs transition flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmittingReport ? 'Submitting Report...' : 'Submit Daily Report to Founders'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Past Daily Reports History */}
          <div className="p-6 rounded-3xl bg-[#0d0f17] border border-white/10 space-y-4">
            <h3 className="text-base font-bold text-white">Your Submitted Reports History</h3>

            {jithinReports.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500 font-mono">
                No reports submitted yet. Use the form above to submit your first daily report.
              </div>
            ) : (
              <div className="space-y-4">
                {jithinReports.map((report) => (
                  <div
                    key={report.id}
                    className="p-5 rounded-2xl bg-[#080a0f] border border-white/5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{report.timestamp}</span>
                        {report.workingHours && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-zinc-400">
                            {report.workingHours}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {report.reviewStatus === 'approved' ? (
                          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Approved by {report.reviewedBy || 'Founders'}</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            Pending Founder Review
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-[11px] font-mono text-zinc-400 block font-semibold">Accomplishments:</span>
                        <p className="text-zinc-200 mt-0.5 whitespace-pre-wrap">{report.wins}</p>
                      </div>

                      {report.blockers && report.blockers !== 'None reported.' && (
                        <div>
                          <span className="text-[11px] font-mono text-zinc-400 block font-semibold">Blockers:</span>
                          <p className="text-amber-300/90 mt-0.5">{report.blockers}</p>
                        </div>
                      )}

                      {report.planTomorrow && (
                        <div>
                          <span className="text-[11px] font-mono text-zinc-400 block font-semibold">Next Day Plan:</span>
                          <p className="text-zinc-300 mt-0.5">{report.planTomorrow}</p>
                        </div>
                      )}
                    </div>

                    {/* Attached files preview */}
                    {report.mediaAttachments && report.mediaAttachments.length > 0 && (
                      <div className="pt-2 border-t border-white/5 space-y-2">
                        <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold">Attached Proof / Assets:</span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {report.mediaAttachments.map((att, i) => (
                            <a
                              key={i}
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/20 transition flex items-center gap-2"
                            >
                              {att.type === 'image' ? (
                                <img src={att.url} alt={att.name} className="w-7 h-7 rounded object-cover" />
                              ) : (
                                <FileText className="w-5 h-5 text-emerald-400 shrink-0" />
                              )}
                              <span className="text-[11px] text-zinc-300 truncate">{att.name}</span>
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
      {/* TAB 2: CLIENT LEADS ENTRY & PIPELINE */}
      {/* ========================================================================= */}
      {activeTab === 'client_leads' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-[#0d0f17] border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Client Acquisition Leads</h3>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Enter new leads acquired via Google Maps scraping, meta ads, and outbound prospecting.
                </p>
              </div>

              <button
                onClick={() => setShowAddLeadModal(true)}
                className="px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Lead</span>
              </button>
            </div>

            {/* Search filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search leads by company name, contact person, or industry..."
                value={leadSearchQuery}
                onChange={(e) => setLeadSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            {/* Leads Table */}
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-xs font-mono">
                <thead className="text-[10px] text-zinc-500 uppercase border-b border-white/5">
                  <tr>
                    <th className="py-3 px-4">Business / Client</th>
                    <th className="py-3 px-4">Decision Maker</th>
                    <th className="py-3 px-4">Phone / WhatsApp</th>
                    <th className="py-3 px-4">Industry / Niche</th>
                    <th className="py-3 px-4">Deal Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredLeads.map((lead) => (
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
                          <option value="Deal Active">Proposal Sent</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-[10px] text-zinc-500 font-mono">Synced to BDM</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Lead Modal */}
          {showAddLeadModal && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="w-full max-w-lg rounded-3xl bg-[#0d0f17] border border-white/10 p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h4 className="text-base font-bold text-white">Add New Acquired Lead</h4>
                  <button
                    onClick={() => setShowAddLeadModal(false)}
                    className="text-zinc-500 hover:text-white text-xs font-mono"
                  >
                    Close [ESC]
                  </button>
                </div>

                <form onSubmit={handleCreateLead} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-zinc-400 block font-semibold">COMPANY / BUSINESS NAME *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aura Dental Clinic Dubai"
                      value={newLeadCompany}
                      onChange={(e) => setNewLeadCompany(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono text-zinc-400 block font-semibold">CONTACT PERSON</label>
                      <input
                        type="text"
                        placeholder="e.g. Dr. Zayd Al-Mansoor"
                        value={newLeadContact}
                        onChange={(e) => setNewLeadContact(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-mono text-zinc-400 block font-semibold">PHONE / WHATSAPP</label>
                      <input
                        type="text"
                        placeholder="e.g. +971 50 123 4567"
                        value={newLeadPhone}
                        onChange={(e) => setNewLeadPhone(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono text-zinc-400 block font-semibold">EMAIL ADDRESS</label>
                      <input
                        type="email"
                        placeholder="contact@auradental.ae"
                        value={newLeadEmail}
                        onChange={(e) => setNewLeadEmail(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-mono text-zinc-400 block font-semibold">INDUSTRY / NICHE</label>
                      <select
                        value={newLeadNiche}
                        onChange={(e) => setNewLeadNiche(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="Aesthetic Clinics">Aesthetic Clinics</option>
                        <option value="Luxury Interior Design">Luxury Interior Design</option>
                        <option value="Real Estate">Real Estate</option>
                        <option value="FinTech">FinTech</option>
                        <option value="E-Commerce">E-Commerce</option>
                        <option value="Local Business">Local Business</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-zinc-400 block font-semibold">NOTES &amp; DETECTED FRICTION</label>
                    <textarea
                      rows={2}
                      placeholder="e.g. No online booking system, 5.2s mobile page load, high ad spend detected on Meta..."
                      value={newLeadNotes}
                      onChange={(e) => setNewLeadNotes(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddLeadModal(false)}
                      className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 text-xs font-mono"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs font-mono"
                    >
                      Save Lead
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ASTRIXX MARKETER (AI CO-PILOT POWERED BY LOCAL QWEN) */}
      {/* ========================================================================= */}
      {activeTab === 'astrixx_marketer' && (
        <AstrixxMarketerModule />
      )}

      {/* ========================================================================= */}
      {/* TAB 4: TEAM CHAT (COLLABORATION FLOOR) */}
      {/* ========================================================================= */}
      {activeTab === 'team_chat' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#0d0f17] border border-white/10 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Client Acquisition Team Channel</h3>
              <p className="text-[11px] text-zinc-400 font-mono">
                Direct communication with Akshay Kamal (BDM), Romy Roy (Operations), and Dwaiiypayan.
              </p>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
              Live &amp; Synced Locally
            </span>
          </div>

          <CollaborationFloor onOpenMemo={() => {}} />
        </div>
      )}

      {/* Clock Out Modal */}
      {isClockOutModalOpen && (
        <ClockOutModal
          isOpen={isClockOutModalOpen}
          onClose={() => setIsClockOutModalOpen(false)}
        />
      )}
    </div>
  );
}
