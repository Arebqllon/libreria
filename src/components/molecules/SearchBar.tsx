// src/components/molecules/SearchBar.tsx
'use client';

import React from 'react';
import { Search, X } from 'lucide-react';
import { useBookstore } from '@/context/BookstoreContext';

export interface SearchBarProps {
  placeholder?: string;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Buscar título, autor o categoría...',
  className = '',
}) => {
  const { searchQuery, setSearchQuery } = useBookstore();

  return (
    <div className={`relative flex w-full items-center ${className}`}>
      <Search
        className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#8a7d6b]"
        aria-hidden="true"
      />
      <input
        type="search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder={placeholder}
        aria-label="Buscar libros en CasaLectora"
        className="h-9 w-full rounded-full border border-[#e2d7c3] bg-[#fcf9f2] pl-9 pr-8 text-xs font-medium text-[#1f1d1b] placeholder-[#8a7d6b] transition-colors focus:border-[#b4532a] focus:bg-[#fffdf9] focus:outline-none"
      />
      {searchQuery.trim().length > 0 && (
        <button
          type="button"
          onClick={() => setSearchQuery('')}
          aria-label="Limpiar búsqueda"
          className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full text-[#8a7d6b] transition-colors hover:bg-[#f0e8da] hover:text-[#1f1d1b] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;