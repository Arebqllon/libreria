// src/components/atoms/HeartFavoriteButton.tsx
'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart } from 'lucide-react';

export interface HeartFavoriteButtonProps {
  isFavorite: boolean;
  bookTitle: string;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

export const HeartFavoriteButton: React.FC<HeartFavoriteButtonProps> = ({
  isFavorite,
  bookTitle,
  onToggle,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.85 }}
      aria-pressed={isFavorite}
      aria-label={
        isFavorite
          ? `Quitar ${bookTitle} de Mi Lista`
          : `Guardar ${bookTitle} en Mi Lista`
      }
      title={isFavorite ? 'Quitar de Mi Lista' : 'Guardar en Mi Lista'}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${
        isFavorite
          ? 'border-[#ef4444] bg-[#ef4444] text-white shadow-sm'
          : 'border-white/75 bg-[#181512]/60 text-white hover:bg-[#181512]/80'
      } ${className}`}
    >
      <Heart
        className={`h-4 w-4 transition-colors duration-200 ${
          isFavorite ? 'fill-white text-white' : 'fill-transparent text-white'
        }`}
      />
    </motion.button>
  );
};