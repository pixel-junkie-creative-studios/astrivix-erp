'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { safeHref } from '@/lib/validation';
import { VaultAsset } from '@/types';
import {
  Search,
  ExternalLink,
  FileCode,
  ShieldCheck,
  Plus,
  X,
  AlertCircle,
} from 'lucide-react';

export const AssetVault: React.FC = () => {
  const { isFounder, vaultAssets, addVaultAsset } = useErp();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<VaultAsset['category']>('Client Deliverables');
  const [type, setType] = useState('PDF Document');
  const [url, setUrl] = useState('');
  const [size, setSize] = useState('1.2 MB');
  const [tagsInput, setTagsInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const categories = ['All', 'Branding', 'Software Repos', 'Marketing', 'Client Deliverables', 'Legal & SOP'];

  const filteredAssets = vaultAssets.filter((asset) => {
    const matchesSearch =
      asset.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = categoryFilter === 'All' || asset.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await addVaultAsset({
        title: title.trim(),
        category,
        type: type.trim() || 'Document',
        url: url.trim(),
        size: size.trim() || undefined,
        tags: tags.length > 0 ? tags : [category],
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to register asset.');
        return;
      }
      setTitle('');
      setUrl('');
      setTagsInput('');
      setIsAddOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-[#0f172a]">
      {/* Header */}
      <div className="p-6 rounded-[28px] bg-[#ffffff] border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-[#0f172a] tracking-tight">
              Company Files &amp; Assets
            </h1>
            <span className="text-[11px] font-mono text-[#065f46] bg-[#ecfdf5] border border-emerald-200/80 px-2.5 py-0.5 rounded-full font-bold">
              {vaultAssets.length} Files
            </span>
          </div>
          <p className="text-xs text-[#64748b] mt-1 font-mono">
            Shared brand specifications, SOP playbooks, contracts, and client deliverables.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-mono text-[#0f172a] px-4 py-2 rounded-full bg-[#f8fafc] border border-slate-200/80">
            <ShieldCheck className="w-3.5 h-3.5 text-[#065f46]" />
            <span>D1 Workspace Asset Registry</span>
          </div>
          {isFounder && (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setIsAddOpen(true);
              }}
              className="btn-black-pill text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Asset</span>
            </button>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-[24px] bg-[#ffffff] border border-slate-200/80 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search assets, repos, tags..."
            className="w-full pl-9 pr-4 py-2 rounded-full bg-[#f8fafc] border border-slate-200 text-[#0f172a] placeholder-[#64748b] text-xs font-mono focus:outline-none focus:border-[#0f172a]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto font-mono text-xs">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full transition whitespace-nowrap font-semibold cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#0f172a] text-white shadow-sm'
                  : 'bg-[#f1f5f9] text-[#475569] hover:text-[#0f172a]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAssets.map((asset) => (
          <div
            key={asset.id}
            className="p-6 rounded-[28px] bg-[#ffffff] border border-slate-200/80 hover:border-slate-300 transition space-y-4 flex flex-col justify-between shadow-[0_10px_30px_rgba(15,23,42,0.04)]"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between font-mono text-[11px]">
                <span className="text-[10px] px-2.5 py-0.5 rounded-full border border-blue-200/80 text-[#1e40af] bg-[#eff6ff] font-bold">
                  {asset.category}
                </span>
                <span className="text-[#64748b]">{asset.size || '—'}</span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#0f172a]">{asset.title}</h4>
                <div className="text-xs font-mono text-[#64748b] mt-1.5 flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-[#0f172a]" />
                  <span>Format: {asset.type}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {asset.tags.map((t) => (
                  <span
                    key={t}
                    className="text-[10px] px-2.5 py-0.5 rounded-full border border-slate-200/80 bg-[#f8fafc] text-[#475569] font-mono"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748b] font-mono">
              <span>Author: {asset.uploadedBy.split(' ')[0]}</span>
              {safeHref(asset.url) ? (
                <a
                  href={safeHref(asset.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-[#0f172a] hover:underline font-bold"
                >
                  <span>Access Asset</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="text-[11px] text-[#94a3b8]">Invalid URL</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#ffffff] border border-slate-200 rounded-[28px] p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-[#0f172a]">Register Vault Asset</h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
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

            <form onSubmit={(e) => void handleCreateAsset(e)} className="space-y-3 text-xs">
              <input
                type="text"
                required
                minLength={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Asset Title (e.g., Peekaboo Q4 Brand Kit)"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VaultAsset['category'])}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
                >
                  <option value="Branding">Branding</option>
                  <option value="Software Repos">Software Repos</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Client Deliverables">Client Deliverables</option>
                  <option value="Legal & SOP">Legal &amp; SOP</option>
                </select>
                <input
                  type="text"
                  required
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  placeholder="Format (e.g., PDF)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
                />
              </div>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://astrivix.in/vault/..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="Size (e.g., 2.4 MB)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-[#0f172a]"
                />
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Tags (comma-separated)"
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
                  {isSubmitting ? 'Saving...' : 'Save Asset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
