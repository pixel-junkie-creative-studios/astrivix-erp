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
  AlertCircle,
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

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    setErrorMsg(null);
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
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    const initials =
      company
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'CL';

    try {
      const res = editing
        ? await updateCustomer(editing.id, {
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
          })
        : await addCustomer({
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

      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to save customer.');
        return;
      }
      setIsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (customerId: string) => {
    setErrorMsg(null);
    const res = await deleteCustomer(customerId);
    if (!res.ok) {
      setErrorMsg(res.error || 'Failed to delete customer.');
    }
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
    <div className="space-y-6 text-[#0f172a] font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
            Customer Directory ({customers.length})
          </h1>
          <p className="text-xs text-[#64748b] mt-0.5">
            Active client accounts, work scopes &amp; retainers — full edit and creation control
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="btn-black-pill flex items-center gap-1.5 text-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Customer</span>
        </button>
      </div>

      {errorMsg && !isModalOpen && (
        <div className="p-3.5 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)} className="p-1 hover:bg-rose-100 rounded-full cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="bg-[#ffffff] border border-slate-200/80 rounded-[24px] p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search client, contact, or work scope..."
            className="w-full pl-10 pr-4 py-2 rounded-full bg-[#f8fafc] border border-slate-200 text-xs text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['All', 'Enterprise', 'Mid-market', 'SMB'] as const).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setCategoryFilter(t)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                categoryFilter === t
                  ? 'bg-[#0f172a] text-white'
                  : 'bg-[#f1f5f9] text-[#475569] hover:text-[#0f172a]'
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
            className="bg-[#ffffff] border border-slate-200/80 rounded-[28px] p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-[#0f172a] text-white font-bold text-xs flex items-center justify-center">
                  {c.initials}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#f1f5f9] text-[#475569] font-semibold border border-slate-200">
                    {c.joinedMonth}
                  </span>
                  <Star className={`w-4 h-4 ${c.starred ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`} />
                </div>
              </div>

              <div>
                <h3 className="font-extrabold text-base text-[#0f172a]">{c.company}</h3>
                <p className="text-xs text-[#64748b]">
                  {c.contactPerson} · {c.role}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-200/70 text-xs text-[#475569]">
                {c.workScope}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-[10px] font-mono text-[#64748b] uppercase block">Retainer / Value</span>
                  <span className="font-extrabold text-sm text-[#0f172a]">{c.openPipeline}</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-[#64748b] uppercase block">Last Contact</span>
                  <span className="font-semibold text-xs text-[#475569]">{c.lastContact}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#f1f5f9] text-[#475569]">
                {c.tier}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="p-2 rounded-full bg-[#f8fafc] hover:bg-[#f1f5f9] border border-slate-200 text-[#475569] hover:text-[#0f172a] transition cursor-pointer"
                  title="Edit Customer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(c.id)}
                  className="p-2 rounded-full bg-[#fff1f2] hover:bg-rose-100 border border-rose-200 text-[#9f1239] transition cursor-pointer"
                  title="Delete Customer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <a
                  href={`mailto:${c.email}`}
                  className="p-2 rounded-full bg-[#f8fafc] hover:bg-[#f1f5f9] border border-slate-200 text-[#475569]"
                  title={c.email}
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
                <a
                  href={`tel:${c.phone}`}
                  className="p-2 rounded-full bg-[#f8fafc] hover:bg-[#f1f5f9] border border-slate-200 text-[#475569]"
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
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#ffffff] border border-slate-200 rounded-[28px] p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-[#0f172a]">
                {editing ? `Edit ${editing.company}` : 'Add New Customer'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#f1f5f9] cursor-pointer"
              >
                <X className="w-4 h-4 text-[#64748b]" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleSave(e)} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Client / Company Name (e.g., DDCC Clinic)"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Contact Person"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                />
                <input
                  type="text"
                  value={openPipeline}
                  onChange={(e) => setOpenPipeline(e.target.value)}
                  placeholder="Retainer (e.g., ₹20,000)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                />
              </div>
              <textarea
                rows={2}
                value={workScope}
                onChange={(e) => setWorkScope(e.target.value)}
                placeholder="Work scope & deliverables..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] resize-none focus:outline-none focus:border-[#0f172a]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                />
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as 'Enterprise' | 'Mid-market' | 'SMB')}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                >
                  <option value="Enterprise">Enterprise</option>
                  <option value="Mid-market">Mid-market</option>
                  <option value="SMB">SMB</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-full bg-[#f1f5f9] text-[#475569] font-semibold cursor-pointer hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-black-pill text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? 'Saving...' : editing ? 'Save Customer' : 'Add Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
