'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  ArrowUpRight,
  Search,
  Calendar,
  ChevronDown,
  Check,
  CreditCard,
  Building2,
  Clock,
  Sparkles,
  Download,
  Send,
  MoreVertical,
  SlidersHorizontal,
  FileText,
  Layers,
  Edit2,
  CheckCircle2,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useErp } from '@/lib/store';
import {
  ClientInvoiceGeneratorModal,
  ClientInvoiceData,
} from './ClientInvoiceGeneratorModal';

export const InvoicesModule: React.FC = () => {
  const { currentUser, sendChatMessage } = useErp();
  const [activeFilterStatus, setActiveFilterStatus] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState('#427-012');
  const [searchQuery, setSearchQuery] = useState('');
  const [paidNotification, setPaidNotification] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [previewInvoiceModalData, setPreviewInvoiceModalData] = useState<ClientInvoiceData | null>(null);

  // Dynamic Invoices list (Initial data + local updates)
  const [invoicesList, setInvoicesList] = useState<any[]>([
    {
      id: '#404-002',
      dueIn: 'in 2 days',
      status: 'Paid',
      amount: '$80,770.00',
      client: 'Vanguard Systems',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      contact: 'David Vance',
      role: 'VP Technology',
      items: [
        { title: 'Core Infrastructure Integration', amount: '$45,000.00' },
        { title: 'Performance Engineering & QA', amount: '$35,770.00' },
      ],
      subTotal: '$80,770.00',
      total: '$80,770.00',
      balanceDue: '$ 0.00',
      paidAt: '2026-10-28',
    },
    {
      id: '#426-001',
      dueIn: 'in 4 days',
      status: 'Viewed',
      amount: '$27,114.00',
      client: 'Apex FinTech',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      contact: 'Vikram Mehta',
      role: 'Head of Growth, Apex FinTech',
      items: [
        { title: 'Acquisition Funnel Optimization', amount: '$15,000.00' },
        { title: 'B2B Creative Asset Production', amount: '$12,114.00' },
      ],
      subTotal: '$27,114.00',
      total: '$27,114.00',
      balanceDue: '$27,114.00',
    },
    {
      id: '#427-012',
      dueIn: 'in 5 days',
      status: 'Unsent',
      amount: '$53,154.00',
      client: 'BlueRock',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
      contact: 'Maria Jones',
      role: 'CEO BlueRock Pvt Ltd',
      items: [
        { title: 'Concept Development', amount: '$10,630.80' },
        { title: 'CRM Development', amount: '$31,892.40' },
        { title: 'CRM Integration', amount: '$10,630.80' },
      ],
      subTotal: '$53,154.00',
      total: '$53,154.00',
      balanceDue: '$53,154.00',
    },
    {
      id: '#424-112',
      dueIn: 'in 16 days',
      status: 'Viewed',
      amount: '$61,223.00',
      client: 'Starlight Bio Labs',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
      contact: 'Dr. Aris Thorne',
      role: 'Director of Operations',
      items: [
        { title: 'Interactive Bio Simulation Deck', amount: '$35,000.00' },
        { title: 'Outbound Client Pipeline Retainer', amount: '$26,223.00' },
      ],
      subTotal: '$61,223.00',
      total: '$61,223.00',
      balanceDue: '$61,223.00',
    },
    {
      id: '#417-020',
      dueIn: 'in 19 days',
      status: 'Viewed',
      amount: '$7,311.00',
      client: 'Krypton Media',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
      contact: 'Elena Rostova',
      role: 'Creative Director',
      items: [
        { title: 'Social Video Ad Creatives', amount: '$7,311.00' },
      ],
      subTotal: '$7,311.00',
      total: '$7,311.00',
      balanceDue: '$7,311.00',
    },
  ]);

  const selectedInvoice = invoicesList.find((inv) => inv.id === selectedInvoiceId) || invoicesList[0];

  const parseAmount = (str: string) => {
    return parseFloat(str.replace(/[^0-9.]/g, '')) || 0;
  };

  const totalCollectedUSD = invoicesList
    .filter((inv) => inv.status === 'Paid')
    .reduce((acc, inv) => acc + parseAmount(inv.amount), 0);

  const totalPendingUSD = invoicesList
    .filter((inv) => inv.status !== 'Paid')
    .reduce((acc, inv) => acc + parseAmount(inv.amount), 0);

  const handleRecordPayment = (invId: string) => {
    const target = invoicesList.find((i) => i.id === invId);
    if (!target) return;

    const isAlreadyPaid = target.status === 'Paid';
    const nextStatus = isAlreadyPaid ? 'Unsent' : 'Paid';
    const nextBalance = isAlreadyPaid ? target.amount : '$ 0.00';

    const updated = invoicesList.map((inv) =>
      inv.id === invId
        ? {
            ...inv,
            status: nextStatus,
            balanceDue: nextBalance,
            paidAt: nextStatus === 'Paid' ? new Date().toISOString().split('T')[0] : undefined,
          }
        : inv
    );

    setInvoicesList(updated);

    if (nextStatus === 'Paid') {
      setPaidNotification(
        `Payment verified & settled for ${target.client} (${target.amount}). Invoice ${target.id} stamped as PAID.`
      );
      sendChatMessage(
        `💰 **Client Invoice Paid**: ${target.client} settled **${target.amount}** for ${target.id}. Recorded as Paid by ${currentUser.name}.`,
        'general'
      );
    } else {
      setPaidNotification(`Invoice ${target.id} status reopened.`);
    }

    setTimeout(() => setPaidNotification(null), 3500);
  };

  const handlePayOut = () => {
    setPaidNotification(`Instant settlement initiated for ${selectedInvoice.amount} via Corporate Wire.`);
    setTimeout(() => setPaidNotification(null), 3000);
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in">
      
      {/* Paid Notification Toast */}
      {paidNotification && (
        <div className="p-3 bg-white/10 border border-white/20 text-zinc-200 text-xs font-mono rounded-2xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-lime-400" />
          <span>{paidNotification}</span>
        </div>
      )}

      {/* Title Row (← Invoices & Create an invoice) */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <button className="w-8 h-8 rounded-full bg-[#161823] hover:bg-[#202330] flex items-center justify-center text-zinc-300 border border-white/5 transition">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Invoices
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button className="w-9 h-9 rounded-xl bg-[#161823] hover:bg-[#202330] flex items-center justify-center text-zinc-300 border border-white/5 transition">
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-semibold flex items-center gap-2 transition shadow-md"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Create an invoice</span>
          </button>
        </div>
      </div>

      {/* Top Metrics Row (Left 60% Stats & Timeline | Right 40% Instant Payout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Card: Overdue, Due within next month, Avg time with Avatar Timeline */}
        <div className="lg:col-span-7 p-6 rounded-[28px] bg-[#161823] border border-white/5 flex flex-col justify-between min-h-[190px]">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Total Collected (Paid)</span>
              </div>
              <div className="text-2xl font-bold text-emerald-300 mt-1 tabular-nums tracking-tight">
                $ {totalCollectedUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div>
              <div className="text-xs text-zinc-400 font-medium">Pending Client Balance</div>
              <div className="text-2xl font-bold text-white mt-1 tabular-nums tracking-tight">
                $ {totalPendingUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div>
              <div className="text-xs text-zinc-400 font-medium">Average Settlement Time</div>
              <div className="text-2xl font-bold text-white mt-1 tracking-tight flex items-baseline gap-1">
                <span>5</span>
                <span className="text-xs font-normal text-zinc-400">days</span>
              </div>
            </div>
          </div>

          {/* Monthly timeline track with Avatar clusters */}
          <div className="pt-5 border-t border-white/[0.04] space-y-2">
            <div className="grid grid-cols-4 text-xs text-zinc-400">
              <span>Sep</span>
              <span>Oct</span>
              <span className="text-lime-400 font-semibold">Nov</span>
              <span>Dec</span>
            </div>

            {/* Multi-segmented timeline track */}
            <div className="h-1 w-full bg-white/[0.06] rounded-full overflow-hidden flex">
              <div className="w-1/4 bg-lime-400" />
              <div className="w-1/4 bg-lime-400/30" />
              <div className="w-1/4 bg-lime-400" />
              <div className="w-1/4 bg-white/10" />
            </div>

            
            <div className="grid grid-cols-4 items-center pt-1">
              {/* Sep Cluster (5 avatars) */}
              <div className="flex -space-x-1.5">
                {[
                  'photo-1507003211169-0a1dd7228f2d',
                  'photo-1494790108377-be9c29b29330',
                  'photo-1500648767791-00dcc994a43e',
                  'photo-1472099645785-5658abf4ff4e',
                  'photo-1580489944761-15a19d654956',
                ].map((img, i) => (
                  <img
                    key={i}
                    src={`https://images.unsplash.com/${img}?w=60&auto=format&fit=crop&q=80`}
                    alt="Avatar"
                    className="w-5 h-5 rounded-full object-cover border border-[#0c0d14]"
                  />
                ))}
              </div>

              {/* Oct (Empty track) */}
              <div />

              {/* Nov Cluster (3 avatars) */}
              <div className="flex -space-x-1.5">
                {[
                  'photo-1500648767791-00dcc994a43e',
                  'photo-1494790108377-be9c29b29330',
                  'photo-1472099645785-5658abf4ff4e',
                ].map((img, i) => (
                  <img
                    key={i}
                    src={`https://images.unsplash.com/${img}?w=60&auto=format&fit=crop&q=80`}
                    alt="Avatar"
                    className="w-5 h-5 rounded-full object-cover border border-[#0c0d14]"
                  />
                ))}
              </div>

              {/* Dec Cluster (2 avatars) */}
              <div className="flex -space-x-1.5">
                {[
                  'photo-1507003211169-0a1dd7228f2d',
                  'photo-1580489944761-15a19d654956',
                ].map((img, i) => (
                  <img
                    key={i}
                    src={`https://images.unsplash.com/${img}?w=60&auto=format&fit=crop&q=80`}
                    alt="Avatar"
                    className="w-5 h-5 rounded-full object-cover border border-[#0c0d14]"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Card: Available for Instant Payout & Rails (Visa, Stripe, PayPal, Pay out now) */}
        <div className="lg:col-span-5 p-6 rounded-[28px] bg-[#161823] border border-white/5 flex flex-col justify-between min-h-[190px]">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-400 font-medium">Available for Instant Payout</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] bg-white/[0.06] text-zinc-300 px-2.5 py-0.5 rounded-full border border-white/[0.08]">
                  Expects
                </span>
                <button className="w-6 h-6 rounded-full bg-white/[0.06] flex items-center justify-center text-white">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="text-3xl font-bold text-white mt-1 tabular-nums tracking-tight">
              $ 214,390.00
            </div>
          </div>

          {/* Payout Rails Cards: Visa, Stripe (#177210), PayPal, and Pay out now */}
          <div className="pt-4 border-t border-white/[0.04] flex items-center justify-between gap-2 overflow-x-auto">
            {/* Card 1: Visa */}
            <div className="p-3 rounded-2xl bg-[#11131c] border border-white/[0.04] text-xs min-w-[78px]">
              <div className="text-white font-bold">*4443</div>
              <div className="text-[10px] text-zinc-400 mt-0.5">Visa</div>
            </div>

            {/* Card 2: Stripe Card (#177210) - Lime highlighted like ref_e278.jpg */}
            <div className="p-3 rounded-2xl bg-lime-400 text-black text-xs min-w-[85px] shadow-md font-sans">
              <div className="font-extrabold">#177210</div>
              <div className="text-[10px] font-bold mt-0.5 text-black/70">Stripe</div>
            </div>

            {/* Card 3: PayPal */}
            <div className="p-3 rounded-2xl bg-[#11131c] border border-white/[0.04] text-xs min-w-[78px]">
              <div className="text-white font-bold">#711221</div>
              <div className="text-[10px] text-zinc-400 mt-0.5">PayPal</div>
            </div>

            {/* White Pay out now button */}
            <button
              onClick={handlePayOut}
              className="px-4 py-2.5 rounded-full bg-white hover:bg-neutral-100 text-black font-bold text-xs transition shadow-md shrink-0"
            >
              Pay out now
            </button>
          </div>
        </div>
      </div>

      
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#161823] border border-white/5 text-white font-medium">
            <span>Active filters</span>
            <span className="w-4 h-4 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center">
              2
            </span>
          </div>

          <button className="px-3 py-1.5 rounded-full bg-[#161823] hover:bg-[#202330] text-zinc-300 border border-white/5 flex items-center gap-1">
            <span>All customers</span>
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          <button className="px-3 py-1.5 rounded-full bg-[#161823] hover:bg-[#202330] text-zinc-300 border border-white/5 flex items-center gap-1">
            <span>All statuses</span>
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          <button className="px-3 py-1.5 rounded-full bg-[#161823] hover:bg-[#202330] text-zinc-300 border border-white/5 flex items-center gap-1.5">
            <span>November 2023</span>
            <Calendar className="w-3 h-3 text-zinc-400" />
          </button>

          <button className="px-3 py-1.5 rounded-full bg-[#161823] hover:bg-[#202330] text-zinc-300 border border-white/5 flex items-center gap-1.5">
            <span>December 2023</span>
            <Calendar className="w-3 h-3 text-zinc-400" />
          </button>
        </div>

        {/* Search box */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Enter invoice #"
            className="pl-8 pr-4 py-1.5 rounded-full bg-[#161823] border border-white/10 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-white/30"
          />
        </div>
      </div>

      {/* Bottom Dual Split (Left Stark White Card | Right Dark BlueRock Inspector - Perfectly Aligned at Top) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* ================= BOTTOM LEFT: UNPAID INVOICES (WHITE CARD) ================= */}
        <div className="lg:col-span-5 flex flex-col">
          
          
          <div className="rounded-[32px] bg-white text-black p-5 shadow-2xl space-y-3 flex-1">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100 flex-wrap gap-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="font-bold text-base text-black">
                  {activeFilterStatus === 'paid' ? 'Settled Invoices' : activeFilterStatus === 'unpaid' ? 'Unpaid Invoices' : 'All Client Invoices'}
                </h3>
                {/* Segmented Filter Pills inside Card Header for Pixel-Perfect Vertical Alignment */}
                <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-full text-[11px] border border-neutral-200">
                  <button
                    onClick={() => setActiveFilterStatus('all')}
                    className={`px-2.5 py-0.5 rounded-full transition font-semibold ${
                      activeFilterStatus === 'all'
                        ? 'bg-black text-white shadow-sm'
                        : 'text-neutral-500 hover:text-black'
                    }`}
                  >
                    All ({invoicesList.length})
                  </button>
                  <button
                    onClick={() => setActiveFilterStatus('unpaid')}
                    className={`px-2.5 py-0.5 rounded-full transition font-semibold flex items-center gap-1 ${
                      activeFilterStatus === 'unpaid'
                        ? 'bg-lime-400 text-black font-bold shadow-sm'
                        : 'text-neutral-500 hover:text-black'
                    }`}
                  >
                    <span>Unpaid</span>
                    <span className="w-3.5 h-3.5 rounded-full bg-black/10 text-neutral-800 text-[9px] flex items-center justify-center font-bold">
                      {invoicesList.filter((i) => i.status !== 'Paid').length}
                    </span>
                  </button>
                  <button
                    onClick={() => setActiveFilterStatus('paid')}
                    className={`px-2.5 py-0.5 rounded-full transition font-semibold flex items-center gap-1 ${
                      activeFilterStatus === 'paid'
                        ? 'bg-emerald-600 text-white font-bold shadow-sm'
                        : 'text-neutral-500 hover:text-black'
                    }`}
                  >
                    <span>Paid</span>
                    <span className="w-3.5 h-3.5 rounded-full bg-black/10 text-white text-[9px] flex items-center justify-center font-bold">
                      {invoicesList.filter((i) => i.status === 'Paid').length}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1 text-neutral-400">
                <span className="w-5 h-5 flex items-center justify-center cursor-pointer hover:text-black">≡</span>
                <span className="w-5 h-5 flex items-center justify-center cursor-pointer hover:text-black">⋮</span>
              </div>
            </div>

            {/* Invoices List */}
            <div className="space-y-1.5">
              {invoicesList
                .filter((inv) => {
                  if (activeFilterStatus === 'unpaid') return inv.status !== 'Paid';
                  if (activeFilterStatus === 'paid') return inv.status === 'Paid';
                  return true;
                })
                .map((inv) => {
                const isSelected = selectedInvoiceId === inv.id;

                return (
                  <div
                    key={inv.id}
                    onClick={() => setSelectedInvoiceId(inv.id)}
                    className={`p-3 rounded-full transition cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#141620] text-white shadow-lg'
                        : 'hover:bg-neutral-100 text-neutral-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={inv.avatar}
                        alt={inv.client}
                        className="w-8 h-8 rounded-full object-cover border border-black/10"
                      />
                      <div>
                        <div className="font-bold text-xs">{inv.id}</div>
                        <div className={`text-[10px] ${isSelected ? 'text-zinc-400' : 'text-neutral-500'}`}>
                          {inv.status === 'Paid' ? `Settled (${inv.paidAt || 'Oct 2026'})` : inv.dueIn}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-500 text-white'
                            : isSelected
                            ? 'bg-white text-black'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {inv.status}
                      </span>
                      <div className="font-bold text-xs tabular-nums">
                        {inv.amount}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* ================= BOTTOM RIGHT: INVOICE DETAILS INSPECTOR (DARK) ================= */}
        <div className="lg:col-span-7 rounded-[32px] bg-[#161823] text-white p-6 border border-white/5 shadow-xl space-y-6 flex flex-col justify-between min-h-[360px]">
          
          {/* Header: Invoice details #427-012 | Company BlueRock | Customer Maria Jones */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.04]">
            {/* Invoice details & number */}
            <div>
              <span className="text-xs text-zinc-400 block">Invoice details</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xl font-bold text-white tracking-tight">
                  {selectedInvoice.id}
                </span>
                {selectedInvoice.status === 'Paid' ? (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/40 font-bold uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>PAID &amp; SETTLED</span>
                  </span>
                ) : (
                  <span className="text-[10px] bg-white/[0.06] text-zinc-300 px-2 py-0.5 rounded-full border border-white/[0.08]">
                    {selectedInvoice.status}
                  </span>
                )}
              </div>
            </div>

            {/* Company */}
            <div>
              <span className="text-xs text-zinc-400 block">Company</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-base font-bold text-white">{selectedInvoice.client}</span>
                <div className="w-5 h-5 flex items-center justify-center text-zinc-400">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2L4 12l8 10 8-10z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Customer */}
            <div>
              <span className="text-xs text-zinc-400 block">Customer</span>
              <div className="flex items-center gap-2 mt-0.5">
                <img
                  src={selectedInvoice.avatar}
                  alt={selectedInvoice.contact || selectedInvoice.client}
                  className="w-7 h-7 rounded-full object-cover border border-white/10"
                />
                <div>
                  <div className="text-xs font-bold text-white">{selectedInvoice.contact || selectedInvoice.client}</div>
                  <div className="text-[10px] text-zinc-400">{selectedInvoice.role || 'Client Stakeholder'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Service Line Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {(selectedInvoice.items || [
              { title: 'Client Acquisition Architecture', amount: selectedInvoice.amount },
            ]).map((it: any, idx: number) => (
              <div key={idx} className="p-4 rounded-2xl bg-[#11131c] border border-white/[0.03] flex flex-col justify-between min-h-[95px] relative">
                <div className="text-sm font-bold text-white">{it.amount}</div>
                <div className="text-[10px] text-zinc-400 mt-2">{it.title}</div>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 absolute top-3 right-3" />
              </div>
            ))}

            <div
              onClick={() => setIsCreateModalOpen(true)}
              className="p-4 rounded-2xl bg-[#11131c] border border-white/[0.03] flex items-center justify-center min-h-[95px] text-zinc-500 hover:text-white hover:border-white/10 transition cursor-pointer"
            >
              <Plus className="w-5 h-5" />
            </div>
          </div>

          {/* Bottom Summary Bar: Sub Total, Total, Balance Due, Edit, Calendar, Pay out now */}
          <div className="pt-4 border-t border-white/[0.04] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-[10px] text-zinc-400">Sub Total</div>
                <div className="text-sm font-bold text-white">{selectedInvoice.subTotal || selectedInvoice.amount}</div>
              </div>

              <div>
                <div className="text-[10px] text-zinc-400">Total</div>
                <div className="text-sm font-bold text-white">{selectedInvoice.total || selectedInvoice.amount}</div>
              </div>

              <div>
                <div className="text-[10px] text-zinc-400">Balance Due</div>
                <div className="text-sm font-bold text-white">{selectedInvoice.balanceDue || selectedInvoice.amount}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setPreviewInvoiceModalData({
                    id: selectedInvoice.id,
                    clientName: selectedInvoice.client,
                    clientContact: selectedInvoice.contact || selectedInvoice.client,
                    clientEmail: `${selectedInvoice.client.toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`,
                    clientGstin: '32AABCB4411C1Z4',
                    clientAddress: 'Corporate Office, Infopark Technology Campus',
                    currency: selectedInvoice.amount.startsWith('$') ? 'USD' : 'INR',
                    gstRate: selectedInvoice.amount.startsWith('$') ? 0 : 18,
                    items: (selectedInvoice.items || []).map((it: any, i: number) => ({
                      id: String(i),
                      description: it.title,
                      quantity: 1,
                      rate: parseFloat(it.amount.replace(/[^0-9.]/g, '')) || 25000,
                    })),
                    issueDate: new Date().toISOString().split('T')[0],
                    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
                    notes: 'Standard electronic payment transfer. Tax Invoice issued under Indian GST & Corporate compliance.',
                    status: selectedInvoice.status,
                  });
                  setIsCreateModalOpen(true);
                }}
                title="Print / Export PDF"
                className="w-9 h-9 rounded-full bg-[#11131c] hover:bg-white/10 flex items-center justify-center text-zinc-300 border border-white/5 transition"
              >
                <Printer className="w-3.5 h-3.5 text-zinc-400" />
              </button>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                title="Edit / Customize"
                className="w-9 h-9 rounded-full bg-[#11131c] hover:bg-white/10 flex items-center justify-center text-zinc-300 border border-white/5 transition"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button className="w-9 h-9 rounded-full bg-[#11131c] hover:bg-white/10 flex items-center justify-center text-zinc-300 border border-white/5 transition">
                <Calendar className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleRecordPayment(selectedInvoice.id)}
                className={`px-4 py-2.5 rounded-full font-bold text-xs transition flex items-center gap-1.5 shadow-md cursor-pointer ${
                  selectedInvoice.status === 'Paid'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{selectedInvoice.status === 'Paid' ? 'Marked as Paid ✓' : 'Record Client Payment'}</span>
              </button>

              <button
                onClick={handlePayOut}
                className="px-5 py-2.5 rounded-full bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs transition shadow-md cursor-pointer"
              >
                Pay out now
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Corporate Client Invoice Generator & Printable PDF Modal */}
      <ClientInvoiceGeneratorModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setPreviewInvoiceModalData(null);
        }}
        initialInvoice={previewInvoiceModalData || undefined}
        onSaveInvoice={(invoiceData) => {
          const formattedSub = invoiceData.items.reduce((acc, curr) => acc + (Number(curr.quantity) || 0) * (Number(curr.rate) || 0), 0);
          const formattedGst = (formattedSub * invoiceData.gstRate) / 100;
          const formattedTotal = formattedSub + formattedGst;
          const symbol = invoiceData.currency === 'INR' ? '₹' : '$';
          const formattedStr = `${symbol}${formattedTotal.toLocaleString(invoiceData.currency === 'INR' ? 'en-IN' : 'en-US', { maximumFractionDigits: 2 })}`;

          const newEntry = {
            id: invoiceData.id,
            dueIn: 'in 14 days',
            status: 'Unsent',
            amount: formattedStr,
            client: invoiceData.clientName,
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
            contact: invoiceData.clientContact,
            role: 'Client Representative',
            items: invoiceData.items.map((i) => ({
              title: i.description,
              amount: `${symbol}${(i.quantity * i.rate).toLocaleString()}`,
            })),
            subTotal: `${symbol}${formattedSub.toLocaleString()}`,
            total: formattedStr,
            balanceDue: formattedStr,
          };

          setInvoicesList([newEntry, ...invoicesList]);
          setSelectedInvoiceId(invoiceData.id);
          setPaidNotification(`Invoice ${invoiceData.id} for ${invoiceData.clientName} generated successfully.`);
          setTimeout(() => setPaidNotification(null), 3500);
        }}
      />

    </div>
  );
};
