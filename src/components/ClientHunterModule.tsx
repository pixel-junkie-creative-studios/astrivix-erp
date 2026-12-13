'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { ClientHunterLead } from '@/types';
import { BorderBeam } from './ui/BorderBeam';
import {
  Target,
  Shield,
  ArrowRight,
  Search,
  CheckCircle2,
  Copy,
  Layers,
  Sparkles,
  Briefcase,
  Check,
  MapPin,
  Globe,
  Phone,
  Star,
  Download,
  Play,
  RotateCw,
  Send,
  Zap,
  Gauge,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';

interface ScrapedLead {
  id: string;
  companyName: string;
  category: string;
  city: string;
  website: string;
  phone: string;
  rating: number;
  reviewsCount: number;
  detectedFriction: string;
  technicalAudit: {
    loadTimeSec: number;
    sslValid: boolean;
    missingHeaders: string[];
    bounceRiskPercent: number;
    score: number;
  };
  hiringSignal: string;
  estimatedBudget: string;
  decisionMaker: string;
  dealScore: number;
  recommendedRetainerTier: string;
}

export const ClientHunterModule: React.FC = () => {
  const { leads, currentUser, sendChatMessage } = useErp();
  const [activeMainMode, setActiveMainMode] = useState<'vetted' | 'gmaps'>('vetted');
  const [selectedLead, setSelectedLead] = useState<ClientHunterLead>(leads[0]);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [activePitchTab, setActivePitchTab] = useState<'email' | 'whatsapp'>('email');
  const [senderPersona, setSenderPersona] = useState<'founder' | 'akshay' | 'romy'>('akshay');
  const [isGenerating, setIsGenerating] = useState(false);
  const [qwenPitches, setQwenPitches] = useState<Record<string, { emailSubject: string; emailBody: string; whatsappMessage: string; dealScore: number }>>({});
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Google Maps & Technical Audit Scanner States
  const [scanQuery, setScanQuery] = useState('FinTech & SaaS');
  const [scanCity, setScanCity] = useState('Bangalore / Dubai');
  const [isScanning, setIsScanning] = useState(false);
  const [discoveredLeads, setDiscoveredLeads] = useState<ScrapedLead[]>([
    {
      id: 'disc-1',
      companyName: 'Apex HealthTech Global',
      category: 'Digital Health & Clinical SaaS',
      city: 'Dubai (DIFC) / Bangalore',
      website: 'https://apexhealth.ae',
      phone: '+971 4 312 8890',
      rating: 4.1,
      reviewsCount: 164,
      detectedFriction: 'Customer reviews cite frequent mobile checkout crashes and booking sync drops.',
      technicalAudit: {
        loadTimeSec: 4.8,
        sslValid: true,
        missingHeaders: ['Content-Security-Policy', 'Strict-Transport-Security'],
        bounceRiskPercent: 42,
        score: 58,
      },
      hiringSignal: 'Active posting for Lead Frontend Engineer (₹24L/yr salary) open for 72 days.',
      estimatedBudget: '₹14,50,000',
      decisionMaker: 'Tariq Al-Mansoor (Chief Executive Officer)',
      dealScore: 92,
      recommendedRetainerTier: 'Tier 3: Executive Partner (₹18L/mo)',
    },
    {
      id: 'disc-2',
      companyName: 'Zephyr Logistics & Supply',
      category: 'Freight & Fleet Operations',
      city: 'Bangalore (Indiranagar)',
      website: 'https://zephyrfreight.in',
      phone: '+91 80 4455 6677',
      rating: 3.9,
      reviewsCount: 88,
      detectedFriction: 'Users repeatedly complain about laggy shipment tracking on 4G cellular data.',
      technicalAudit: {
        loadTimeSec: 5.6,
        sslValid: true,
        missingHeaders: ['X-Frame-Options', 'Content-Security-Policy'],
        bounceRiskPercent: 54,
        score: 46,
      },
      hiringSignal: 'Recruiting Full-Stack Next.js Developer & Logistics Ops Manager.',
      estimatedBudget: '₹8,50,000',
      decisionMaker: 'Kavita Menon (Head of Operations & Logistics)',
      dealScore: 86,
      recommendedRetainerTier: 'Tier 2: Scale Retainer (₹8.5L/mo)',
    },
    {
      id: 'disc-3',
      companyName: 'Starlight Bio Therapeutics',
      category: 'Bioinformatics & Research Labs',
      city: 'Bangalore / Singapore',
      website: 'https://starlightbio.io',
      phone: '+65 6789 0123',
      rating: 4.8,
      reviewsCount: 42,
      detectedFriction: 'Legacy monolithic architecture slowing down clinical trials data exports.',
      technicalAudit: {
        loadTimeSec: 3.4,
        sslValid: true,
        missingHeaders: ['Permissions-Policy'],
        bounceRiskPercent: 28,
        score: 72,
      },
      hiringSignal: 'Seeking dedicated external engineering team for FDA-compliant data portal.',
      estimatedBudget: '₹18,00,000',
      decisionMaker: 'Dr. Arthur Vance (VP of Technology)',
      dealScore: 95,
      recommendedRetainerTier: 'Tier 3: Executive Partner (₹18L/mo)',
    },
  ]);

  // Run live lead scan endpoint
  const handleRunScan = async () => {
    setIsScanning(true);
    try {
      const res = await fetch('/api/hunter/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche: scanQuery, city: scanCity }),
      });
      const data = await res.json();
      if (data.leads && data.leads.length > 0) {
        setDiscoveredLeads(data.leads);
        setActionNotice(`Scanned and audited ${data.leads.length} high-intent enterprise targets via gosom + Lighthouse!`);
        setTimeout(() => setActionNotice(null), 4000);
      }
    } catch (err) {
      console.error('Scan error:', err);
    } finally {
      setIsScanning(false);
    }
  };

  // Generate live pitch via local Qwen 2.5 Coder
  const handleGenerateQwenPitch = async (lead: ClientHunterLead | ScrapedLead) => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/hunter/generate-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prospect: {
            companyName: lead.companyName,
            category: (lead as any).category || (lead as any).signalSource,
            city: (lead as any).city || 'Bangalore',
            website: (lead as any).website || 'https://example.com',
            detectedFriction: lead.detectedFriction,
            decisionMaker: lead.decisionMaker,
            technicalAudit: (lead as any).technicalAudit || { loadTimeSec: 4.6, sslValid: true, bounceRiskPercent: 40 },
            hiringSignal: (lead as any).hiringSignal || 'Unfilled engineering seats',
            estimatedBudget: lead.estimatedBudget,
          },
          senderPersona,
        }),
      });

      const data = await res.json();
      if (data.pitch) {
        setQwenPitches((prev) => ({
          ...prev,
          [lead.id]: data.pitch,
        }));
        setActionNotice(`Synthesized custom proposal for ${lead.companyName} via local Qwen 2.5 Coder 7B ($0.00 cost)!`);
        setTimeout(() => setActionNotice(null), 4000);
      }
    } catch (err) {
      console.error('Pitch generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Share pitch into Team Chat
  const handleShareToTeamChat = (lead: ClientHunterLead) => {
    const pitch = qwenPitches[lead.id];
    const text = pitch
      ? `[Outbound Campaign Proposal]\nTarget: ${lead.companyName} (${lead.decisionMaker})\nBudget Tier: ${lead.estimatedBudget}\n\nEmail Draft:\nSubject: ${pitch.emailSubject}\n${pitch.emailBody}\n\nWhatsApp Message:\n${pitch.whatsappMessage}`
      : `[Client Prospect Vetted]\nTarget: ${lead.companyName}\nFriction: ${lead.detectedFriction}\nBudget: ${lead.estimatedBudget}\nDecision Maker: ${lead.decisionMaker}`;

    const overrideSender = senderPersona === 'founder'
      ? { id: 'user-founder', name: 'Dwaiiypayan Chakrabhorthy', role: 'founder' as const, icon: 'founder' }
      : senderPersona === 'romy'
      ? { id: 'user-romy', name: 'Romy Roy', role: 'operations' as const, icon: 'advisory' }
      : { id: 'user-akshay', name: 'Akshay Kamal', role: 'bdm' as const, icon: 'growth' };

    sendChatMessage(text, 'general-strategy', overrideSender);

    setActionNotice('Dispatched proposal directly to Team Chat for executive review!');
    setTimeout(() => setActionNotice(null), 3000);
  };

  const copyToClipboard = (text: string, type: 'email' | 'whatsapp') => {
    navigator.clipboard.writeText(text);
    if (type === 'email') {
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    } else {
      setCopiedWhatsApp(true);
      setTimeout(() => setCopiedWhatsApp(false), 2000);
    }
  };

  // Active pitch for selected lead
  const currentQwenPitch = qwenPitches[selectedLead.id];

  const defaultEmail = `Subject: Note regarding ${selectedLead.companyName}'s technical velocity & client retention

Hi ${selectedLead.decisionMaker.split(' ')[0]},

I noticed ${selectedLead.companyName} is dealing with ${selectedLead.detectedFriction.toLowerCase()}.

Instead of carrying a ₹18L+/yr full-time recruitment cost with multi-month onboarding delays, our team at Astrivix Corp (astrivix.in) steps in on a flexible executive retainer. We deploy edge-native engineering with sub-50ms latency and fix these exact customer bottlenecks within 14 days.

Happy to send over our architecture teardown or jump on a 10-minute screen walkthrough.

Best,
${senderPersona === 'founder' ? 'Dwaiiypayan Chakrabhorthy\nFounder & Managing Director, Astrivix Corp\nfounder@astrivix.in' : senderPersona === 'romy' ? 'Romy Roy\nCo-Founder & Head of Operations, Astrivix Corp\nromy.ops@astrivix.in' : 'Akshay Kamal\nCo-Founder & Head of Business Development, Astrivix Corp\nakshay.bde@astrivix.in'}`;

  const defaultWhatsApp = `Hi ${selectedLead.decisionMaker.split(' ')[0]}, saw ${selectedLead.companyName}'s customer bottleneck around ${selectedLead.detectedFriction.toLowerCase()}. We engineered an edge-native fix at Astrivix Corp that resolves this in 14 days without hiring delays. Open to a 5-minute preview? - ${senderPersona === 'founder' ? 'Dwaiiypayan' : senderPersona === 'romy' ? 'Romy' : 'Akshay'}, Astrivix Corp`;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in font-sans">
      
      {/* Action Notification */}
      {actionNotice && (
        <div className="p-3 bg-lime-500/15 border border-lime-500/30 text-lime-300 text-xs font-mono rounded-2xl flex items-center gap-2 animate-in fade-in shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-lime-400" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Header Row */}
      <div className="p-6 rounded-[28px] bg-[#141624] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xl">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Client Hunter &amp; Automated Acquisition Engine
            </h1>
            <span className="text-[11px] font-mono text-lime-300 bg-lime-500/20 border border-lime-500/30 px-2.5 py-0.5 rounded-full font-bold">
              Qwen 2.5 Coder Active ($0.00)
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1 font-mono">
            gosom Google Maps Extractor • Lighthouse Technical Auditor • Competitor Churn Miner • Zero AI Slop
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1.5 bg-[#0e1017] p-1 rounded-full border border-white/[0.08] text-xs font-mono">
          <button
            onClick={() => setActiveMainMode('vetted')}
            className={`px-4 py-1.5 rounded-full transition font-semibold ${
              activeMainMode === 'vetted'
                ? 'bg-white text-black shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Vetted Pipeline ({leads.length})
          </button>
          <button
            onClick={() => setActiveMainMode('gmaps')}
            className={`px-4 py-1.5 rounded-full transition font-semibold flex items-center gap-1.5 ${
              activeMainMode === 'gmaps'
                ? 'bg-white text-black shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Map &amp; Technical Auditor</span>
          </button>
        </div>
      </div>

      {activeMainMode === 'gmaps' ? (
        /* GOOGLE MAPS + LIGHTHOUSE TECHNICAL AUDITOR SCANNER */
        <div className="space-y-6">
          <div className="p-6 rounded-[28px] bg-[#141624] border border-white/[0.08] shadow-2xl space-y-5">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-lime-500/10 border border-lime-500/30 flex items-center justify-center text-lime-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Local Business Discovery &amp; Technical Auditor
                  </h3>
                  <span className="text-[10px] font-mono text-lime-300">
                    gosom/google-maps-scraper + Lighthouse CI + Job Board Intent
                  </span>
                </div>
              </div>

              {/* Search Inputs */}
              <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap">
                <input
                  type="text"
                  value={scanQuery}
                  onChange={(e) => setScanQuery(e.target.value)}
                  placeholder="Niche (e.g. FinTech, SaaS, Dental)..."
                  className="px-3.5 py-1.5 rounded-xl bg-[#0e1017] border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400 w-44"
                />
                <input
                  type="text"
                  value={scanCity}
                  onChange={(e) => setScanCity(e.target.value)}
                  placeholder="Target City..."
                  className="px-3.5 py-1.5 rounded-xl bg-[#0e1017] border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-lime-400 w-36"
                />
                <button
                  onClick={handleRunScan}
                  disabled={isScanning}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-neutral-200 text-black font-bold text-xs transition flex items-center gap-2 whitespace-nowrap disabled:opacity-50 shadow-md"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                  <span>{isScanning ? 'Auditing Targets...' : 'Run Local Audit'}</span>
                </button>
              </div>
            </div>

            {/* Results Table with Real CWV & Technical Metrics */}
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-zinc-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">Company</th>
                    <th className="py-2.5 px-3">Rating / Reviews</th>
                    <th className="py-2.5 px-3">Lighthouse / Load Speed</th>
                    <th className="py-2.5 px-3">Detected Friction</th>
                    <th className="py-2.5 px-3">Hiring Intent</th>
                    <th className="py-2.5 px-3">Retainer Tier</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {discoveredLeads.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.02] transition">
                      <td className="py-3 px-3 font-bold text-white">
                        <div>{item.companyName}</div>
                        <span className="text-[10px] text-zinc-500 font-normal">{item.city}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="flex items-center gap-1 text-amber-400 font-bold">
                          <Star className="w-3 h-3 fill-amber-400" /> {item.rating} ({item.reviewsCount})
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            item.technicalAudit.loadTimeSec > 4.5
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}>
                            {item.technicalAudit.loadTimeSec}s 4G
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            {item.technicalAudit.bounceRiskPercent}% Bounce
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-zinc-300 text-[11px] max-w-[220px] truncate" title={item.detectedFriction}>
                        {item.detectedFriction}
                      </td>
                      <td className="py-3 px-3 text-lime-300 text-[11px] max-w-[180px] truncate" title={item.hiringSignal}>
                        {item.hiringSignal}
                      </td>
                      <td className="py-3 px-3 text-white font-bold font-mono">
                        {item.estimatedBudget}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleGenerateQwenPitch(item)}
                          disabled={isGenerating}
                          className="px-3 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-white font-bold text-[11px] transition flex items-center gap-1.5 ml-auto shadow-sm"
                        >
                          <Zap className="w-3 h-3 text-amber-300" />
                          <span>Qwen Pitch</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* VETTED LEADS & DUAL PROPOSAL SYNTHESIS CONSOLE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Leads List (7 Cols) */}
          <div className="lg:col-span-7 space-y-3.5">
            {leads.map((lead) => {
              const isSelected = selectedLead?.id === lead.id;
              const hasQwen = !!qwenPitches[lead.id];

              return (
                <div
                  key={lead.id}
                  onClick={() => setSelectedLead(lead)}
                  className={`p-5 rounded-[24px] border transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isSelected
                      ? 'border-lime-500 bg-[#171928] shadow-xl shadow-lime-950/20'
                      : 'border-white/[0.08] bg-[#141624] hover:border-white/[0.18]'
                  }`}
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white text-base">{lead.companyName}</span>
                      <span className="text-[10px] font-mono text-lime-300 bg-lime-500/15 border border-lime-500/25 px-2 py-0.5 rounded-md">
                        {lead.signalSource}
                      </span>
                      {hasQwen && (
                        <span className="text-[9px] font-mono text-emerald-300 bg-emerald-500/15 border border-emerald-500/25 px-1.5 py-0.2 rounded-full font-bold">
                          ✓ Qwen Ready
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2">
                      <span className="text-zinc-500 font-mono">Friction:</span> {lead.detectedFriction}
                    </p>

                    <div className="flex items-center gap-3 text-xs font-mono text-zinc-400 pt-1 flex-wrap">
                      <span>Decision Maker: <strong className="text-white">{lead.decisionMaker}</strong></span>
                      <span>•</span>
                      <span>Budget: <strong className="text-emerald-400">{lead.estimatedBudget}</strong></span>
                    </div>
                  </div>

                  {/* Right Status Badge & Generate Button */}
                  <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-2 shrink-0 sm:pl-4 sm:border-l sm:border-white/[0.06]">
                    <span className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-300 text-[10px] font-mono font-bold">
                      {lead.seat12SkepticVerdict}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGenerateQwenPitch(lead);
                      }}
                      disabled={isGenerating}
                      className="px-3 py-1 rounded-full bg-lime-600/30 hover:bg-lime-600 border border-lime-500/50 text-lime-200 hover:text-white text-[10px] font-mono font-bold transition flex items-center gap-1 shadow-sm"
                    >
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>{isGenerating && isSelected ? 'Generating...' : 'AI Pitch'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Qwen Pitch Console (5 Cols) */}
          <div className="lg:col-span-5 p-6 rounded-[28px] bg-[#141624] border border-white/[0.08] shadow-2xl space-y-4">
            
            {/* Console Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Qwen Outreach Generator</span>
                  <span className="text-[10px] font-mono text-lime-300 bg-lime-500/20 px-2 py-0.2 rounded-full">
                    $0.00 Local
                  </span>
                </h3>
                <p className="text-[11px] text-zinc-400 font-mono">
                  Target: <strong className="text-white">{selectedLead.companyName}</strong>
                </p>
              </div>

              {/* Persona Switcher ("Send As") */}
              <div className="flex items-center gap-1 bg-[#0c0d15] p-1 rounded-full border border-white/10 text-[10px] font-mono">
                <button
                  onClick={() => setSenderPersona('akshay')}
                  className={`px-2 py-0.5 rounded-full transition ${
                    senderPersona === 'akshay'
                      ? 'bg-lime-600 text-white font-bold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                  title="Send As Akshay Kamal (Head of BD)"
                >
                  Akshay
                </button>
                <button
                  onClick={() => setSenderPersona('romy')}
                  className={`px-2 py-0.5 rounded-full transition ${
                    senderPersona === 'romy'
                      ? 'bg-lime-600 text-white font-bold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                  title="Send As Romy Roy (Head of Operations)"
                >
                  Romy
                </button>
                <button
                  onClick={() => setSenderPersona('founder')}
                  className={`px-2 py-0.5 rounded-full transition ${
                    senderPersona === 'founder'
                      ? 'bg-amber-500 text-black font-bold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                  title="Send As Dwaiiypayan Chakrabhorthy (Founder & Managing Director)"
                >
                  Founder
                </button>
              </div>
            </div>

            {/* Email vs WhatsApp Format Switcher */}
            <div className="flex items-center justify-between gap-2 bg-[#0e1017] p-1 rounded-xl border border-white/[0.06] text-xs font-mono">
              <button
                onClick={() => setActivePitchTab('email')}
                className={`flex-1 py-1.5 rounded-lg text-center transition font-semibold ${
                  activePitchTab === 'email'
                    ? 'bg-white text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Executive Email Pitch
              </button>
              <button
                onClick={() => setActivePitchTab('whatsapp')}
                className={`flex-1 py-1.5 rounded-lg text-center transition font-semibold ${
                  activePitchTab === 'whatsapp'
                    ? 'bg-white text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                WhatsApp / LinkedIn DM
              </button>
            </div>

            {/* Display Body */}
            {activePitchTab === 'email' ? (
              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-[#0c0d15] border border-white/5 text-[11px] font-mono text-zinc-300">
                  <span className="text-zinc-500">Subject: </span>
                  <span className="text-white font-bold">
                    {currentQwenPitch?.emailSubject || `Note regarding ${selectedLead.companyName}'s engineering sprint & retention`}
                  </span>
                </div>
                <textarea
                  readOnly
                  rows={10}
                  value={currentQwenPitch?.emailBody || defaultEmail}
                  className="w-full p-3.5 rounded-2xl bg-[#0c0d15] border border-white/[0.08] text-white text-xs font-mono leading-relaxed resize-none focus:outline-none"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-mono text-emerald-300 flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Ready for 1-Click WhatsApp / LinkedIn Dispatch</span>
                </div>
                <textarea
                  readOnly
                  rows={8}
                  value={currentQwenPitch?.whatsappMessage || defaultWhatsApp}
                  className="w-full p-3.5 rounded-2xl bg-[#0c0d15] border border-white/[0.08] text-emerald-200 text-xs font-mono leading-relaxed resize-none focus:outline-none"
                />
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() =>
                  copyToClipboard(
                    activePitchTab === 'email'
                      ? currentQwenPitch?.emailBody || defaultEmail
                      : currentQwenPitch?.whatsappMessage || defaultWhatsApp,
                    activePitchTab
                  )
                }
                className="flex-1 py-2.5 rounded-full bg-white hover:bg-neutral-200 text-black font-bold text-xs transition flex items-center justify-center gap-2 shadow-md"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>
                  {activePitchTab === 'email'
                    ? copiedPitch ? 'Copied Email!' : 'Copy Email Pitch'
                    : copiedWhatsApp ? 'Copied WhatsApp!' : 'Copy WhatsApp DM'}
                </span>
              </button>

              <button
                onClick={() => handleShareToTeamChat(selectedLead)}
                className="px-4 py-2.5 rounded-full bg-[#1e2030] hover:bg-[#282a3e] border border-white/10 text-white font-semibold text-xs transition flex items-center gap-1.5"
                title="Post pitch to Team Chat"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Team Chat</span>
              </button>

              <button
                onClick={() => handleGenerateQwenPitch(selectedLead)}
                disabled={isGenerating}
                className="p-2.5 rounded-full bg-lime-600/30 hover:bg-lime-600 border border-lime-500/50 text-lime-200 hover:text-white transition"
                title="Regenerate Pitch via Local Qwen"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Retainer Tier Recommendation */}
            <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/[0.04] flex items-center justify-between text-xs font-mono">
              <span className="text-zinc-500">Recommended Retainer:</span>
              <span className="text-amber-400 font-bold">
                {selectedLead.estimatedBudget.includes('14') || selectedLead.estimatedBudget.includes('18')
                  ? 'Tier 3: Executive Partner (₹18L/mo)'
                  : 'Tier 2: Scale Retainer (₹8.5L/mo)'}
              </span>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
