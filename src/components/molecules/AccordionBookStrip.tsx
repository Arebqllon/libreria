// src/components/molecules/AccordionBookStrip.tsx
'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Book } from '@/types/bookstore';

interface AccordionBookStripProps {
  book: Book;
  isExpanded: boolean;
  onHoverStart: () => void;
  onSelectBook: (book: Book) => void;
  spineColor: string;
}

export const AccordionBookStrip: React.FC<AccordionBookStripProps> = ({
  book,
  isExpanded,
  onHoverStart,
  onSelectBook,
  spineColor,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onMouseEnter={onHoverStart}
      onFocus={onHoverStart}
      onClick={() => onSelectBook(book)}
      aria-label={`Seleccionar ${book.title} de ${book.author}`}
      layout={!shouldReduceMotion}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b4532a] cursor-pointer ${
        isExpanded
          ? 'flex-[2.5] border-[#b4532a]/60 bg-[#fffdf9]/95 shadow-sm'
          : 'flex-[0.9] border-[#dfd3be] bg-[#f5efe3]/90 hover:bg-[#fffdf9]/90'
      }`}
    >
      <div
        aria-hidden="true"
        className={`h-2.5 w-full rounded-full ${spineColor}`}
      />

      <div className="my-auto py-2">
        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8a7d6b]">
          {book.category}
        </span>
        <p className="mt-1 line-clamp-2 font-heading text-xs font-bold leading-snug text-[#1f1d1b] sm:text-sm">
          {book.title}
        </p>
        <p className="mt-1 line-clamp-1 text-[11px] font-medium text-[#6e6457]">
          {book.author}
        </p>
      </div>

      <span className="text-[10px] font-semibold text-[#9a3412]">
        {isExpanded ? 'Activo en visor →' : 'Expandir'}
      </span>
    </motion.button>
  );
};

export default AccordionBookStrip;