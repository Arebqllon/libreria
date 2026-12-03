// src/components/atoms/FloatingPetalsBackground.tsx
'use client';

import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type PetalKind = 'leaf' | 'flower';

interface PetalItem {
  id: number;
  kind: PetalKind;
  leftPct: number;
  size: number;
  duration: number;
  delay: number;
  swayPx: number;
  rotateStart: number;
  rotateEnd: number;
  opacity: number;
  color: string;
  accentColor: string;
}

const PALETTE = [
  { color: '#d97706', accent: '#f59e0b' },
  { color: '#b4532a', accent: '#e08b67' },
  { color: '#4d7c6f', accent: '#8ab5a8' },
  { color: '#c26d4a', accent: '#f3d5c3' },
];

export const FloatingPetalsBackground: React.FC<{ count?: number }> = ({
  count = 16,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const petals = useMemo<PetalItem[]>(() => {
    return Array.from({ length: count }, (_, idx) => {
      const pair = PALETTE[idx % PALETTE.length];
      const kind: PetalKind = idx % 2 === 0 ? 'leaf' : 'flower';
      return {
        id: idx,
        kind,
        leftPct: ((idx * 17 + 7) % 94) + 3,
        size: 16 + ((idx * 5) % 14),
        duration: 13 + ((idx * 3) % 10),
        delay: -((idx * 2.1) % 12),
        swayPx: (idx % 2 === 0 ? 1 : -1) * (18 + ((idx * 7) % 24)),
        rotateStart: (idx * 35) % 360,
        rotateEnd: ((idx * 35) % 360) + (idx % 2 === 0 ? 220 : -220),
        opacity: 0.24 + ((idx % 4) * 0.06),
        color: pair.color,
        accentColor: pair.accent,
      };
    });
  }, [count]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {petals.map((p) => (
        <motion.div
          key={p.id}
          style={{
            left: `${p.leftPct}%`,
            top: '-40px',
            opacity: p.opacity,
          }}
          initial={{
            y: -40,
            x: 0,
            rotate: p.rotateStart,
          }}
          animate={{
            y: '112vh',
            x: [0, p.swayPx, -p.swayPx * 0.65, p.swayPx * 0.4, 0],
            rotate: p.rotateEnd,
          }}
          transition={{
            y: {
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'linear',
            },
            x: {
              duration: Math.max(4.5, p.duration * 0.42),
              delay: p.delay,
              repeat: Infinity,
              repeatType: 'mirror',
              ease: 'easeInOut',
            },
            rotate: {
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'linear',
            },
          }}
          className="absolute"
        >
          {p.kind === 'leaf' ? (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 28 28"
              fill="none"
            >
              <path
                d="M24 4C13 4 5 11 4 23C16 22 24 15 24 4Z"
                fill={p.color}
              />
              <path
                d="M5 22C10.5 16.5 16 11.5 22.5 5.5"
                stroke={p.accentColor}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 32 32"
              fill="none"
            >
              <ellipse
                cx="16"
                cy="8"
                rx="4.2"
                ry="6.2"
                fill={p.color}
              />
              <ellipse
                cx="16"
                cy="24"
                rx="4.2"
                ry="6.2"
                fill={p.color}
              />
              <ellipse
                cx="8"
                cy="16"
                rx="6.2"
                ry="4.2"
                fill={p.color}
              />
              <ellipse
                cx="24"
                cy="16"
                rx="6.2"
                ry="4.2"
                fill={p.color}
              />
              <circle cx="16" cy="16" r="3.4" fill={p.accentColor} />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default FloatingPetalsBackground;