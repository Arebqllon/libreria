'use client';

import React from 'react';
import { BookCategory } from '@/types/bookstore';

interface CategoryPillProps {
  category: BookCategory;
  count: number;
  isSelected: boolean;
  onSelect: (category: BookCategory) => void;
}

export const CategoryPill: React.FC<CategoryPillProps> = ({
  category,
  count,
  isSelected,
  onSelect,
}) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(category)}
      className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
        isSelected
          ? 'bg-[#b4532a] text-[#fffdf9] shadow-xs'
          : 'border border-[#dfd5c3] bg-[#fffdf9] text-[#4a4238] hover:border-[#cbbba0] hover:bg-[#f5efe4]'
      }`}
    >
      <span>{category}</span>
      <span
        className={`rounded-full px-2 py-0.5 text-[10px] ${
          isSelected
            ? 'bg-[#fffdf9]/20 text-[#fffdf9]'
            : 'bg-[#f4ede0] text-[#6e6457]'
        }`}
      >
        {count}
      </span>
    </button>
  );
};