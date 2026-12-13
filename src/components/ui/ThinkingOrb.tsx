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
  // Configs based on libraries.dev design shown in anaav.y reel
  const config = {
    idle: {
      color1: "#a3e635",
      color2: "#22c55e",
      label: "Ready",
      speed: 6,
      scalePulse: [1, 1.05, 1],
    },
    listening: {
      color1: "#06b6d4",
      color2: "#3b82f6",
      label: "Agent listening...",
      speed: 2,
      scalePulse: [1, 1.25, 0.95, 1.1, 1],
    },
    searching: {
      color1: "#f59e0b",
      color2: "#ec4899",
      label: "Searching...",
      speed: 1.5,
      scalePulse: [1, 1.15, 0.9, 1],
    },
    thinking: {
      color1: "#a855f7",
      color2: "#6366f1",
      label: "Thinking...",
      speed: 3,
      scalePulse: [1, 1.2, 0.9, 1.15, 1],
    },
    solving: {
      color1: "#10b981",
      color2: "#a3e635",
      label: "Solving...",
      speed: 1.8,
      scalePulse: [0.95, 1.15, 0.95],
    },
    working: {
      color1: "#e11d48",
      color2: "#f97316",
      label: "Working...",
      speed: 1.2,
      scalePulse: [1, 1.25, 0.85, 1],
    },
  }[state];

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        {/* Glow halo */}
        <motion.div
          className="absolute inset-0 rounded-full blur-md opacity-60"
          style={{
            background: `radial-gradient(circle, ${config.color1} 0%, ${config.color2} 70%, transparent 100%)`,
          }}
          animate={{
            scale: config.scalePulse,
            opacity: [0.4, 0.8, 0.4],
          }}
          transition={{
            duration: config.speed,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Outer orbital rings */}
        <motion.div
          className="absolute inset-0 rounded-full border border-white/20"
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

        {/* Core sphere */}
        <motion.div
          className="relative rounded-full shadow-inner overflow-hidden"
          style={{
            width: size * 0.72,
            height: size * 0.72,
            background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${config.color1} 40%, ${config.color2} 80%, #050608 100%)`,
          }}
          animate={{
            rotate: [0, 180, 360],
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: config.speed,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {/* Specular sheen */}
          <div className="absolute top-0.5 left-1 w-2 h-1 bg-white/70 rounded-full blur-[0.5px] rotate-[-20deg]" />
        </motion.div>
      </div>

      {showLabel && (
        <span className="text-xs font-mono font-medium tracking-wide text-white/80">
          {config.label}
        </span>
      )}
    </div>
  );
}
