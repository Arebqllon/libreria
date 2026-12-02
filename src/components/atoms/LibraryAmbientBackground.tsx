// src/components/atoms/LibraryAmbientBackground.tsx
'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const DUST_MOTES = [
  { left: '10%', top: '18%', size: 5, duration: 9, delay: 0 },
  { left: '24%', top: '62%', size: 4, duration: 11, delay: 1.2 },
  { left: '42%', top: '28%', size: 6, duration: 10, delay: 0.6 },
  { left: '65%', top: '72%', size: 4, duration: 12, delay: 2.1 },
  { left: '78%', top: '22%', size: 5, duration: 9.5, delay: 1.5 },
  { left: '88%', top: '54%', size: 4, duration: 11.5, delay: 0.9 },
];

export const LibraryAmbientBackground: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="absolute -left-24 -top-24 h-105 w-105 rounded-full bg-[#e8c3a3]/25 blur-3xl" />
      <div className="absolute right-0 top-1/3 h-115 w-115 rounded-full bg-[#d3e2da]/25 blur-3xl" />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(#cbbba0 0.75px, transparent 0.75px), linear-gradient(to bottom, rgba(251,248,242,0.55), rgba(244,237,224,0.75))',
          backgroundSize: '28px 28px, 100% 100%',
        }}
      />

      {!prefersReducedMotion &&
        DUST_MOTES.map((mote, index) => (
          <motion.span
            key={index}
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
            }}
            animate={{
              y: [0, -14, 0],
              opacity: [0.25, 0.65, 0.25],
            }}
            transition={{
              duration: mote.duration,
              repeat: Infinity,
              delay: mote.delay,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-[#c98b5b]/50"
          />
        ))}
    </div>
  );
};