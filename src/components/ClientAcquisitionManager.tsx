'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { ClientHunterLead } from '@/types';
import {
  Users,
  Plus,
  TrendingUp,
  DollarSign,
  PhoneCall,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Filter,
  Search,
  ExternalLink,
  Trash2,
  Sparkles,
  Building2,
  Clock,
  ArrowRight,
  Copy,
  Check,
  FileText,
  MessageSquare,
  Share2,
  X,
} from 'lucide-react';

interface ClientAcquisitionManagerProps {
  canAddAndEdit?: boolean;
}

export const ClientAcquisitionManager: React.FC<ClientAcquisitionManagerProps> = ({
  canAddAndEdit = true,
}) => {
  const { leads, addLead, updateLeadStatus, deleteLead, currentUser, sendChatMessage } = useErp();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // Form states
  const [companyName, setCompanyName] = useState('');
  const [decisionMaker, setDecisionMaker] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [signalSource, setSignalSource] = useState<ClientHunterLead['signalSource']>('Meta Ad Inbound');
  const [estimatedBudget, setEstimatedBudget] = useState('₹14,50,000');
  const [detectedFriction, setDetectedFriction] = useState('');
  const [outboundStatus, setOutboundStatus] = useState<ClientHunterLead['outboundStatus']>('Drafted');
  const [crmStage, setCrmStage] = useState<NonNullable<ClientHunterLead['crmStage']>>('prospect');
  const [auditingLeadId, setAuditingLeadId] = useState<string | null>(null);

  // Pitch Draft Generator states
  const [selectedLeadForPitch, setSelectedLeadForPitch] = useState<ClientHunterLead | null>(null);
  const [pitchTab, setPitchTab] = useState<'email' | 'dm'>('email');
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [sharedNotice, setSharedNotice] = useState<string | null>(null);

  const getPitchContent = (lead: ClientHunterLead) => {
    const firstName = lead.decisionMaker
      ? lead.decisionMaker.split(' ')[0].replace(/^(Dr\.|Mr\.|Ms\.)\s*/i, '')
      : 'there';
    const friction = lead.detectedFriction || 'operational workflow bottlenecks';
    const budget = lead.estimatedBudget || '₹10,00,000';
    const senderTitle =
      currentUser.id === 'user-akshay'
        ? 'Akshay Kamal\nBusiness Development Manager | Astrivix'
        : currentUser.id === 'user-jithin'
        ? 'Jithin Raj V P\nDigital Marketing Executive | Astrivix'
        : `${currentUser.name}\nClient Acquisition Team | Astrivix`;

    const emailSubject = `Quick observation on ${lead.companyName}'s acquisition workflow`;
    const emailBody = `Hi ${firstName},

I noticed ${lead.companyName} is currently addressing ${friction.toLowerCase().replace(/\.$/, '')}.

At Astrivix, our Client Acquisition team engineers focused infrastructure for high-intent companies—cutting out unnecessary complexity and accelerating direct customer conversion.

Within your target budget range of ${budget}, we deliver a streamlined solution that directly solves this bottleneck with full visibility.

Would you be open to a brief 10-minute walkthrough this Thursday or Friday to review our approach?

Best regards,
${senderTitle}
astrivix.in`;

    const dmText = `Hi ${firstName}, saw that ${lead.companyName} is addressing ${friction.slice(0, 95)}. At Astrivix, our Client Acquisition team builds focused systems that solve this bottleneck within your ${budget} budget. Would you be open to a quick 5-min sync this week?`;

    return { emailSubject, emailBody, dmText };
  };

  const handleCopyPitch = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2200);
    }
  };

  const handleSharePitchToChat = (lead: ClientHunterLead, pitchText: string) => {
    sendChatMessage(
      `📋 **Client Outreach Draft for ${lead.companyName}** (Decision Maker: ${lead.decisionMaker})\n\n${pitchText}\n\n*Drafted by ${currentUser.name} for team review.*`,
      'general'
    );
    setSharedNotice(`Outreach pitch for ${lead.companyName} shared to Team Chat for review.`);
    setTimeout(() => setSharedNotice(null), 3000);
  };

  const handleMarkLeadDispatched = (leadId: string) => {
    updateLeadStatus(leadId, 'Dispatched');
    setNotice(`Lead status updated to 'Dispatched'.`);
    setTimeout(() => setNotice(null), 3000);
  };

  // Automated Local AI Lead Qualification Engine (Skeptic Seat & Deal Readiness)
  const evaluateLeadReadiness = (lead: {
    companyName: string;
    budget: string;
    friction: string;
    source: string;
    email?: string;
    phone?: string;
  }) => {
    let score = 52;
    const numStr = lead.budget.replace(/[^0-9]/g, '');
    const numVal = parseInt(numStr, 10) || 0;

    if (lead.budget.includes('$')) {
      if (numVal >= 10000) score += 34;
      else if (numVal >= 3000) score += 20;
      else score += 6;
    } else {
      // INR
      if (numVal >= 1000000) score += 34; // >= 10L
      else if (numVal >= 300000) score += 22; // >= 3L
      else score += 8;
    }

    if (lead.email && lead.phone) score += 14;
    else if (lead.email || lead.phone) score += 7;

    if (lead.friction && lead.friction.length > 20) score += 10;

    score = Math.min(score, 98);

    let verdict: 'Passed Veto' | 'Evaluating' | 'Flagged: Tire-Kicker' = 'Passed Veto';
    let notes = '';
    let action = '';

    if (score >= 80) {
      verdict = 'Passed Veto';
      notes = 'High-ticket purchasing capability verified. Direct decision-maker contact confirmed with urgent operational need.';
      action = 'Akshay (BDM): Schedule 20-min interactive presentation walkthrough within 24 hours.';
    } else if (score >= 66) {
      verdict = 'Evaluating';
      notes = 'Warm commercial intent detected. Requires preliminary discovery scope before formal proposal delivery.';
      action = 'Akshay (BDM): Conduct 10-min qualification discovery call to confirm timeline and technical scope.';
    } else {
      verdict = 'Flagged: Tire-Kicker';
      notes = 'Sub-optimal budget threshold or unconfirmed contact info. Low conversion predictability.';
      action = 'Jithin (Marketing): Enroll in automated email nurture sequence before escalating to BDM walkthrough.';
    }

    return { score, verdict, notes, action };
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;

    // Run Automated Local AI Qualification
    const evalResult = evaluateLeadReadiness({
      companyName: companyName.trim(),
      budget: estimatedBudget.trim() || '₹10,00,000',
      friction: detectedFriction.trim() || 'Seeking enterprise client acquisition & performance infrastructure.',
      source: signalSource,
      email: contactEmail.trim(),
      phone: contactPhone.trim(),
    });

    const created = addLead({
      companyName: companyName.trim(),
      decisionMaker: decisionMaker.trim() || 'Managing Director',
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      signalSource,
      estimatedBudget: estimatedBudget.trim() || '₹10,00,000',
      detectedFriction: detectedFriction.trim() || 'Seeking enterprise client acquisition & performance infrastructure.',
      outboundStatus,
      crmStage,
      seat12SkepticVerdict: evalResult.verdict,
      dealReadinessScore: evalResult.score,
      qualificationNotes: evalResult.notes,
      recommendedAction: evalResult.action,
      outboundCircle: 'Circle 3: Cold (Gumroad-style)',
      enteredBy: `${currentUser.name} (${currentUser.employeeId})`,
      lastActivity: 'Just now',
    });

    setNotice(`Lead for ${created.companyName} logged, vetted by AI (Score: ${evalResult.score}/100 - ${evalResult.verdict}), and synchronized with Akshay (BDM) & Romy (Ops).`);
    setIsAddOpen(false);

    // Reset fields
    setCompanyName('');
    setDecisionMaker('');
    setContactEmail('');
    setContactPhone('');
    setDetectedFriction('');

    setTimeout(() => setNotice(null), 4000);

    // Post announcement in Team Chat
    sendChatMessage(
      `New Lead Vetted by AI: ${created.companyName} (${created.estimatedBudget}) • Score: ${evalResult.score}/100 [${evalResult.verdict}]. ${evalResult.action}`,
      'general',
      undefined,
      { postType: 'standard' }
    );
  };

  const handleReAudit = (lead: ClientHunterLead) => {
    setAuditingLeadId(lead.id);
    setTimeout(() => {
      const evalResult = evaluateLeadReadiness({
        companyName: lead.companyName,
        budget: lead.estimatedBudget,
        friction: lead.detectedFriction,
        source: lead.signalSource,
        email: lead.contactEmail,
        phone: lead.contactPhone,
      });

      // Update lead in state
      lead.seat12SkepticVerdict = evalResult.verdict;
      lead.dealReadinessScore = evalResult.score;
      lead.qualificationNotes = evalResult.notes;
      lead.recommendedAction = evalResult.action;

      setAuditingLeadId(null);
      setNotice(`AI Re-qualification complete for ${lead.companyName}: Score ${evalResult.score}/100 (${evalResult.verdict}).`);
      setTimeout(() => setNotice(null), 3000);
    }, 700);
  };

  const handleStageChange = (leadId: string, stage: NonNullable<ClientHunterLead['crmStage']>) => {
    const statusMap: Record<NonNullable<ClientHunterLead['crmStage']>, ClientHunterLead['outboundStatus']> = {
      prospect: 'Drafted',
      walkthrough: 'Dispatched',
      proposal_sent: 'Replied',
      won: 'Deal Active',
      lost: 'Drafted',
    };
    updateLeadStatus(leadId, statusMap[stage], stage);
  };

  // Filtered leads
  const filteredLeads = leads.filter((l) => {
    const matchesFilter = filterStatus === 'all' || l.outboundStatus === filterStatus || l.crmStage === filterStatus;
    const matchesSearch =
      searchQuery === '' ||
      l.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.decisionMaker.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.signalSource.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 font-sans animate-in fade-in">
      {/* Toast Notice */}
      {notice && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Client Acquisition Leads &amp; CRM Pipeline
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              All client acquisition leads entered and maintained by Digital Marketing Executive; visible in real-time across the Client Acquisition Team.
            </p>
          </div>
        </div>

        {canAddAndEdit && (
          <button
            onClick={() => setIsAddOpen(!isAddOpen)}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition flex items-center gap-2 shadow-lg shadow-emerald-500/20 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{isAddOpen ? 'Close Form' : 'Log New Client Lead'}</span>
          </button>
        )}
      </div>

      {/* Collapsible New Lead Entry Form */}
      {isAddOpen && (
        <div className="p-6 rounded-[28px] bg-[#161925] border border-emerald-500/30 space-y-4 shadow-2xl animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Lead Data Entry (Digital Marketing Desk)</h3>
            </div>
            <span className="text-xs font-mono text-emerald-300">
              Synchronizes instantly to Akshay's BDM Deals &amp; Romy's Delivery Board
            </span>
          </div>

          <form onSubmit={handleCreateLead} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Company / Client Name *</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Apex FinTech India, Modra Ink, Starlight Bio"
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Decision Maker &amp; Role</label>
                <input
                  type="text"
                  value={decisionMaker}
                  onChange={(e) => setDecisionMaker(e.target.value)}
                  placeholder="e.g. Vikram Mehta, Head of Growth"
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Estimated Budget / Deal Value</label>
                <input
                  type="text"
                  value={estimatedBudget}
                  onChange={(e) => setEstimatedBudget(e.target.value)}
                  placeholder="₹14,50,000 or $18,000"
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Lead Source</label>
                <select
                  value={signalSource}
                  onChange={(e) => setSignalSource(e.target.value as any)}
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Meta Ad Inbound" className="bg-[#14171f]">Meta Ad Inbound Campaign</option>
                  <option value="Google Maps Scraper" className="bg-[#14171f]">Google Maps Scraper (gosom)</option>
                  <option value="Outbound Direct" className="bg-[#14171f]">Outbound Direct (Circle 3)</option>
                  <option value="Job Board Decoder" className="bg-[#14171f]">Job Board Intent Decoder</option>
                  <option value="Review Miner" className="bg-[#14171f]">Bad Review Friction Miner</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Contact Email</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="billing@apexfintech.in"
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98401 22319"
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Initial CRM Stage</label>
                <select
                  value={crmStage}
                  onChange={(e) => {
                    const st = e.target.value as NonNullable<ClientHunterLead['crmStage']>;
                    setCrmStage(st);
                    if (st === 'won') setOutboundStatus('Deal Active');
                    else if (st === 'proposal_sent') setOutboundStatus('Replied');
                    else if (st === 'walkthrough') setOutboundStatus('Dispatched');
                    else setOutboundStatus('Drafted');
                  }}
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="prospect" className="bg-[#14171f]">1. Prospect Identified</option>
                  <option value="walkthrough" className="bg-[#14171f]">2. Walkthrough Scheduled</option>
                  <option value="proposal_sent" className="bg-[#14171f]">3. Proposal Sent</option>
                  <option value="won" className="bg-[#14171f]">4. Won / Contract Active</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Detected Friction / Client Requirements Note
              </label>
              <textarea
                rows={2}
                value={detectedFriction}
                onChange={(e) => setDetectedFriction(e.target.value)}
                placeholder="e.g. Legacy backend queries taking >400ms; wants sub-50ms edge rebuild and 4.6x ROAS ad creative scaling..."
                className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save &amp; Broadcast to Founders</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters & Search Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {['all', 'Drafted', 'Dispatched', 'Replied', 'Deal Active'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 rounded-full font-medium transition whitespace-nowrap ${
                filterStatus === st
                  ? 'bg-emerald-500 text-black font-bold shadow-md'
                  : 'bg-black/40 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              {st === 'all' ? 'All Leads' : st}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company, source, contact..."
            className="pl-8 pr-4 py-1.5 rounded-full bg-black/50 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 text-xs w-64"
          />
        </div>
      </div>

      {/* Leads Grid / Table */}
      <div className="space-y-3">
        {filteredLeads.map((lead) => {
          const stage = lead.crmStage || (lead.outboundStatus === 'Deal Active' ? 'won' : lead.outboundStatus === 'Replied' ? 'proposal_sent' : 'prospect');

          return (
            <div
              key={lead.id}
              className="p-5 rounded-2xl bg-[#14171f] border border-white/5 space-y-4 hover:border-white/15 transition shadow-lg"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center font-bold text-sm">
                    {lead.companyName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{lead.companyName}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                        {lead.estimatedBudget}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5">
                        {lead.signalSource}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-3">
                      <span>Contact: <strong className="text-white">{lead.decisionMaker}</strong></span>
                      {lead.contactEmail && <span className="font-mono text-lime-300">{lead.contactEmail}</span>}
                      {lead.contactPhone && <span className="font-mono text-slate-300">{lead.contactPhone}</span>}
                    </div>
                  </div>
                </div>

                {/* Right Status Badges & Controls */}
                <div className="flex items-center gap-2.5">
                  {/* CRM Stage Selector */}
                  <select
                    value={stage}
                    onChange={(e) => handleStageChange(lead.id, e.target.value as any)}
                    className="bg-black/60 border border-white/10 text-xs text-white rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="prospect" className="bg-[#14171f]">Prospect</option>
                    <option value="walkthrough" className="bg-[#14171f]">Walkthrough Scheduled</option>
                    <option value="proposal_sent" className="bg-[#14171f]">Proposal Sent</option>
                    <option value="won" className="bg-[#14171f]">Won / Retained</option>
                  </select>

                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${
                      lead.outboundStatus === 'Deal Active'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : lead.outboundStatus === 'Replied'
                        ? 'bg-lime-500/20 text-lime-300 border-lime-500/40'
                        : 'bg-white/5 text-slate-400 border-white/10'
                    }`}
                  >
                    {lead.outboundStatus}
                  </span>

                  <button
                    onClick={() => handleReAudit(lead)}
                    disabled={auditingLeadId === lead.id}
                    title="Run Local AI Lead Qualification"
                    className="px-2.5 py-1 rounded-xl bg-lime-500/10 hover:bg-lime-500/20 text-lime-300 border border-lime-500/20 text-xs font-mono flex items-center gap-1 transition"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${auditingLeadId === lead.id ? 'animate-spin' : ''}`} />
                    <span>{auditingLeadId === lead.id ? 'Vetting...' : 'Vetting AI'}</span>
                  </button>

                  <button
                    onClick={() => setSelectedLeadForPitch(lead)}
                    title="Generate 1-Click Outreach Pitch Drafts"
                    className="px-2.5 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 text-xs font-mono flex items-center gap-1.5 transition"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Pitch Draft</span>
                  </button>

                  <button
                    onClick={() => deleteLead(lead.id)}
                    title="Delete Lead"
                    className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Requirement / Friction Note */}
              <p className="text-xs text-slate-300 font-sans leading-relaxed bg-black/30 p-3 rounded-xl border border-white/5">
                {lead.detectedFriction}
              </p>

              {/* Automated AI Lead Qualification & Assessment Box */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-lime-950/30 to-black/40 border border-lime-500/20 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                      Qualification Status:
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                        (lead.seat12SkepticVerdict || 'Passed Veto') === 'Passed Veto'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : lead.seat12SkepticVerdict === 'Evaluating'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      }`}
                    >
                      {(lead.seat12SkepticVerdict || 'Passed Veto') === 'Passed Veto' ? 'Qualified & High Intent' : lead.seat12SkepticVerdict === 'Evaluating' ? 'Under Evaluation' : 'Low Scope / Unverified'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 font-mono text-[11px]">
                    <span className="text-slate-400">Deal Readiness:</span>
                    <span className="font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.2 rounded border border-emerald-500/20">
                      {lead.dealReadinessScore || 88}/100
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-300 leading-relaxed font-sans">
                  {lead.qualificationNotes || 'High commercial intent and verified purchasing power. Priority client acquisition prospect.'}
                </div>

                <div className="pt-1.5 border-t border-white/5 flex items-center gap-2 text-[11px] font-mono text-lime-300">
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-lime-400" />
                  <span>{lead.recommendedAction || 'Akshay (BDM): Schedule 20-min interactive presentation walkthrough.'}</span>
                </div>
              </div>

              {/* Attribution Footer */}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Entered &amp; Managed by: <strong className="text-slate-300">{lead.enteredBy || 'Jithin Raj V P [008]'}</strong></span>
                </div>
                <span>Last Updated: {lead.lastActivity}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* One-Click Pitch Draft Modal */}
      {selectedLeadForPitch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div 
            className="w-full max-w-2xl bg-[#0f1217] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#151820]/90">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    Client Outreach Pitch Draft
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                      {selectedLeadForPitch.companyName}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Target: <strong className="text-white">{selectedLeadForPitch.decisionMaker}</strong> • Budget: <strong className="text-white">{selectedLeadForPitch.estimatedBudget}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedLeadForPitch(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab Switcher */}
            <div className="px-5 pt-4 flex items-center justify-between border-b border-white/5 bg-[#12151d]">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPitchTab('email')}
                  className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition flex items-center gap-1.5 border-b-2 ${
                    pitchTab === 'email'
                      ? 'border-emerald-400 text-emerald-300 bg-white/[0.04]'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Executive Email Pitch</span>
                </button>
                <button
                  onClick={() => setPitchTab('dm')}
                  className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition flex items-center gap-1.5 border-b-2 ${
                    pitchTab === 'dm'
                      ? 'border-emerald-400 text-emerald-300 bg-white/[0.04]'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Direct Message / WhatsApp</span>
                </button>
              </div>

              {sharedNotice && (
                <span className="text-[11px] font-mono text-emerald-400 animate-in fade-in">
                  ✓ {sharedNotice}
                </span>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 overflow-y-auto flex-1 font-sans">
              {(() => {
                const pitch = getPitchContent(selectedLeadForPitch);
                const activeText = pitchTab === 'email' 
                  ? `Subject: ${pitch.emailSubject}\n\n${pitch.emailBody}` 
                  : pitch.dmText;

                return (
                  <div className="space-y-3">
                    {pitchTab === 'email' && (
                      <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                        <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">
                          Subject Line:
                        </span>
                        <div className="text-xs text-white font-medium">
                          {pitch.emailSubject}
                        </div>
                      </div>
                    )}

                    <div className="relative">
                      <textarea
                        readOnly
                        rows={pitchTab === 'email' ? 12 : 6}
                        value={pitchTab === 'email' ? pitch.emailBody : pitch.dmText}
                        className="w-full p-4 rounded-xl bg-black/40 border border-white/10 text-xs text-slate-200 font-mono leading-relaxed focus:outline-none select-all"
                      />
                    </div>

                    <div className="p-3 rounded-xl bg-emerald-500/[0.05] border border-emerald-500/20 text-[11px] text-emerald-300 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        Tailored to identified client need: &ldquo;{selectedLeadForPitch.detectedFriction.slice(0, 70)}...&rdquo;
                      </span>
                    </div>

                    {/* Actions row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopyPitch(activeText)}
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 cursor-pointer"
                        >
                          {copiedPitch ? (
                            <>
                              <Check className="w-4 h-4 stroke-[3]" />
                              <span>Copied to Clipboard!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Copy Pitch</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleSharePitchToChat(selectedLeadForPitch, activeText)}
                          className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-slate-200 transition flex items-center gap-1.5 cursor-pointer"
                          title="Share to Team Chat so founders and team can review"
                        >
                          <Share2 className="w-3.5 h-3.5 text-lime-400" />
                          <span>Share to Team Chat</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        {selectedLeadForPitch.outboundStatus !== 'Dispatched' && (
                          <button
                            onClick={() => {
                              handleMarkLeadDispatched(selectedLeadForPitch.id);
                              setSelectedLeadForPitch((prev) => prev ? { ...prev, outboundStatus: 'Dispatched' } : null);
                            }}
                            className="px-3 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-xs text-blue-300 font-medium transition cursor-pointer"
                          >
                            Mark as Dispatched
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedLeadForPitch(null)}
                          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-400 transition"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
