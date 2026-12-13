"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Video,
  Play,
  Pause,
  Sparkles,
  Sliders,
  Maximize2,
  Music,
  Layers,
  Camera,
  Film,
  Download,
  CheckCircle2,
} from "lucide-react";
import { BorderBeam } from "./ui/BorderBeam";

interface Track {
  name: string;
  keys: number[]; // timeline keyframe points
  active: boolean;
}

export function NullMotionStudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [timelineSec, setTimelineSec] = useState(14.2);
  const [activePreset, setActivePreset] = useState("SaaS Dark Obsidian");

  const [tracks, setTracks] = useState<Track[]>([
    { name: "Logo Reveal", keys: [1, 4, 18], active: true },
    { name: "Dynamic Headline", keys: [2, 8, 14, 22], active: true },
    { name: "Camera Orbit & Zoom", keys: [3, 9, 16], active: true },
    { name: "Ambient Particles", keys: [1, 5, 12, 19], active: true },
    { name: "Acid Glow Pulse", keys: [2, 10, 15, 20], active: true },
  ]);

  const toggleTrack = (name: string) => {
    setTracks(
      tracks.map((t) => (t.name === name ? { ...t, active: !t.active } : t))
    );
  };

  return (
    <div className="relative rounded-3xl bg-[#14171f] border border-white/10 p-6 overflow-hidden shadow-2xl">
      <BorderBeam size={280} duration={14} colorFrom="#a3e635" colorTo="#38bdf8" />

      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-lime-400/10 border border-lime-400/30 flex items-center justify-center text-lime-400 shadow-[0_0_15px_rgba(163,230,53,0.2)]">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                NullMotion Studio
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-lime-400/15 text-lime-400 border border-lime-400/30">
                github.com/blixvip/NullMotion
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Code-driven Remotion product films cut to soundtrack beat markers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Format Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-black/40 border border-white/5 text-xs font-mono">
            <button
              onClick={() => setAspectRatio("16:9")}
              className={`px-3 py-1 rounded-lg transition-all ${
                aspectRatio === "16:9"
                  ? "bg-lime-400 text-black font-semibold shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              16:9 Landscape
            </button>
            <button
              onClick={() => setAspectRatio("9:16")}
              className={`px-3 py-1 rounded-lg transition-all ${
                aspectRatio === "9:16"
                  ? "bg-lime-400 text-black font-semibold shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              9:16 Vertical Reel
            </button>
          </div>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lime-400 text-black text-xs font-bold hover:bg-lime-300 transition-all shadow-[0_0_20px_rgba(163,230,53,0.3)] active:scale-95"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-black" /> Pause Film
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-black" /> Preview Render
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Studio Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Video Preview Canvas */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center">
          <div
            className={`relative rounded-2xl bg-black/70 border border-white/10 overflow-hidden shadow-2xl flex flex-col items-center justify-center transition-all duration-300 ${
              aspectRatio === "16:9" ? "w-full aspect-[16/9]" : "w-[240px] aspect-[9/16]"
            }`}
          >
            {/* Ambient Background Light */}
            <div className="absolute inset-0 bg-gradient-to-tr from-lime-500/10 via-transparent to-cyan-500/10" />

            {/* Simulated Animated Remotion Component */}
            <motion.div
              animate={{
                scale: isPlaying ? [1, 1.04, 0.98, 1.02, 1] : 1,
                rotate: isPlaying ? [0, 0.5, -0.5, 0] : 0,
              }}
              transition={{
                duration: 2.8,
                repeat: isPlaying ? Infinity : 0,
                ease: "easeInOut",
              }}
              className="relative z-10 flex flex-col items-center text-center p-6"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-lime-400 to-emerald-500 flex items-center justify-center text-black font-extrabold text-xl shadow-[0_0_30px_rgba(163,230,53,0.4)] mb-4">
                A
              </div>
              <h4 className="text-xl font-extrabold text-white tracking-tight">
                Astrivix <span className="text-lime-400">Enterprise</span>
              </h4>
              <p className="text-xs text-slate-300 max-w-[280px] mt-1 font-mono">
                The zero-latency operating system for elite growth teams
              </p>

              {/* Live Beat Marker Visualizer */}
              <div className="flex items-center gap-1.5 mt-5">
                {[40, 75, 55, 90, 65, 100, 45, 80, 60].map((h, i) => (
                  <motion.div
                    key={i}
                    className="w-1 rounded-full bg-lime-400"
                    animate={{
                      height: isPlaying ? [8, h * 0.3, 12, h * 0.25, 8] : 8,
                      opacity: isPlaying ? [0.5, 1, 0.6, 1, 0.5] : 0.4,
                    }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.08,
                    }}
                  />
                ))}
              </div>
            </motion.div>

            {/* Video Watermark & Status */}
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-slate-400 pointer-events-none">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping" />
                {isPlaying ? "00:14.2 / 00:24.0" : "PAUSED"}
              </span>
              <span>120 FPS • 4K REMOTION</span>
            </div>
          </div>
        </div>

        {/* Right: Keyframe Timeline & Remotion Controls */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-lime-400" /> Remotion Motion Tracks
              </span>
              <span className="text-[11px] font-mono text-lime-400">
                5 Active Layers
              </span>
            </div>

            {/* Track Timeline List */}
            <div className="space-y-2">
              {tracks.map((track) => (
                <div
                  key={track.name}
                  onClick={() => toggleTrack(track.name)}
                  className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                    track.active
                      ? "bg-white/[0.04] border-white/10 hover:border-lime-400/40"
                      : "bg-black/30 border-white/5 opacity-50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-white flex items-center gap-2">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          track.active ? "bg-lime-400" : "bg-slate-600"
                        }`}
                      />
                      {track.name}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {track.keys.length} keyframes
                    </span>
                  </div>

                  {/* Visual timeline bar with diamond markers */}
                  <div className="relative h-2 w-full bg-black/60 rounded-full overflow-hidden">
                    {track.keys.map((k, idx) => (
                      <div
                        key={idx}
                        className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rotate-45 bg-lime-400 shadow-[0_0_6px_rgba(163,230,53,0.8)]"
                        style={{ left: `${(k / 24) * 100}%` }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Export Actions */}
          <div className="pt-2 border-t border-white/5 flex items-center gap-2">
            <button
              onClick={() => alert("NullMotion bundle exported: Astrivix_Product_Film_v2.mp4")}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white border border-white/10 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-lime-400" /> Export MP4 Package
            </button>
            <button
              onClick={() => alert("Remotion code copied to clipboard!")}
              className="px-4 py-2.5 rounded-xl bg-lime-400/10 hover:bg-lime-400/20 text-xs font-bold text-lime-400 border border-lime-400/30 transition-all"
            >
              Copy JSX
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
