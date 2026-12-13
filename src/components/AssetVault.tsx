'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import {
  FolderArchive,
  Search,
  ExternalLink,
  FileCode,
  ShieldCheck,
} from 'lucide-react';

export const AssetVault: React.FC = () => {
  const { vaultAssets } = useErp();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = ['All', 'Branding', 'Software Repos', 'Marketing', 'Legal & SOP'];

  const filteredAssets = vaultAssets.filter((asset) => {
    const matchesSearch =
      asset.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = categoryFilter === 'All' || asset.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6 animate-in fade-in pb-12 font-sans">
      {/* Header */}
      <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Company Files & Assets
            </h1>
            <span className="text-[11px] font-mono text-black bg-[#a3e635] px-2.5 py-0.5 rounded-full font-bold">
              Files
            </span>
          </div>
          <p className="text-xs text-[#848e9f] mt-1 font-mono">
            Shared logos, code templates, contracts, and marketing assets.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-[#a3e635] px-4 py-2 rounded-full bg-[#0b0d11] border border-white/[0.06]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Cloudflare R2 Bucket Encrypted</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-[24px] bg-[#14171f] border border-white/[0.08]">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#848e9f] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search assets, repos, tags..."
            className="w-full pl-9 pr-4 py-2 rounded-full bg-[#0b0d11] border border-white/[0.1] text-white placeholder-[#545c6b] text-xs font-mono focus:outline-none focus:border-[#a3e635]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto font-mono text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full transition whitespace-nowrap font-semibold ${
                categoryFilter === cat
                  ? 'bg-[#a3e635] text-black shadow-md'
                  : 'text-[#848e9f] hover:text-white'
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
            className="p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] hover:border-white/[0.18] transition space-y-4 flex flex-col justify-between shadow-xl"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between font-mono text-[11px]">
                <span className="text-[10px] px-2.5 py-0.5 rounded-full border border-white/[0.1] text-[#a3e635] bg-[#a3e635]/10 font-bold">
                  {asset.category}
                </span>
                <span className="text-[#848e9f]">{asset.size}</span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white">
                  {asset.title}
                </h4>
                <div className="text-xs font-mono text-[#848e9f] mt-1.5 flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-[#a3e635]" />
                  <span>Format: {asset.type}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {asset.tags.map((t) => (
                  <span key={t} className="text-[10px] px-2.5 py-0.5 rounded-full border border-white/[0.06] bg-[#0b0d11] text-[#cbd5e1] font-mono">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#848e9f] font-mono">
              <span>Author: {asset.uploadedBy.split(' ')[0]}</span>
              <a
                href={asset.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-[#a3e635] hover:underline font-bold"
              >
                <span>Access Asset</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
