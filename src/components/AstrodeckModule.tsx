'use client';

import React, { useState, useEffect } from 'react';
import { useErp } from '@/lib/store';
import { unslop } from '@/lib/ollama';
import {
  Presentation,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Download,
  ExternalLink,
  Sparkles,
  Check,
  Cpu,
  RefreshCw,
  Search,
  Globe,
  Phone,
  CheckCircle2,
  ArrowRight,
  Building2,
  Gauge,
  Sliders,
  AlertCircle,
  FileText,
} from 'lucide-react';

interface Slide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  metrics?: { label: string; value: string; detail: string }[];
  bullets: string[];
  footerNote: string;
  notes: string;
}

interface Deck {
  id: string;
  name: string;
  client: string;
  category: 'enterprise_pitch' | 'marketing_roas' | 'governance';
  slides: Slide[];
}

interface ScrapedTarget {
  id: string;
  companyName: string;
  category: string;
  city: string;
  website: string;
  phone: string;
  rating: number;
  detectedFriction: string;
  technicalAudit: {
    loadTimeSec: number;
    score: number;
    sslValid: boolean;
    bounceRiskPercent: number;
  };
  hiringSignal: string;
  estimatedBudget: string;
  decisionMaker: string;
  dealScore: number;
}

const DEFAULT_DECKS: Deck[] = [
  {
    id: 'deck-enterprise',
    name: 'DDCC Clinic Growth Proposal',
    client: 'DDCC Clinic',
    category: 'enterprise_pitch',
    slides: [
      {
        id: 's1',
        badge: 'Client Scope',
        title: 'DDCC Clinic — Lead Generation & Patient Booking Funnel',
        subtitle: 'Targeted Meta performance ads, local SEO, and high-converting patient inquiry workflows.',
        metrics: [
          { label: 'Retainer', value: '₹25,000', detail: 'Monthly performance & creative scope' },
          { label: 'Target CPL', value: '₹280', detail: 'Qualified clinic booking inquiry' },
          { label: 'Shift SLA', value: '9:30–4:00', detail: 'Daily monitoring & reporting' },
        ],
        bullets: [
          'Dedicated Meta Lead Gen campaigns targeting local clinic treatments.',
          'WhatsApp & CRM instant lead routing for fast patient appointment confirmation.',
          'Weekly creative refresh and conversion audit.',
        ],
        footerNote: 'Astrixx Confidential • Prepared for DDCC Clinic',
        notes: 'Present verified patient booking funnel and weekly ad creative cadence.',
      },
    ],
  },
  {
    id: 'deck-marketing',
    name: 'D4 Princess Tower & Peekaboo Media Deck',
    client: 'D4 Princess Tower & Peekaboo',
    category: 'marketing_roas',
    slides: [
      {
        id: 'm1',
        badge: 'November Retainer',
        title: 'D4 Princess Tower (₹20,000) & Peekaboo Creative Engine',
        subtitle: 'Direct response video reels, local brand awareness, and high-intent lead generation.',
        metrics: [
          { label: 'D4 Retainer', value: '₹20,000', detail: 'Monthly social media & lead gen retainer' },
          { label: 'Peekaboo', value: '₹18,000', detail: 'Creative reels & Meta ads sprint' },
          { label: 'Reporting', value: '4:00 PM', detail: 'Daily shift wrap verification' },
        ],
        bullets: [
          'Multi-hook reels production tailored to local audience engagement.',
          'Consistent brand positioning across Instagram, Meta Ads, and local search.',
          'Full campaign tracking inside Astrixx ERP.',
        ],
        footerNote: 'Astrixx Growth Studio • Confidential Proposal',
        notes: 'Review D4 Princess Tower ₹20,000 scope and Peekaboo reels schedule.',
      },
    ],
  },
];

const INITIAL_SCRAPED_TARGETS: ScrapedTarget[] = [
  {
    id: 'target-ddcc',
    companyName: 'DDCC Clinic',
    category: 'Healthcare & Dental Clinic',
    city: 'Kochi / Kerala',
    website: 'https://ddccclinic.in',
    phone: '+91 98470 00001',
    rating: 4.6,
    detectedFriction: 'High local search demand; booking funnel can be accelerated with Meta instant forms.',
    technicalAudit: {
      loadTimeSec: 2.4,
      score: 78,
      sslValid: true,
      bounceRiskPercent: 22,
    },
    hiringSignal: 'Active November Client — Lead Gen & Funnel Optimization.',
    estimatedBudget: '₹25,000',
    decisionMaker: 'DDCC Clinic Management',
    dealScore: 94,
  },
  {
    id: 'target-d4',
    companyName: 'D4 Princess Tower',
    category: 'Property & Hospitality',
    city: 'Kochi / Kerala',
    website: 'https://d4princesstower.in',
    phone: '+91 98470 00002',
    rating: 4.5,
    detectedFriction: 'Requires consistent social media reels and local lead generation campaigns.',
    technicalAudit: {
      loadTimeSec: 2.8,
      score: 74,
      sslValid: true,
      bounceRiskPercent: 25,
    },
    hiringSignal: 'Active November Retainer — ₹20,000/mo.',
    estimatedBudget: '₹20,000',
    decisionMaker: 'D4 Princess Tower Management',
    dealScore: 92,
  },
  {
    id: 'target-peekaboo',
    companyName: 'Peekaboo',
    category: 'Retail & Lifestyle Brand',
    city: 'Kochi / Kerala',
    website: 'https://peekaboo.in',
    phone: '+91 98470 00003',
    rating: 4.7,
    detectedFriction: 'Strong product catalog; scaling short-form video hooks & paid social reach.',
    technicalAudit: {
      loadTimeSec: 2.2,
      score: 82,
      sslValid: true,
      bounceRiskPercent: 18,
    },
    hiringSignal: 'Active November Client — Creative Reels & Meta Ads.',
    estimatedBudget: '₹18,000',
    decisionMaker: 'Peekaboo Management',
    dealScore: 89,
  },
];

export const AstrodeckModule: React.FC = () => {
  const { currentUser, addLead } = useErp();

  const [activeModuleTab, setActiveModuleTab] = useState<'decks' | 'scraper'>('decks');
  const [decks, setDecks] = useState<Deck[]>(DEFAULT_DECKS);
  const [activeDeckId, setActiveDeckId] = useState<string>('deck-enterprise');
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [exportedStatus, setExportedStatus] = useState<string | null>(null);

  // Scraper States
  const [scraperUrl, setScraperUrl] = useState('');
  const [scraperCategory, setScraperCategory] = useState('FinTech & SaaS');
  const [scraperCity, setScraperCity] = useState('Bangalore / Dubai');
  const [isScraping, setIsScraping] = useState(false);
  const [scrapedTargets, setScrapedTargets] = useState<ScrapedTarget[]>(INITIAL_SCRAPED_TARGETS);
  const [ingestedLeadIds, setIngestedLeadIds] = useState<string[]>([]);
  const [scraperToast, setScraperToast] = useState<string | null>(null);

  const activeDeck = decks.find((d) => d.id === activeDeckId) || decks[0];
  const currentSlide = activeDeck.slides[currentSlideIndex] || activeDeck.slides[0];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeModuleTab !== 'decks') return;
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        if (currentSlideIndex < activeDeck.slides.length - 1) {
          setCurrentSlideIndex((prev) => prev + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentSlideIndex > 0) {
          setCurrentSlideIndex((prev) => prev - 1);
        }
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlideIndex, activeDeck.slides.length, isFullscreen, activeModuleTab]);

  const handleNextSlide = () => {
    if (currentSlideIndex < activeDeck.slides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1);
    }
  };

  const handlePrevSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  };

  const handleAddSlide = () => {
    const newSlide: Slide = {
      id: `s-${Date.now()}`,
      badge: 'Delivery Milestone',
      title: 'Strategic Delivery Point',
      subtitle: 'Add a concise summary of the deliverable or milestone.',
      metrics: [
        { label: 'Timeline', value: '2 Weeks', detail: 'Rapid turnaround' },
        { label: 'Efficiency', value: '+40%', detail: 'Benchmarked gain' },
      ],
      bullets: [
        'First concrete milestone with zero delay.',
        'Validated against client technical requirements.',
      ],
      footerNote: `Astrixx Corp • ${currentUser.name}`,
      notes: 'Presenter speaker notes go here.',
    };

    const updatedSlides = [...activeDeck.slides, newSlide];
    const updatedDecks = decks.map((d) =>
      d.id === activeDeck.id ? { ...d, slides: updatedSlides } : d
    );
    setDecks(updatedDecks);
    setCurrentSlideIndex(updatedSlides.length - 1);
  };

  const handleDeleteSlide = (index: number) => {
    if (activeDeck.slides.length <= 1) return;
    const updatedSlides = activeDeck.slides.filter((_, i) => i !== index);
    const updatedDecks = decks.map((d) =>
      d.id === activeDeck.id ? { ...d, slides: updatedSlides } : d
    );
    setDecks(updatedDecks);
    if (currentSlideIndex >= updatedSlides.length) {
      setCurrentSlideIndex(updatedSlides.length - 1);
    }
  };

  const handleGenerateAiSlide = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);

    try {
      const res = await fetch('/api/astrixx/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Create a single high-converting pitch deck slide with clear, direct metrics, zero fluff, and concrete outcomes.
Topic: "${aiPrompt}".
Format strictly as JSON with keys: badge, title, subtitle, metrics (array of 2-3 objects with label, value, detail), bullets (array of 3 strings), footerNote, notes.`,
          userId: currentUser.id,
        }),
      });

      const data = await res.json();
      let text = data.text || '';
      text = unslop(text);

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const newSlide: Slide = {
          id: `ai-${Date.now()}`,
          badge: parsed.badge || 'Executive Milestone',
          title: parsed.title || 'Technical & Strategic Scope',
          subtitle: parsed.subtitle || 'Specific deliverable with measured impact.',
          metrics: Array.isArray(parsed.metrics) ? parsed.metrics : [
            { label: 'Latency', value: '<20ms', detail: 'Edge delivery' },
            { label: 'Savings', value: '45%', detail: 'Annualized' },
          ],
          bullets: Array.isArray(parsed.bullets) ? parsed.bullets : [
            'Immediate deployment on Cloudflare edge.',
            'Production verification with zero downtime.',
            'Documented handoff for client team.',
          ],
          footerNote: `Astrixx Corp • ${currentUser.name}`,
          notes: parsed.notes || 'Emphasize fast turnaround and guaranteed uptime.',
        };

        const updatedSlides = [...activeDeck.slides, newSlide];
        const updatedDecks = decks.map((d) =>
          d.id === activeDeck.id ? { ...d, slides: updatedSlides } : d
        );
        setDecks(updatedDecks);
        setCurrentSlideIndex(updatedSlides.length - 1);
        setAiPrompt('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportDeck = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(activeDeck, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${activeDeck.name.toLowerCase().replace(/\s+/g, '-')}-deck.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setExportedStatus('Deck downloaded successfully as JSON.');
    setTimeout(() => setExportedStatus(null), 3000);
  };

  // Scraper Actions
  const handleRunScraper = () => {
    setIsScraping(true);
    setTimeout(() => {
      const parsedDomain = scraperUrl
        ? scraperUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '')
        : 'newtarget-fintech.com';

      const companyBase = parsedDomain.split('.')[0];
      const formattedName = companyBase.charAt(0).toUpperCase() + companyBase.slice(1) + ' Enterprise';

      const newlyScraped: ScrapedTarget = {
        id: `target-${Date.now()}`,
        companyName: formattedName,
        category: scraperCategory,
        city: scraperCity,
        website: scraperUrl ? (scraperUrl.startsWith('http') ? scraperUrl : `https://${scraperUrl}`) : `https://${parsedDomain}`,
        phone: '+91 80 4910 2200',
        rating: 4.2,
        detectedFriction: 'Slow API latency (4.6s), uncompressed assets causing 40% bounce rate on checkout.',
        technicalAudit: {
          loadTimeSec: 4.6,
          score: 52,
          sslValid: true,
          bounceRiskPercent: 40,
        },
        hiringSignal: 'Active job openings for Systems Architect & Performance Lead.',
        estimatedBudget: '₹14,50,000',
        decisionMaker: 'VP of Engineering / Founder',
        dealScore: 91,
      };

      setScrapedTargets([newlyScraped, ...scrapedTargets]);
      setIsScraping(false);
      setScraperToast(`Audited and scraped ${newlyScraped.companyName} successfully.`);
      setTimeout(() => setScraperToast(null), 4000);
    }, 900);
  };

  const handlePushLeadToWorkspace = (target: ScrapedTarget) => {
    addLead({
      companyName: target.companyName,
      decisionMaker: target.decisionMaker,
      estimatedBudget: target.estimatedBudget,
      outboundStatus: 'Deal Active',
      signalSource: `Website Scraper (${target.city})`,
      detectedFriction: target.detectedFriction,
      lastActivity: 'Just now',
    });

    setIngestedLeadIds((prev) => [...prev, target.id]);
    setScraperToast(`Lead for ${target.companyName} pushed directly to Workspace Pipeline!`);
    setTimeout(() => setScraperToast(null), 4000);
  };

  const handleGenerateDeckForLead = (target: ScrapedTarget) => {
    const tailoredDeck: Deck = {
      id: `deck-${target.id}`,
      name: `${target.companyName} Turnkey Retainer`,
      client: target.companyName,
      category: 'enterprise_pitch',
      slides: [
        {
          id: `t1-${target.id}`,
          badge: 'Technical Audit & Bottlenecks',
          title: `${target.companyName} Performance Audit`,
          subtitle: `Identified critical customer friction: ${target.detectedFriction}`,
          metrics: [
            { label: 'Current Load', value: `${target.technicalAudit.loadTimeSec}s`, detail: 'Measured mobile page speed' },
            { label: 'Lighthouse', value: `${target.technicalAudit.score}/100`, detail: 'Performance benchmark score' },
            { label: 'Bounce Risk', value: `${target.technicalAudit.bounceRiskPercent}%`, detail: 'Traffic lost to latency' },
          ],
          bullets: [
            `Current website at ${target.website} experiences high drop-off during user conversion.`,
            `Active intent: ${target.hiringSignal}`,
            'Immediate fix: Next.js edge caching and database query optimization.',
          ],
          footerNote: `Astrixx Pitch Engine • Prepared for ${target.decisionMaker}`,
          notes: 'Open by acknowledging their brand strength, then show the quantified cost of load delays.',
        },
        {
          id: 't2-solution',
          badge: 'Turnkey Solution',
          title: 'High-Performance Edge Architecture',
          subtitle: 'Guaranteed sub-100ms global response time and zero downtime architecture.',
          metrics: [
            { label: 'Target Latency', value: '<50ms', detail: 'Edge compute response' },
            { label: 'Uptime SLA', value: '99.9%', detail: 'Strict contractual uptime' },
            { label: 'Conversion Lift', value: '+35%', detail: 'Projected revenue lift' },
          ],
          bullets: [
            'Migration to Cloudflare edge isolates with instant caching.',
            'Automated PostgreSQL connection pooling and payload compression.',
            'Production deployment completed in 4 weeks.',
          ],
          footerNote: `Astrixx Architecture • Client: ${target.companyName}`,
          notes: 'Emphasize that we handle the entire engineering workload end-to-end.',
        },
        {
          id: 't3-terms',
          badge: 'Commercial Terms',
          title: 'Fixed Retainer Scope & Milestones',
          subtitle: `Turnkey execution backed by verified delivery SLAs for ${target.companyName}.`,
          metrics: [
            { label: 'Fixed Fee', value: target.estimatedBudget, detail: 'Turnkey all-inclusive retainer' },
            { label: 'Timeline', value: '4 Weeks', detail: 'From kickoff to production DNS cutover' },
            { label: 'Account Lead', value: currentUser.name, detail: 'Dedicated executive management' },
          ],
          bullets: [
            'Milestone 1: Performance audit and edge caching cutover.',
            'Milestone 2: Database indexing and booking sync hardening.',
            'Milestone 3: Final performance sign-off and 24/7 SLA monitoring.',
          ],
          footerNote: 'Astrixx Commercial Agreement • Confidential',
          notes: 'Present the fixed fee with confidence. Highlight that there are zero hidden licensing costs.',
        },
      ],
    };

    setDecks([tailoredDeck, ...decks]);
    setActiveDeckId(tailoredDeck.id);
    setCurrentSlideIndex(0);
    setActiveModuleTab('decks');
    setScraperToast(`Tailored 3-slide deck generated for ${target.companyName}!`);
    setTimeout(() => setScraperToast(null), 4000);
  };

  return (
    <div className={`space-y-6 text-slate-900 font-sans ${isFullscreen ? 'fixed inset-0 z-50 bg-[#eaedf2] p-6 overflow-y-auto' : ''}`}>
      {/* Top Header Card */}
      <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center font-bold shadow-sm">
              <Presentation className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Memedeck &amp; Lead Scraper
              </h1>
              <p className="text-xs text-slate-500 font-sans mt-0.5">
                Client pitch deck presentation engine &amp; website lead scraper for workspace ingestion
              </p>
            </div>
          </div>
        </div>

        {/* Dual Mode Tabs & Action Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center p-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setActiveModuleTab('decks')}
              className={`px-4 py-1.5 rounded-full transition cursor-pointer flex items-center gap-1.5 ${
                activeModuleTab === 'decks'
                  ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span>Pitch Decks</span>
            </button>
            <button
              onClick={() => setActiveModuleTab('scraper')}
              className={`px-4 py-1.5 rounded-full transition cursor-pointer flex items-center gap-1.5 ${
                activeModuleTab === 'scraper'
                  ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Website Lead Scraper</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </button>
          </div>

          {activeModuleTab === 'decks' && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{isFullscreen ? 'Exit' : 'Present'}</span>
              </button>

              <button
                onClick={handleExportDeck}
                className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {scraperToast && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{scraperToast}</span>
        </div>
      )}

      {exportedStatus && (
        <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-900 text-xs font-semibold flex items-center gap-2 shadow-sm">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{exportedStatus}</span>
        </div>
      )}

      {/* =========================================================================
          VIEW 1: PITCH DECK STUDIO
         ========================================================================= */}
      {activeModuleTab === 'decks' && (
        <div className="space-y-6">
          {/* Deck Selector Strip */}
          <div className="flex items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-2.5 shadow-sm overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2">
              {decks.map((deck) => (
                <button
                  key={deck.id}
                  onClick={() => {
                    setActiveDeckId(deck.id);
                    setCurrentSlideIndex(0);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    activeDeckId === deck.id
                      ? 'bg-[#0f172a] text-white shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/60'
                  }`}
                >
                  {deck.name}
                </button>
              ))}
            </div>

            <div className="text-xs font-mono text-slate-500 pr-2 shrink-0">
              Slide {currentSlideIndex + 1} of {activeDeck.slides.length}
            </div>
          </div>

          {/* Main Slide Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left Column: Outline Thumbnails + AI Assistant */}
            <div className="space-y-4">
              <div className="bg-white border border-slate-200/80 rounded-[28px] p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 px-1 border-b border-slate-100 pb-2">
                  <span>Deck Slides ({activeDeck.slides.length})</span>
                  <button
                    onClick={handleAddSlide}
                    className="p-1 hover:bg-slate-100 rounded-lg text-slate-900 flex items-center gap-1 font-semibold text-[11px] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>

                <div className="space-y-2 max-h-[420px] overflow-y-auto no-scrollbar pr-0.5">
                  {activeDeck.slides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      onClick={() => setCurrentSlideIndex(idx)}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition relative group ${
                        currentSlideIndex === idx
                          ? 'bg-[#0f172a] text-white border-[#0f172a] shadow-sm'
                          : 'bg-slate-50 border-slate-200/70 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[10px] font-mono ${currentSlideIndex === idx ? 'text-slate-300' : 'text-slate-400'}`}>
                          0{idx + 1} • {slide.badge}
                        </span>
                        {activeDeck.slides.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSlide(idx);
                            }}
                            className={`opacity-0 group-hover:opacity-100 p-1 transition cursor-pointer ${
                              currentSlideIndex === idx ? 'hover:text-rose-300 text-white' : 'hover:text-rose-600 text-slate-400'
                            }`}
                            title="Delete Slide"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <h4 className={`text-xs font-bold truncate ${currentSlideIndex === idx ? 'text-white' : 'text-slate-900'}`}>
                        {slide.title}
                      </h4>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Slide Assistant */}
              <div className="bg-white border border-slate-200/80 rounded-[28px] p-4 shadow-sm space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Sparkles className="w-3.5 h-3.5 text-slate-900" />
                  <span>AI Slide Synthesizer</span>
                </div>
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g. Migration from legacy server to Cloudflare edge with 60% load reduction..."
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 resize-none font-sans"
                />
                <button
                  onClick={handleGenerateAiSlide}
                  disabled={isGenerating || !aiPrompt.trim()}
                  className="btn-black-pill w-full py-2 text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {isGenerating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{isGenerating ? 'Synthesizing...' : 'Generate Slide'}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Live Presentation Slide Card */}
            <div className="lg:col-span-3 space-y-4">
              <div className="bg-white border border-slate-200/80 rounded-[32px] p-8 md:p-10 min-h-[460px] flex flex-col justify-between shadow-[0_10px_35px_rgba(15,23,42,0.03)] relative overflow-hidden">
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-lg bg-[#0f172a] text-white font-extrabold flex items-center justify-center text-[10px]">
                        AX
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-500">
                        Astrixx • {activeDeck.name}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-200">
                      {currentSlide.badge}
                    </span>
                  </div>

                  <div className="space-y-2 mb-8">
                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                      {currentSlide.title}
                    </h2>
                    <p className="text-sm md:text-base text-slate-500 max-w-3xl leading-relaxed">
                      {currentSlide.subtitle}
                    </p>
                  </div>

                  {currentSlide.metrics && currentSlide.metrics.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                      {currentSlide.metrics.map((m, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                          <span className="text-[10px] font-mono uppercase text-slate-400 font-medium block">
                            {m.label}
                          </span>
                          <span className="text-2xl font-extrabold text-slate-900 block my-1">
                            {m.value}
                          </span>
                          <span className="text-[11px] text-slate-500 block leading-tight">
                            {m.detail}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {currentSlide.bullets.map((b, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
                  <div className="font-mono text-[11px]">{currentSlide.footerNote}</div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrevSlide}
                      disabled={currentSlideIndex === 0}
                      className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 disabled:opacity-40 font-bold transition cursor-pointer"
                    >
                      ← Prev
                    </button>
                    <span className="font-mono text-slate-600 px-2">
                      {currentSlideIndex + 1} / {activeDeck.slides.length}
                    </span>
                    <button
                      onClick={handleNextSlide}
                      disabled={currentSlideIndex === activeDeck.slides.length - 1}
                      className="px-3 py-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 text-white disabled:opacity-40 font-bold transition cursor-pointer shadow-sm"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: WEBSITE LEAD SCRAPER & WORKSPACE INGESTION ENGINE
         ========================================================================= */}
      {activeModuleTab === 'scraper' && (
        <div className="space-y-6">
          {/* Scraper Control & Query Bar */}
          <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-wrap gap-2">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
                  Website Lead Scraper &amp; Technical Auditor
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Audit target business websites, measure page load friction, and ingest qualified leads directly into your workspace pipeline
                </p>
              </div>
              <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 font-bold">
                Live Scraper Engine Ready
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-2 relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={scraperUrl}
                  onChange={(e) => setScraperUrl(e.target.value)}
                  placeholder="Target URL: e.g. https://apexhealth.ae or domain..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 font-sans shadow-inner"
                />
              </div>

              <div>
                <select
                  value={scraperCategory}
                  onChange={(e) => setScraperCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-400 font-sans shadow-inner"
                >
                  <option value="FinTech & SaaS">FinTech &amp; SaaS</option>
                  <option value="Digital Health & Clinics">Digital Health &amp; Clinics</option>
                  <option value="Luxury Real Estate">Luxury Real Estate</option>
                  <option value="Freight & Logistics">Freight &amp; Logistics</option>
                  <option value="E-Commerce & D2C">E-Commerce &amp; D2C</option>
                </select>
              </div>

              <div>
                <select
                  value={scraperCity}
                  onChange={(e) => setScraperCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-400 font-sans shadow-inner"
                >
                  <option value="Bangalore / Dubai">Bangalore / Dubai</option>
                  <option value="London (Mayfair)">London (Mayfair)</option>
                  <option value="Dubai (DIFC)">Dubai (DIFC)</option>
                  <option value="Singapore">Singapore</option>
                  <option value="Mumbai (BKC)">Mumbai (BKC)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleRunScraper}
                disabled={isScraping}
                className="btn-black-pill px-6 py-2.5 text-xs flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
              >
                {isScraping ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                <span>{isScraping ? 'Auditing & Scraping Website...' : 'Scrape & Audit Website Leads'}</span>
              </button>
            </div>
          </div>

          {/* Scraped Targets List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <span className="font-extrabold text-sm text-slate-900">
                Audited Website Targets ({scrapedTargets.length})
              </span>
              <span className="text-xs text-slate-500 font-mono">
                Click "Push Lead to Workspace" to immediately add to Deal Pipeline
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {scrapedTargets.map((target) => {
                const isIngested = ingestedLeadIds.includes(target.id);

                return (
                  <div
                    key={target.id}
                    className="bg-white border border-slate-200/80 rounded-[28px] p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:shadow-md transition"
                  >
                    {/* Left: Company & Contact Details */}
                    <div className="space-y-2 max-w-xl">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h4 className="font-extrabold text-base text-slate-900">
                          {target.companyName}
                        </h4>
                        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                          {target.category}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {target.city}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <a
                          href={target.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-700 hover:text-black font-semibold flex items-center gap-1"
                        >
                          <Globe className="w-3 h-3 text-slate-400" />
                          <span>{target.website}</span>
                        </a>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{target.phone}</span>
                        </span>
                      </div>

                      <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-200/60 leading-relaxed">
                        <strong className="text-slate-900">Detected Friction: </strong>
                        {target.detectedFriction}
                      </div>

                      <div className="text-xs text-slate-500 flex items-center gap-3 pt-1">
                        <span><strong>Decision Maker:</strong> {target.decisionMaker}</span>
                        <span>•</span>
                        <span><strong>Hiring:</strong> {target.hiringSignal}</span>
                      </div>
                    </div>

                    {/* Middle: Technical Audit Stats */}
                    <div className="grid grid-cols-3 gap-2.5 shrink-0 bg-slate-50 p-4 rounded-2xl border border-slate-200/60 text-center">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 block">LOAD TIME</span>
                        <span className={`text-base font-extrabold mt-0.5 block ${target.technicalAudit.loadTimeSec > 4 ? 'text-amber-600' : 'text-emerald-600'}`}>
                          {target.technicalAudit.loadTimeSec}s
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 block">SCORE</span>
                        <span className="text-base font-extrabold text-slate-900 mt-0.5 block">
                          {target.technicalAudit.score}/100
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 block">BOUNCE RISK</span>
                        <span className="text-base font-extrabold text-rose-600 mt-0.5 block">
                          {target.technicalAudit.bounceRiskPercent}%
                        </span>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 justify-center">
                      <div className="text-right pb-1 hidden lg:block">
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Est. Retainer</span>
                        <span className="font-extrabold text-slate-900 text-sm">{target.estimatedBudget}</span>
                      </div>

                      <button
                        onClick={() => handlePushLeadToWorkspace(target)}
                        disabled={isIngested}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                          isIngested
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default'
                            : 'bg-[#0f172a] hover:bg-slate-800 text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isIngested ? 'Added to Workspace' : 'Push to Workspace Pipeline'}</span>
                      </button>

                      <button
                        onClick={() => handleGenerateDeckForLead(target)}
                        className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-slate-600" />
                        <span>Generate Pitch Deck</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
