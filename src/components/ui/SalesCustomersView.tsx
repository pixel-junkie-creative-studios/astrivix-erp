'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { CustomerRecord } from '@/types';
import {
  Search,
  Plus,
  Star,
  Mail,
  Phone,
  Edit3,
  Trash2,
  X,
} from 'lucide-react';

export const SalesCustomersView: React.FC = () => {
  const { customers, addCustomer, updateCustomer, deleteCustomer } = useErp();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Enterprise' | 'Mid-market' | 'SMB'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerRecord | null>(null);

  const [company, setCompany] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [role, setRole] = useState('');
  const [tier, setTier] = useState<'Enterprise' | 'Mid-market' | 'SMB'>('Mid-market');
  const [openPipeline, setOpenPipeline] = useState('₹20,000');
  const [workScope, setWorkScope] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const openAdd = () => {
    setEditing(null);
    setCompany('');
    setContactPerson('');
    setRole('Client Partner');
    setTier('Mid-market');
    setOpenPipeline('₹20,000');
    setWorkScope('');
    setEmail('');
    setPhone('');
    setIsModalOpen(true);
  };

  const openEdit = (c: CustomerRecord) => {
    setEditing(c);
    setCompany(c.company);
    setContactPerson(c.contactPerson);
    setRole(c.role);
    setTier(c.tier);
    setOpenPipeline(c.openPipeline);
    setWorkScope(c.workScope);
    setEmail(c.email);
    setPhone(c.phone);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;

    const initials = company
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    if (editing) {
      updateCustomer(editing.id, {
        name: company.trim(),
        company: company.trim(),
        contactPerson: contactPerson.trim() || `${company.trim()} Desk`,
        role: role.trim() || 'Client Partner',
        initials,
        tier,
        openPipeline: openPipeline.trim() || '₹0',
        workScope: workScope.trim() || 'Retainer & Marketing',
        email: email.trim(),
        phone: phone.trim(),
      });
    } else {
      addCustomer({
        name: company.trim(),
        company: company.trim(),
        contactPerson: contactPerson.trim() || `${company.trim()} Desk`,
        role: role.trim() || 'Client Partner',
        initials,
        openPipeline: openPipeline.trim() || '₹0',
        workScope: workScope.trim() || 'Retainer & Marketing',
        lastContact: 'Just now',
        tier,
        score: 90,
        email: email.trim() || `contact@${company.trim().toLowerCase().replace(/\s+/g, '')}.in`,
        phone: phone.trim() || '+91 98470 00000',
        starred: true,
        joinedMonth: 'December',
      });
    }
    setIsModalOpen(false);
  };

  const filtered = customers.filter((c) => {
    const matchesSearch =
      !searchQuery.trim() ||
      c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.workScope.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTier = categoryFilter === 'All' || c.tier === categoryFilter;
    return matchesSearch && matchesTier;
  });

  return (
    <div className="space-y-6 text-slate-900 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Customer Directory ({customers.length})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Active client accounts, work scopes &amp; retainers — full edit and creation control
          </p>
        </div>

        <button onClick={openAdd} className="btn-black-pill flex items-center gap-1.5 text-xs cursor-pointer self-start sm:self-auto">
          <Plus className="w-3.5 h-3.5" />
          <span>+ New Customer</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-[24px] p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search client, contact, or work scope..."
            className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['All', 'Enterprise', 'Mid-market', 'SMB'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setCategoryFilter(t)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                categoryFilter === t
                  ? 'bg-[#0f172a] text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="bg-white border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-[#0f172a] text-white font-bold text-xs flex items-center justify-center">
                  {c.initials}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                    {c.joinedMonth}
                  </span>
                  <Star className={`w-4 h-4 ${c.starred ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
                </div>
              </div>

              <div>
                <h3 className="font-extrabold text-base text-slate-900">{c.company}</h3>
                <p className="text-xs text-slate-500">
                  {c.contactPerson} · {c.role}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/60 text-xs text-slate-600">
                {c.workScope}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Retainer / Value</span>
                  <span className="font-extrabold text-sm text-slate-900">{c.openPipeline}</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Last Contact</span>
                  <span className="font-semibold text-xs text-slate-700">{c.lastContact}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                {c.tier}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEdit(c)}
                  className="p-2 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition cursor-pointer"
                  title="Edit Customer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteCustomer(c.id)}
                  className="p-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition cursor-pointer"
                  title="Delete Customer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <a
                  href={`mailto:${c.email}`}
                  className="p-2 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600"
                  title={c.email}
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
                <a
                  href={`tel:${c.phone}`}
                  className="p-2 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600"
                  title={c.phone}
                >
                  <Phone className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-[32px] p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">
                {editing ? `Edit ${editing.company}` : 'Add New Customer'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Client / Company Name (e.g., DDCC Clinic)"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Contact Person"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
                <input
                  type="text"
                  value={openPipeline}
                  onChange={(e) => setOpenPipeline(e.target.value)}
                  placeholder="Retainer (e.g., ₹20,000)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>
              <textarea
                rows={2}
                value={workScope}
                onChange={(e) => setWorkScope(e.target.value)}
                placeholder="Work scope & deliverables..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 resize-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as 'Enterprise' | 'Mid-market' | 'SMB')}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                >
                  <option value="Enterprise">Enterprise</option>
                  <option value="Mid-market">Mid-market</option>
                  <option value="SMB">SMB</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 font-semibold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="btn-black-pill text-xs font-bold cursor-pointer">
                  {editing ? 'Save Customer' : 'Add Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
