'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { AdCampaign } from '@/types';
import {
  Users,
  Trophy,
  Clock,
  PieChart,
  Plus,
  X,
  AlertCircle,
} from 'lucide-react';

export const SalesGrowthView: React.FC = () => {
  const { campaigns, leads, customers, addCampaign } = useErp();
  const [timeRange, setTimeRange] = useState<'3M' | '6M' | '12M'>('6M');
  const [metricUnit, setMetricUnit] = useState<'₹' | '%'>('₹');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState<AdCampaign['platform']>('Meta');
  const [dailySpend, setDailySpend] = useState('₹5,000');
  const [totalSpend, setTotalSpend] = useState('₹60,000');
  const [roas, setRoas] = useState('4.2');
  const [conversions, setConversions] = useState('18');
  const [ctr, setCtr] = useState('3.6%');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const leadSources = [
    { name: 'Website', count: 12, pct: '21%', color: '#0f172a' },
    { name: 'WhatsApp', count: 10, pct: '17%', color: '#065f46' },
    { name: 'Slack', count: 10, pct: '17%', color: '#92400e' },
    { name: 'Discord', count: 10, pct: '17%', color: '#1e40af' },
    { name: 'LinkedIn', count: 8, pct: '14%', color: '#334155' },
    { name: 'Email', count: 8, pct: '14%', color: '#9f1239' },
  ];

  const monthlySegments = [
    { month: 'May', enterprise: 35, midmarket: 12, smb: 8 },
    { month: 'Jun', enterprise: 68, midmarket: 22, smb: 14 },
    { month: 'Jul', enterprise: 85, midmarket: 34, smb: 18 },
    { month: 'Aug', enterprise: 52, midmarket: 18, smb: 12 },
    { month: 'Sep', enterprise: 74, midmarket: 26, smb: 15 },
    { month: 'Oct', enterprise: 92, midmarket: 38, smb: 20 },
  ];

  const activeLeadsCount = leads.length;
  const wonCount = leads.filter((l) => l.crmStage === 'won' || l.outboundStatus === 'Deal Active').length;
  const winRate = activeLeadsCount > 0 ? Math.round((wonCount / activeLeadsCount) * 100) : 64;

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await addCampaign({
        name: name.trim(),
        platform,
        dailySpend: dailySpend.trim() || '₹0',
        totalSpend: totalSpend.trim() || '₹0',
        roas: Number(roas) || 0,
        conversions: Number(conversions) || 0,
        ctr: ctr.trim() || '0%',
        status: 'active',
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to launch campaign.');
        return;
      }
      setName('');
      setIsAddOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-[#0f172a] font-sans">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
            Growth Reports &amp; Campaigns
          </h1>
          <p className="text-xs text-[#64748b] font-sans mt-0.5">
            Channel acquisition velocity, deal conversion &amp; segment attribution
          </p>
        </div>

        {/* Metric Pills */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[#ffffff] border border-slate-200/80 shadow-sm">
            <div className="w-7 h-7 rounded-full bg-[#f1f5f9] flex items-center justify-center text-[#0f172a]">
              <Users className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0f172a] tracking-tight">{customers.length}</div>
              <div className="text-[10px] text-[#64748b] leading-none">Active Customers</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[#ffffff] border border-slate-200/80 shadow-sm">
            <div className="w-7 h-7 rounded-full bg-[#fffbeb] flex items-center justify-center text-[#92400e]">
              <Trophy className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0f172a] tracking-tight">{winRate}%</div>
              <div className="text-[10px] text-[#64748b] leading-none">Win Rate</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[#ffffff] border border-slate-200/80 shadow-sm">
            <div className="w-7 h-7 rounded-full bg-[#ecfdf5] flex items-center justify-center text-[#065f46]">
              <Clock className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0f172a] tracking-tight">12 Days</div>
              <div className="text-[10px] text-[#64748b] leading-none">Avg Close Time</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setIsAddOpen(true);
            }}
            className="btn-black-pill flex items-center gap-1.5 text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Campaign</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Stacked Bar Chart */}
        <div className="lg:col-span-8 bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-mono font-bold text-[#64748b] uppercase tracking-wider">Acquisition Velocity</span>
                <h3 className="text-lg font-extrabold text-[#0f172a] tracking-tight mt-0.5">
                  Deal Volume by Tier
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center p-1 rounded-full bg-[#f1f5f9] border border-slate-200 text-xs font-mono">
                  {(['3M', '6M', '12M'] as const).map((r) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => setTimeRange(r)}
                      className={`px-3 py-1 rounded-full transition cursor-pointer ${
                        timeRange === r
                          ? 'bg-[#0f172a] text-white font-bold shadow-sm'
                          : 'text-[#475569] hover:text-[#0f172a]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                <div className="flex items-center p-1 rounded-full bg-[#f1f5f9] border border-slate-200 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => setMetricUnit('₹')}
                    className={`w-7 h-6 rounded-full flex items-center justify-center transition cursor-pointer ${
                      metricUnit === '₹' ? 'bg-[#0f172a] text-white font-bold' : 'text-[#475569] hover:text-[#0f172a]'
                    }`}
                  >
                    ₹
                  </button>
                  <button
                    type="button"
                    onClick={() => setMetricUnit('%')}
                    className={`w-7 h-6 rounded-full flex items-center justify-center transition cursor-pointer ${
                      metricUnit === '%' ? 'bg-[#0f172a] text-white font-bold' : 'text-[#475569] hover:text-[#0f172a]'
                    }`}
                  >
                    %
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-5 pt-4 text-xs font-sans">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0f172a]" />
                <span className="text-[#475569]">Enterprise</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1e40af]" />
                <span className="text-[#475569]">Mid-market</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <span className="text-[#475569]">SMB</span>
              </div>
            </div>

            <div className="h-64 flex items-end justify-between gap-3 pt-6 pb-2 px-2">
              {monthlySegments.map((seg, idx) => {
                const total = seg.enterprise + seg.midmarket + seg.smb;
                const entHeight = (seg.enterprise / total) * 100;
                const midHeight = (seg.midmarket / total) * 100;
                const smbHeight = (seg.smb / total) * 100;

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                    <div className="w-full max-w-[48px] flex flex-col justify-end h-[85%] rounded-2xl overflow-hidden bg-[#f8fafc] border border-slate-200/70 p-0.5">
                      <div
                        style={{ height: `${smbHeight}%` }}
                        className="w-full bg-slate-300 transition rounded-t-sm"
                        title={`SMB: ${seg.smb}`}
                      />
                      <div
                        style={{ height: `${midHeight}%` }}
                        className="w-full bg-[#1e40af] transition"
                        title={`Mid-Market: ${seg.midmarket}`}
                      />
                      <div
                        style={{ height: `${entHeight}%` }}
                        className="w-full bg-[#0f172a] transition rounded-b-sm"
                        title={`Enterprise: ${seg.enterprise}`}
                      />
                    </div>
                    <span className="text-[11px] font-mono text-[#64748b] mt-2 font-medium">
                      {seg.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748b]">
            <span>Enterprise &amp; Mid-market retainers driving core recurring revenue</span>
            <span className="text-[#065f46] font-mono font-bold">+28.4% YoY</span>
          </div>
        </div>

        {/* Acquisition Channels */}
        <div className="lg:col-span-4 bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-[#64748b] uppercase tracking-wider">Sourcing</span>
                <h3 className="text-lg font-extrabold text-[#0f172a] tracking-tight mt-0.5">
                  Lead Attribution
                </h3>
              </div>
              <PieChart className="w-4 h-4 text-[#64748b]" />
            </div>

            <div className="my-5 flex items-center justify-center relative">
              <svg className="w-36 h-36 transform -rotate-90">
                <circle cx="72" cy="72" r="54" fill="none" stroke="#f1f5f9" strokeWidth="12" />
                <circle cx="72" cy="72" r="54" fill="none" stroke="#0f172a" strokeWidth="12" strokeDasharray="75 340" strokeDashoffset="0" />
                <circle cx="72" cy="72" r="54" fill="none" stroke="#065f46" strokeWidth="12" strokeDasharray="60 340" strokeDashoffset="-75" />
                <circle cx="72" cy="72" r="54" fill="none" stroke="#92400e" strokeWidth="12" strokeDasharray="50 340" strokeDashoffset="-135" />
                <circle cx="72" cy="72" r="54" fill="none" stroke="#1e40af" strokeWidth="12" strokeDasharray="45 340" strokeDashoffset="-185" />
                <circle cx="72" cy="72" r="54" fill="none" stroke="#334155" strokeWidth="12" strokeDasharray="40 340" strokeDashoffset="-230" />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-[#0f172a] tracking-tight">{activeLeadsCount || 58}</span>
                <span className="text-[10px] font-mono text-[#64748b] uppercase">Leads</span>
              </div>
            </div>

            <div className="space-y-2 mt-2">
              {leadSources.map((s, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-[#f8fafc] hover:bg-[#f1f5f9] transition text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="font-semibold text-[#0f172a]">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[#64748b]">{s.count} deals</span>
                    <span className="font-mono font-bold text-[#0f172a] w-8 text-right">{s.pct}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4">
            <span className="text-[11px] text-[#64748b] block">Outbound Conversion Velocity</span>
            <div className="text-xl font-extrabold text-[#0f172a] mt-0.5">+3.2 clients / mo avg</div>
          </div>
        </div>
      </div>

      {/* Live D1 Ad Campaigns Table */}
      <div className="bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-extrabold text-base text-[#0f172a]">Active Ad Campaigns ({campaigns.length})</h3>
            <p className="text-xs text-[#64748b]">Synced D1 performance telemetry across Meta, Google &amp; LinkedIn</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.map((camp) => (
            <div key={camp.id} className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#eff6ff] text-[#1e40af] border border-blue-200/80">
                  {camp.platform}
                </span>
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#ecfdf5] text-[#065f46] border border-emerald-200/80 uppercase">
                  {camp.status}
                </span>
              </div>
              <div className="font-bold text-sm text-[#0f172a]">{camp.name}</div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 text-[11px] font-mono">
                <div>
                  <span className="text-[#64748b] block text-[9px]">SPEND</span>
                  <span className="font-bold text-[#0f172a]">{camp.totalSpend}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block text-[9px]">ROAS</span>
                  <span className="font-bold text-[#065f46]">{camp.roas}x</span>
                </div>
                <div>
                  <span className="text-[#64748b] block text-[9px]">CONV</span>
                  <span className="font-bold text-[#0f172a]">{camp.conversions} ({camp.ctr})</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#ffffff] border border-slate-200 rounded-[28px] p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-[#0f172a]">Log Growth Campaign</h3>
              <button type="button" onClick={() => setIsAddOpen(false)} className="p-1.5 rounded-full hover:bg-[#f1f5f9] cursor-pointer">
                <X className="w-4 h-4 text-[#64748b]" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleCreateCampaign(e)} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Campaign Name (e.g., DDCC Clinic Lead Gen)"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as AdCampaign['platform'])}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
                >
                  <option value="Meta">Meta</option>
                  <option value="Google">Google</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="X">X</option>
                </select>
                <input
                  type="text"
                  value={ctr}
                  onChange={(e) => setCtr(e.target.value)}
                  placeholder="CTR (e.g., 3.6%)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={dailySpend}
                  onChange={(e) => setDailySpend(e.target.value)}
                  placeholder="Daily Spend"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
                />
                <input
                  type="text"
                  value={totalSpend}
                  onChange={(e) => setTotalSpend(e.target.value)}
                  placeholder="Total Spend"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="0.1"
                  value={roas}
                  onChange={(e) => setRoas(e.target.value)}
                  placeholder="ROAS"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
                />
                <input
                  type="number"
                  value={conversions}
                  onChange={(e) => setConversions(e.target.value)}
                  placeholder="Conversions"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-full bg-[#f1f5f9] text-[#475569] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-black-pill text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? 'Saving...' : 'Save Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
