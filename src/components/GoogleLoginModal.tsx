'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { FOUNDER_CONFIG } from '@/lib/constants';
import { X, Lock, UserPlus, ArrowRight } from 'lucide-react';

interface GoogleLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessOpenRoleModal: () => void;
}

export const GoogleLoginModal: React.FC<GoogleLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccessOpenRoleModal,
}) => {
  const { loginWithGoogle } = useErp();
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');

  if (!isOpen) return null;

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail) return;
    loginWithGoogle(customEmail, customName || customEmail.split('@')[0]);
    onClose();
    if (customEmail.toLowerCase() !== FOUNDER_CONFIG.email.toLowerCase()) {
      onSuccessOpenRoleModal();
    }
  };

  const handlePreset = (email: string, name: string) => {
    loginWithGoogle(email, name);
    onClose();
    if (email.toLowerCase() !== FOUNDER_CONFIG.email.toLowerCase()) {
      onSuccessOpenRoleModal();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in font-sans">
      <div className="relative w-full max-w-md rounded-[28px] bg-[#14171f] border border-white/[0.1] p-7 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
          <div>
            <h3 className="text-base font-extrabold text-white tracking-tight">
              Google OAuth Authentication
            </h3>
            <p className="text-xs text-[#848e9f] font-mono mt-0.5">astrivix.in edge single sign-on</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#848e9f] hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Quick Preset Buttons for 5 Core Team Members */}
          <div className="space-y-1.5 font-mono text-xs">
            <div className="text-[10px] uppercase text-[#848e9f] tracking-wider mb-1">
              Quick 1-Click Team Member Sign In:
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                onClick={() => handlePreset('pixeljunkiestudios.in@gmail.com', 'Dwaiiypayan Chakrabhorthy')}
                className="w-full p-2.5 rounded-xl bg-[#0b0d11] hover:bg-[#1a1e28] border border-lime-400/60 flex items-center justify-between text-left transition"
              >
                <div>
                  <span className="font-bold text-white text-xs">pixeljunkiestudios.in@gmail.com</span>
                  <span className="text-[9px] text-lime-400 ml-1.5 font-bold">[Founders Account]</span>
                  <div className="text-[10px] text-[#848e9f]">Romy Roy · Akshay Kamal · Dwaiiypayan</div>
                </div>
                <span className="text-[10px] bg-lime-400 text-black px-2 py-0.5 rounded-md font-bold">Sign In</span>
              </button>

              <button
                onClick={() => handlePreset('founder@astrivix.in', 'Dwaiiypayan Chakrabhorthy')}
                className="w-full p-2.5 rounded-xl bg-[#0b0d11] hover:bg-[#1a1e28] border border-white/[0.08] flex items-center justify-between text-left transition"
              >
                <div>
                  <span className="font-bold text-white text-xs">Dwaiiypayan Chakrabhorthy</span>
                  <span className="text-[9px] text-lime-400 ml-1.5">[ID: 001]</span>
                  <div className="text-[10px] text-[#848e9f]">founder@astrivix.in • Founder & MD</div>
                </div>
                <span className="text-[10px] bg-white/[0.1] text-white px-2 py-0.5 rounded-md font-bold">Sign In</span>
              </button>

              <button
                onClick={() => handlePreset('akshay.bde@astrivix.in', 'Akshay Kamal')}
                className="w-full p-2.5 rounded-xl bg-[#0b0d11] hover:bg-[#1a1e28] border border-white/[0.08] flex items-center justify-between text-left transition"
              >
                <div>
                  <span className="font-bold text-white text-xs">Akshay Kamal</span>
                  <span className="text-[9px] text-[#a3e635] ml-1.5">[ID: 003]</span>
                  <div className="text-[10px] text-[#848e9f]">akshay.bde@astrivix.in • BDM</div>
                </div>
                <span className="text-[10px] bg-white/[0.1] text-white px-2 py-0.5 rounded-md font-bold">Sign In</span>
              </button>

              <button
                onClick={() => handlePreset('binil.dev@astrivix.in', 'Binil Jayan')}
                className="w-full p-2.5 rounded-xl bg-[#0b0d11] hover:bg-[#1a1e28] border border-white/[0.08] flex items-center justify-between text-left transition"
              >
                <div>
                  <span className="font-bold text-white text-xs">Binil Jayan</span>
                  <span className="text-[9px] text-[#a3e635] ml-1.5">[ID: 006]</span>
                  <div className="text-[10px] text-[#848e9f]">binil.dev@astrivix.in • Lead Developer</div>
                </div>
                <span className="text-[10px] bg-white/[0.1] text-white px-2 py-0.5 rounded-md font-bold">Sign In</span>
              </button>

              <button
                onClick={() => handlePreset('romy.ops@astrivix.in', 'Romy Roy')}
                className="w-full p-2.5 rounded-xl bg-[#0b0d11] hover:bg-[#1a1e28] border border-white/[0.08] flex items-center justify-between text-left transition"
              >
                <div>
                  <span className="font-bold text-white text-xs">Romy Roy</span>
                  <span className="text-[9px] text-[#a3e635] ml-1.5">[ID: 007]</span>
                  <div className="text-[10px] text-[#848e9f]">romy.ops@astrivix.in • Ops & Acquisition</div>
                </div>
                <span className="text-[10px] bg-white/[0.1] text-white px-2 py-0.5 rounded-md font-bold">Sign In</span>
              </button>

              <button
                onClick={() => handlePreset('jithin.dme@astrivix.in', 'Jithin Raj V P')}
                className="w-full p-2.5 rounded-xl bg-[#0b0d11] hover:bg-[#1a1e28] border border-white/[0.08] flex items-center justify-between text-left transition"
              >
                <div>
                  <span className="font-bold text-white text-xs">Jithin Raj V P</span>
                  <span className="text-[9px] text-[#a3e635] ml-1.5">[ID: 008]</span>
                  <div className="text-[10px] text-[#848e9f]">jithin.dme@astrivix.in • Performance Marketing</div>
                </div>
                <span className="text-[10px] bg-white/[0.1] text-white px-2 py-0.5 rounded-md font-bold">Sign In</span>
              </button>
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-white/[0.06]"></div>
            <span className="flex-shrink mx-3 text-[10px] font-mono uppercase text-[#545c6b]">
              Or Custom Google Account
            </span>
            <div className="flex-grow border-t border-white/[0.06]"></div>
          </div>

          {/* Custom Google sign in */}
          <form onSubmit={handleCustomLogin} className="space-y-3 font-mono text-xs">
            <div>
              <label className="block text-[11px] text-[#848e9f] mb-1">
                Google Account Email
              </label>
              <input
                type="email"
                required
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="employee@astrivix.in"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#848e9f] mb-1">
                Employee Full Name
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Rohan Sharma"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/[0.1] transition flex items-center justify-center gap-2 mt-2 font-bold"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#a3e635]" />
              <span>Authenticate & Proceed to Role Setup</span>
            </button>
          </form>

          <div className="p-3 rounded-xl bg-[#0b0d11] border border-white/[0.06] text-[10px] text-[#848e9f] flex items-start gap-2 font-mono">
            <Lock className="w-3.5 h-3.5 text-[#a3e635] shrink-0 mt-0.5" />
            <span>
              Authentication automatically logs attendance clock-in. Access remains in holding lounge until verified by Dwaiiypayan Chakrabhorthy.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
