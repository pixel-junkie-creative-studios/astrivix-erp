'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { Role } from '@/types';
import { AVAILABLE_AVATARS, FOUNDER_CONFIG } from '@/lib/constants';
import {
  Shield,
  Check,
  X,
  Briefcase,
  Layers,
  TrendingUp,
} from 'lucide-react';

interface RoleOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleOnboardingModal: React.FC<RoleOnboardingModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, registerRoleSelection } = useErp();

  const [name, setName] = useState(currentUser.name || '');
  const [selectedIcon, setSelectedIcon] = useState(currentUser.avatarIcon || 'growth');
  const [selectedRole, setSelectedRole] = useState<Role>(
    currentUser.role === 'founder' ? 'founder' : (currentUser.role === 'guest' ? 'bdm' : currentUser.role)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedAlert, setSubmittedAlert] = useState<string | null>(null);

  if (!isOpen) return null;

  const isFounderEmail = currentUser.email.toLowerCase() === FOUNDER_CONFIG.email.toLowerCase();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await registerRoleSelection(currentUser.id, name, selectedRole, selectedIcon);

      if (!isFounderEmail) {
        setSubmittedAlert(
          `Clearance notification delivered to Founder Dwaiiypayan Chakrabhorthy (${FOUNDER_CONFIG.email}).`
        );
        setTimeout(() => {
          setIsSubmitting(false);
          onClose();
        }, 1800);
      } else {
        setIsSubmitting(false);
        onClose();
      }
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in font-sans">
      <div className="relative w-full max-w-lg rounded-[28px] bg-[#14171f] border border-white/[0.1] p-7 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
          <div>
            <h3 className="text-base font-extrabold text-white tracking-tight">
              Astrivix Identity & Department Clearance
            </h3>
            <p className="text-xs text-[#848e9f] font-mono mt-0.5">
              Configure profile and submit role request on astrivix.in
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#848e9f] hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedAlert ? (
          <div className="py-8 text-center space-y-3 font-mono text-xs">
            <div className="w-12 h-12 rounded-full bg-[#a3e635]/15 text-[#a3e635] flex items-center justify-center mx-auto text-lg font-bold">
              ✓
            </div>
            <div className="text-sm font-bold text-white">Clearance Alert Dispatched</div>
            <p className="text-[#848e9f] max-w-sm mx-auto">
              {submittedAlert}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="mt-5 space-y-4">
            {/* Authenticated email */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#0b0d11] border border-white/[0.06] text-xs font-mono">
              <span className="text-[#848e9f]">Authenticated Google ID:</span>
              <span className="text-white font-semibold">{currentUser.email}</span>
            </div>

            {/* Name Input */}
            <div>
              <label className="block text-[11px] font-mono text-[#848e9f] mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sarah Jenkins"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
              />
            </div>

            {/* Profile Avatar Badge */}
            <div>
              <label className="block text-[11px] font-mono text-[#848e9f] mb-1.5">
                Avatar Monogram
              </label>
              <div className="grid grid-cols-4 gap-2">
                {AVAILABLE_AVATARS.map((avatar) => {
                  const isSelected = selectedIcon === avatar.id;
                  return (
                    <button
                      type="button"
                      key={avatar.id}
                      onClick={() => setSelectedIcon(avatar.id)}
                      className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border font-mono text-xs transition ${
                        isSelected
                          ? 'bg-[#a3e635] text-black border-[#a3e635] font-bold'
                          : 'bg-[#0b0d11] border-white/[0.06] text-[#848e9f] hover:border-white/[0.15]'
                      }`}
                    >
                      <span className="text-xs">{avatar.symbol}</span>
                      <span className="text-[10px]">{avatar.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-[11px] font-mono text-[#848e9f] mb-1.5">
                Department Role Request
              </label>

              {isFounderEmail ? (
                <div className="p-3.5 rounded-2xl bg-[#a3e635]/15 border border-[#a3e635]/30 text-xs font-mono text-[#a3e635] font-bold">
                  ★ Founder (Full Access)
                </div>
              ) : (
                <div className="space-y-2">
                  <label
                    onClick={() => setSelectedRole('bdm')}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer text-xs transition ${
                      selectedRole === 'bdm'
                        ? 'bg-[#1a1e28] border-[#a3e635] text-white'
                        : 'bg-[#0b0d11] border-white/[0.06] text-[#848e9f] hover:border-white/[0.14]'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">Business Development Manager (BDM)</div>
                      <div className="text-[10px] text-[#848e9f]">Lead qualification, pipeline, proposal synthesis</div>
                    </div>
                    {selectedRole === 'bdm' && <Check className="w-4 h-4 text-[#a3e635]" />}
                  </label>

                  <label
                    onClick={() => setSelectedRole('developer')}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer text-xs transition ${
                      selectedRole === 'developer'
                        ? 'bg-[#1a1e28] border-[#a3e635] text-white'
                        : 'bg-[#0b0d11] border-white/[0.06] text-[#848e9f] hover:border-white/[0.14]'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">Lead Developer & Systems Architect</div>
                      <div className="text-[10px] text-[#848e9f]">Next.js, Cloudflare edge, PostgreSQL, AI integrations</div>
                    </div>
                    {selectedRole === 'developer' && <Check className="w-4 h-4 text-[#a3e635]" />}
                  </label>

                  <label
                    onClick={() => setSelectedRole('operations')}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer text-xs transition ${
                      selectedRole === 'operations'
                        ? 'bg-[#1a1e28] border-[#a3e635] text-white'
                        : 'bg-[#0b0d11] border-white/[0.06] text-[#848e9f] hover:border-white/[0.14]'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">Operations & Client Acquisition Manager</div>
                      <div className="text-[10px] text-[#848e9f]">Client acquisition sprints, delivery velocity, roadblock clearing</div>
                    </div>
                    {selectedRole === 'operations' && <Check className="w-4 h-4 text-[#a3e635]" />}
                  </label>

                  <label
                    onClick={() => setSelectedRole('marketer')}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer text-xs transition ${
                      selectedRole === 'marketer'
                        ? 'bg-[#1a1e28] border-[#a3e635] text-white'
                        : 'bg-[#0b0d11] border-white/[0.06] text-[#848e9f] hover:border-white/[0.14]'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">Digital Marketing Executive</div>
                      <div className="text-[10px] text-[#848e9f]">Search intent, Meta/Google ROAS, CAC reduction, ad creative pipelines</div>
                    </div>
                    {selectedRole === 'marketer' && <Check className="w-4 h-4 text-[#a3e635]" />}
                  </label>
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.06] font-mono text-xs">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full text-[#848e9f] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-full bg-[#a3e635] hover:bg-[#bef264] text-black font-bold transition disabled:opacity-50"
              >
                {isSubmitting ? 'Dispatching...' : 'Submit Clearance Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
