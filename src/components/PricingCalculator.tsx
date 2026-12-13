'use client';

import React, { useState } from 'react';
import {
  Calculator,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Layers,
  Sparkles,
  ShieldCheck,
  Check,
  Percent,
  Clock,
  ArrowUpRight,
} from 'lucide-react';

export const PricingCalculator: React.FC = () => {
  const [clientAnnualRevenue, setClientAnnualRevenue] = useState<number>(50000000); // 5 Crore INR
  const [expectedEfficiencyGainPct, setExpectedEfficiencyGainPct] = useState<number>(12); // 12%
  const [internalEngineeringHours, setInternalEngineeringHours] = useState<number>(180);
  const [internalHourlyCost, setInternalHourlyCost] = useState<number>(2500); // INR
  const [pricingModel, setPricingModel] = useState<'value_based' | 'cost_plus'>('value_based');
  const [valueCapturePct, setValueCapturePct] = useState<number>(15); // Capture 15% of upside

  const clientEstimatedGain = (clientAnnualRevenue * expectedEfficiencyGainPct) / 100;
  const costPlusCost = internalEngineeringHours * internalHourlyCost;
  const costPlusPrice = costPlusCost * 1.5; // 50% margin
  const valueBasedPrice = (clientEstimatedGain * valueCapturePct) / 100;

  const finalPrice = pricingModel === 'value_based' ? valueBasedPrice : costPlusPrice;
  const clientRoiMultiple = (clientEstimatedGain / finalPrice).toFixed(1);
  const upfrontRetainer = finalPrice * 0.4; // 40% upfront retainer SOP
  const deliveryMilestone = finalPrice * 0.4;
  const signoffBuffer = finalPrice * 0.2;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in font-sans">
      {/* Header */}
      <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Client Pricing Calculator
            </h1>
            <span className="text-[11px] font-mono text-black bg-[#a3e635] px-2.5 py-0.5 rounded-full font-bold">
              Value-Based
            </span>
          </div>
          <p className="text-xs text-[#848e9f] mt-1 font-mono">
            Price projects based on value delivered and split into 40/40/20 payment milestones.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#0b0d11] p-1 rounded-full border border-white/[0.06] font-mono text-xs">
          <button
            onClick={() => setPricingModel('value_based')}
            className={`px-4 py-2 rounded-full transition font-semibold ${
              pricingModel === 'value_based'
                ? 'bg-[#a3e635] text-black shadow-md'
                : 'text-[#848e9f] hover:text-white'
            }`}
          >
            Value-Based Capture
          </button>
          <button
            onClick={() => setPricingModel('cost_plus')}
            className={`px-4 py-2 rounded-full transition font-semibold ${
              pricingModel === 'cost_plus'
                ? 'bg-[#a3e635] text-black shadow-md'
                : 'text-[#848e9f] hover:text-white'
            }`}
          >
            Cost-Plus Benchmark
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-6 p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] space-y-5">
          <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.06]">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
              Client Financial Parameters
            </span>
            <span className="text-[10px] font-mono text-[#a3e635] bg-[#a3e635]/15 px-2 py-0.5 rounded-full font-bold">
              Live Tuning
            </span>
          </div>

          <div className="space-y-5 text-xs">
            <div>
              <div className="flex justify-between text-[#848e9f] font-mono mb-2">
                <span>Client Annual Revenue Baseline</span>
                <span className="text-white font-bold font-mono">{formatCurrency(clientAnnualRevenue)}</span>
              </div>
              <input
                type="range"
                min="10000000"
                max="250000000"
                step="5000000"
                value={clientAnnualRevenue}
                onChange={(e) => setClientAnnualRevenue(Number(e.target.value))}
                className="w-full accent-[#a3e635] bg-[#0b0d11] h-2 rounded-full cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[#848e9f] font-mono mb-2">
                <span>Expected Operational Efficiency Gain</span>
                <span className="text-[#a3e635] font-bold font-mono">+{expectedEfficiencyGainPct}%</span>
              </div>
              <input
                type="range"
                min="3"
                max="35"
                step="1"
                value={expectedEfficiencyGainPct}
                onChange={(e) => setExpectedEfficiencyGainPct(Number(e.target.value))}
                className="w-full accent-[#a3e635] bg-[#0b0d11] h-2 rounded-full cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[#848e9f] font-mono mb-2">
                <span>Value Capture Percentage (Astrivix Fee)</span>
                <span className="text-white font-bold font-mono">{valueCapturePct}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                step="1"
                value={valueCapturePct}
                onChange={(e) => setValueCapturePct(Number(e.target.value))}
                className="w-full accent-[#a3e635] bg-[#0b0d11] h-2 rounded-full cursor-pointer"
              />
            </div>

            <div className="pt-3 border-t border-white/[0.06] grid grid-cols-2 gap-3 font-mono">
              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1">
                  Est. Engineering Hours
                </label>
                <input
                  type="number"
                  value={internalEngineeringHours}
                  onChange={(e) => setInternalEngineeringHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1">
                  Hourly Rate Baseline (₹)
                </label>
                <input
                  type="number"
                  value={internalHourlyCost}
                  onChange={(e) => setInternalHourlyCost(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        
        <div className="lg:col-span-6 p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.06]">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                Recommended Contract Structuring
              </span>
              <span className="text-xs font-mono font-bold text-black bg-[#a3e635] px-2.5 py-0.5 rounded-full">
                ROI Multiple: {clientRoiMultiple}x
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-[#1a1e28] border border-white/[0.06] space-y-3 font-mono">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#848e9f]">Annual Value Created for Client:</span>
                <span className="text-sm font-bold text-white">{formatCurrency(clientEstimatedGain)}</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                <span className="text-xs text-[#848e9f]">Recommended Contract Invoice:</span>
                <span className="text-2xl font-extrabold text-[#a3e635]">{formatCurrency(finalPrice)}</span>
              </div>

              <div className="text-[11px] text-[#cbd5e1] pt-1">
                {pricingModel === 'value_based' ? (
                  <span className="text-[#a3e635] font-semibold">
                    ★ Value-capture pricing: Invoicing ₹{((finalPrice - costPlusPrice) / 100000).toFixed(1)}L above raw hourly cost.
                  </span>
                ) : (
                  <span className="text-[#848e9f]">
                    Cost-plus pricing with 50% target gross margin.
                  </span>
                )}
              </div>
            </div>

            {/* Standard Astrivix Payment Milestones (40 / 40 / 20) */}
            <div className="space-y-2 pt-1 font-mono">
              <div className="text-xs text-[#848e9f] uppercase font-bold">
                Contract Invoicing Schedule:
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#0b0d11] border border-white/[0.06]">
                  <div className="text-[10px] text-[#848e9f]">40% Retainer</div>
                  <div className="font-bold text-white mt-1">{formatCurrency(upfrontRetainer)}</div>
                  <div className="text-[9px] text-[#a3e635] font-bold mt-1">Pre-sprint</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#0b0d11] border border-white/[0.06]">
                  <div className="text-[10px] text-[#848e9f]">40% Staging</div>
                  <div className="font-bold text-white mt-1">{formatCurrency(deliveryMilestone)}</div>
                  <div className="text-[9px] text-[#848e9f] mt-1">Sprint Review</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#0b0d11] border border-white/[0.06]">
                  <div className="text-[10px] text-[#848e9f]">20% Production</div>
                  <div className="font-bold text-white mt-1">{formatCurrency(signoffBuffer)}</div>
                  <div className="text-[9px] text-[#848e9f] mt-1">Final Handover</div>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => alert(`Generated Proposal: ${formatCurrency(finalPrice)} with ${clientRoiMultiple}x ROI`)}
            className="w-full py-3 rounded-full bg-[#a3e635] hover:bg-[#bef264] text-black font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-[#a3e635]/20 mt-4"
          >
            <span>Lock Contract Pricing Model</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
