'use client';

import React from 'react';

export interface AstrivixMarkProps {
  size?: number;
  variant?: 'mark' | 'lockup' | 'wordmark';
  tone?: 'ceramic' | 'obsidian';
  descriptor?: string;
  showDescriptor?: boolean;
  className?: string;
}

export const AstrivixMark: React.FC<AstrivixMarkProps> = ({
  size = 32,
  variant = 'mark',
  tone = 'ceramic',
  descriptor = 'CORP. WORKSPACE',
  showDescriptor = true,
  className = '',
}) => {
  const isObsidian = tone === 'obsidian';
  const primaryInk = isObsidian ? '#ffffff' : '#0f172a';
  const secondaryInk = isObsidian ? '#94a3b8' : '#64748b';
  const nodeOpacity = isObsidian ? 0.5 : 0.35;

  const markSvg = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Astrivix Corp. Mark"
      className="shrink-0"
    >
      {/* Opposing Architectural Caliper Brackets */}
      <path
        d="M10 29V18C10 13.5817 13.5817 10 18 10H29"
        stroke={primaryInk}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M54 35V46C54 50.4183 50.4183 54 46 54H35"
        stroke={primaryInk}
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Orbital Precision Reference Nodes */}
      <circle cx="49" cy="15" r="2.75" fill={primaryInk} fillOpacity={nodeOpacity} />
      <circle cx="15" cy="49" r="2.75" fill={primaryInk} fillOpacity={nodeOpacity} />
      {/* Geometric 'A' Monogram & Floating Keystone */}
      <path
        d="M32 14L49 50H41L32 30.5L23 50H15L32 14Z"
        fill={primaryInk}
      />
      <path
        d="M28.5 40.5H35.5L37.5 45H26.5L28.5 40.5Z"
        fill={primaryInk}
      />
    </svg>
  );

  if (variant === 'mark') {
    return (
      <span className={`inline-flex items-center justify-center ${className}`}>
        {markSvg}
      </span>
    );
  }

  const wordmarkSize = Math.max(13, Math.round(size * 0.44));
  const descriptorSize = Math.max(9, Math.round(size * 0.23));

  if (variant === 'wordmark') {
    return (
      <span className={`inline-flex flex-col leading-none select-none ${className}`}>
        <span
          className="font-sans font-extrabold tracking-[0.16em] uppercase"
          style={{ color: primaryInk, fontSize: `${wordmarkSize}px` }}
        >
          ASTRIVIX
        </span>
        {showDescriptor && (
          <span
            className="font-mono font-semibold tracking-[0.22em] uppercase mt-1"
            style={{ color: secondaryInk, fontSize: `${descriptorSize}px` }}
          >
            {descriptor}
          </span>
        )}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      {markSvg}
      <span className="flex flex-col leading-none">
        <span
          className="font-sans font-extrabold tracking-[0.16em] uppercase"
          style={{ color: primaryInk, fontSize: `${wordmarkSize}px` }}
        >
          ASTRIVIX
        </span>
        {showDescriptor && (
          <span
            className="font-mono font-semibold tracking-[0.22em] uppercase mt-1"
            style={{ color: secondaryInk, fontSize: `${descriptorSize}px` }}
          >
            {descriptor}
          </span>
        )}
      </span>
    </span>
  );
};
