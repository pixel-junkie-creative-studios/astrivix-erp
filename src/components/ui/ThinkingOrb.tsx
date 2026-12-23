"use client";

import React from "react";
import { motion } from "framer-motion";

export type OrbState = "idle" | "listening" | "searching" | "thinking" | "solving" | "working";

interface ThinkingOrbProps {
  state?: OrbState;
  size?: number;
  className?: string;
  showLabel?: boolean;
}

export function ThinkingOrb({
  state = "idle",
  size = 28,
  className = "",
  showLabel = false,
}: ThinkingOrbProps) {
  const config = {
    idle: {
      color1: "#0f172a",
      color2: "#475569",
      label: "Ready",
      speed: 6,
      scalePulse: [1, 1.05, 1],
    },
    listening: {
      color1: "#1e40af",
      color2: "#3b82f6",
      label: "Agent listening...",
      speed: 2,
      scalePulse: [1, 1.2, 0.95, 1.08, 1],
    },
    searching: {
      color1: "#92400e",
      color2: "#d97706",
      label: "Searching...",
      speed: 1.5,
      scalePulse: [1, 1.15, 0.92, 1],
    },
    thinking: {
      color1: "#334155",
      color2: "#64748b",
      label: "Thinking...",
      speed: 3,
      scalePulse: [1, 1.16, 0.92, 1.1, 1],
    },
    solving: {
      color1: "#065f46",
      color2: "#059669",
      label: "Solving...",
      speed: 1.8,
      scalePulse: [0.95, 1.12, 0.95],
    },
    working: {
      color1: "#9f1239",
      color2: "#be123c",
      label: "Working...",
      speed: 1.2,
      scalePulse: [1, 1.2, 0.9, 1],
    },
  }[state];

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        {/* Subtle studio halo */}
        <motion.div
          className="absolute inset-0 rounded-full blur-sm opacity-25"
          style={{
            background: `radial-gradient(circle, ${config.color1} 0%, ${config.color2} 70%, transparent 100%)`,
          }}
          animate={{
            scale: config.scalePulse,
            opacity: [0.18, 0.32, 0.18],
          }}
          transition={{
            duration: config.speed,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Outer precision orbital ring */}
        <motion.div
          className="absolute inset-0 rounded-full border border-slate-900/15"
          animate={{ rotate: 360 }}
          transition={{
            duration: config.speed * 2,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full absolute -top-0.5 left-1/2 -translate-x-1/2 shadow-sm"
            style={{ backgroundColor: config.color1 }}
          />
        </motion.div>

        {/* Core ceramic sphere */}
        <motion.div
          className="relative rounded-full shadow-inner overflow-hidden border border-slate-900/10"
          style={{
            width: size * 0.72,
            height: size * 0.72,
            background: `radial-gradient(circle at 35% 35%, #f8fafc 0%, ${config.color2} 48%, ${config.color1} 100%)`,
          }}
          animate={{
            rotate: [0, 180, 360],
            scale: [1, 1.06, 1],
          }}
          transition={{
            duration: config.speed,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {/* Specular sheen */}
          <div className="absolute top-0.5 left-1 w-2 h-1 bg-white/80 rounded-full blur-[0.5px] rotate-[-20deg]" />
        </motion.div>
      </div>

      {showLabel && (
        <span className="text-xs font-mono font-medium tracking-wide text-[#475569]">
          {config.label}
        </span>
      )}
    </div>
  );
}
