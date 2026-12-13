'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useErp } from '@/lib/store';
import {
  Calendar,
  Clock,
  Video,
  Phone,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  User,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';

export const SalesScheduleView: React.FC = () => {
  const { currentUser } = useErp();
  const [selectedDay, setSelectedDay] = useState<number>(11);

  const days = [
    { num: 8, name: 'Mon' },
    { num: 9, name: 'Tue' },
    { num: 10, name: 'Wed' },
    { num: 11, name: 'Thu', active: true },
    { num: 12, name: 'Fri' },
    { num: 13, name: 'Sat' },
  ];

  const upcomingCalls = [
    {
      time: '10:30 AM',
      client: 'DDCC Clinic',
      person: 'DDCC Clinic Management',
      agenda: 'Lead Gen Funnel Review & Monthly Creative Sign-off',
      type: 'Video Call',
      tag: 'November Client',
    },
    {
      time: '02:00 PM',
      client: 'D4 Princess Tower',
      person: 'D4 Princess Tower Management',
      agenda: '₹20,000 Retainer Campaign & Reels Calendar',
      type: 'Executive Briefing',
      tag: 'November Client',
    },
    {
      time: '04:15 PM',
      client: 'Peekaboo',
      person: 'Peekaboo Team',
      agenda: 'Performance Ads & Social Media Deliverables',
      type: 'Strategy Sync',
      tag: 'November Client',
    },
  ];

  return (
    <div className="space-y-6 text-slate-900 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Schedule &amp; Calls
          </h1>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Synchronized shift schedule (10:00 AM – 4:30 PM SLA) &amp; client meeting calendar
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-xs font-mono text-slate-800 shadow-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold">Shift SLA: 09:30 AM – 04:00 PM</span>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Left / Main: Upcoming Meetings Card */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-[0_10px_35px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 tracking-tight">Upcoming Meetings</h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <Phone className="w-3.5 h-3.5 text-slate-700" />
                  <span>3 calls · Thu, 11</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-700">
                <span className="font-medium">November 2026</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </div>
            </div>

            {/* Calendar Day Pill Selector */}
            <div className="flex items-center justify-between gap-2 my-5">
              {days.map((d) => (
                <button
                  key={d.num}
                  onClick={() => setSelectedDay(d.num)}
                  className={`flex-1 py-3 rounded-2xl flex flex-col items-center transition cursor-pointer ${
                    selectedDay === d.num
                      ? 'bg-[#0f172a] text-white font-extrabold shadow-md scale-105'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                  }`}
                >
                  <span className="text-[11px] font-mono uppercase">{d.name}</span>
                  <span className="text-base font-bold mt-0.5">{d.num}</span>
                </button>
              ))}
            </div>

            {/* Calls list */}
            <div className="space-y-3 mt-4">
              {upcomingCalls.map((call, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-sm flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-900 group-hover:text-black transition">
                          {call.client}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200/60 text-slate-700 font-mono">
                          {call.tag}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {call.person} · <span className="text-slate-600 font-medium">{call.agenda}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                    <span className="font-mono text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-xl border border-slate-200 shadow-sm">
                      {call.time}
                    </span>
                    <a
                      href="https://meet.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 transition text-xs font-bold text-white shadow-sm cursor-pointer"
                    >
                      Join Room
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 mt-4">
            <span>Shift hours synchronized across all Astrixx team members</span>
            <span className="text-slate-900 font-mono font-bold">3 of 3 Confirmed</span>
          </div>
        </div>

        {/* Right Column: Mini Monthly Plan & Shift Adherence */}
        <div className="space-y-6">
          {/* Adherence Card */}
          <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 shadow-[0_10px_35px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-900">Shift Adherence</span>
              <span className="text-xs text-slate-400 font-mono">09:30 AM - 04:00 PM</span>
            </div>

            <div className="my-5 flex items-center justify-center">
              <div className="w-28 h-28 rounded-full border-4 border-slate-100 border-t-[#0f172a] border-r-[#0f172a] flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight">100%</span>
                <span className="text-[10px] font-mono text-slate-400">On SLA</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Romy Roy (Head of Ops)</span>
                <span className="font-mono font-bold text-emerald-600">Checked In</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Akshay Kamal (Head of Growth)</span>
                <span className="font-mono font-bold text-emerald-600">Checked In</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Munavar Ali PM (Intern)</span>
                <span className="font-mono font-bold text-slate-500">9:30 AM Shift</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Anandhu A (Marketing Exec)</span>
                <span className="font-mono font-bold text-slate-500">9:30 AM Shift</span>
              </div>
            </div>
          </div>

          {/* Quick Notice Card */}
          <div className="bg-[#111622] text-white rounded-[32px] p-5 shadow-xl border border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-white">4:00 PM Daily Drop</div>
              <div className="text-xs text-slate-300 mt-0.5">Automated prompt triggers 30m before shift wrap</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
