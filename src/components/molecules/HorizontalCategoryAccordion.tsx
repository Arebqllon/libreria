// src/components/molecules/HorizontalCategoryAccordion.tsx
'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, BookOpen, RotateCcw } from 'lucide-react';
import { Book } from '@/types/bookstore';

interface CategoryAccordionItem {
  id: string;
  label: string;
  tagline: string;
  gifSrc: string;
  accentBg: string;
  accentText: string;
  pillBg: string;
}

interface HorizontalCategoryAccordionProps {
  books: Book[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onResetFilters?: () => void;
}

const ACCORDION_CATEGORIES: CategoryAccordionItem[] = [
  {
    id: 'Fantasía',
    label: 'Fantasía',
    tagline: 'Mundos de tinta, relojes detenidos y cartas con memoria.',
    gifSrc: '/gifs/categoria-fantasia.gif',
    accentBg: 'bg-[#f6e8df]',
    accentText: 'text-[#9a3412]',
    pillBg: 'bg-[#ead2c2]',
  },
  {
    id: 'Clásicos',
    label: 'Clásicos',
    tagline: 'Obras fundamentales con notas y traducciones cuidadas.',
    gifSrc: '/gifs/categoria-clasicos.gif',
    accentBg: 'bg-[#efe8da]',
    accentText: 'text-[#5c492e]',
    pillBg: 'bg-[#dfd3bc]',
  },
  {
    id: 'Ciencia Ficción',
    label: 'Ciencia Ficción',
    tagline: 'Invernaderos orbitales, futuros cercanos y horizontes abiertos.',
    gifSrc: '/gifs/categoria-ciencia-ficcion.gif',
    accentBg: 'bg-[#e3ece8]',
    accentText: 'text-[#2f5e52]',
    pillBg: 'bg-[#cde0d8]',
  },
  {
    id: 'Ficción',
    label: 'Ficción',
    tagline: 'Relatos cotidianos, tardes tranquilas y voces cercanas.',
    gifSrc: '/gifs/categoria-ficcion.gif',
    accentBg: 'bg-[#f4ece2]',
    accentText: 'text-[#6e472b]',
    pillBg: 'bg-[#e6d6c3]',
  },
  {
    id: 'Diseño & Arte',
    label: 'Diseño & Arte',
    tagline: 'Proporción editorial, papel, tipografía y composición visual.',
    gifSrc: '/gifs/categoria-diseno-arte.gif',
    accentBg: 'bg-[#e7e4ef]',
    accentText: 'text-[#493f6b]',
    pillBg: 'bg-[#d4cee6]',
  },
];

export const HorizontalCategoryAccordion: React.FC<
  HorizontalCategoryAccordionProps
> = ({ books, selectedCategory, onSelectCategory, onResetFilters }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [failedGifs, setFailedGifs] = useState<Record<string, boolean>>({});

  const isAllSelected =
    selectedCategory === 'Todas' ||
    selectedCategory === 'Todas las categorías' ||
    selectedCategory === '';

  const activeId = hoveredId ?? (!isAllSelected ? selectedCategory : null);

  const handleGifError = (id: string) => {
    setFailedGifs((prev) => ({ ...prev, [id]: true }));
  };

  const handleShowAllBooks = () => {
    setHoveredId(null);
    onSelectCategory('Todas');
    onResetFilters?.();
  };

  return (
    <div className="mb-10 space-y-3 pb-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6e6457]">
        <span className="font-semibold uppercase tracking-wider text-[#4d7c6f]">
          Acordeón Horizontal · Pasa el cursor por cada categoría
        </span>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline">Clic para filtrar el catálogo</span>
          <button
            type="button"
            onClick={handleShowAllBooks}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-200 cursor-pointer ${
              isAllSelected
                ? 'border-[#e6dccb] bg-[#fffdf9] text-[#5c5349] hover:border-[#b4532a] hover:text-[#9a3412]'
                : 'border-[#b4532a] bg-[#b4532a] text-[#fffdf9] shadow-xs hover:bg-[#9a3412]'
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            <span>Ver todos los libros ({books.length})</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:h-64 lg:flex-row">
        {ACCORDION_CATEGORIES.map((cat) => {
          const categoryBooks = books.filter(
            (b) => b.category.toLowerCase() === cat.id.toLowerCase()
          );
          const count = categoryBooks.length;
          const bookTitles = categoryBooks.map((b) => b.title).join(' · ');
          const isExpanded = activeId === cat.id;
          const isSelected = selectedCategory === cat.id;
          const showGif = !failedGifs[cat.id];

          return (
            <button
              key={cat.id}
              type="button"
              onMouseEnter={() => setHoveredId(cat.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(cat.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() =>
                onSelectCategory(selectedCategory === cat.id ? 'Todas' : cat.id)
              }
              style={{ position: 'relative' }}
              className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border p-4 text-left transition-[flex-grow,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                isExpanded
                  ? 'lg:flex-[2.2] border-[#b4532a] shadow-lg shadow-[#b4532a]/15'
                  : 'lg:flex-[0.85] border-[#e6dccb] hover:border-[#c8b79f]'
              } ${isSelected ? 'ring-2 ring-[#b4532a]/40' : ''} ${cat.accentBg}`}
            >
              {showGif && (
                <Image
                  src={cat.gifSrc}
                  alt={`Animación de la categoría ${cat.label}`}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  onError={() => handleGifError(cat.id)}
                  className={`object-cover object-center transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExpanded
                      ? 'scale-100 opacity-95'
                      : 'scale-100 opacity-60 group-hover:opacity-80'
                  }`}
                />
              )}

              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                  showGif
                    ? 'bg-linear-to-t from-[#1f1d1b]/85 via-[#1f1d1b]/25 to-transparent'
                    : 'bg-linear-to-t from-[#fffdf9]/95 via-[#fffdf9]/75 to-[#fffdf9]/45'
                }`}
              />

              <div className="relative z-10 flex items-center justify-between gap-1.5">
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs ${
                    showGif
                      ? 'bg-[#fffdf9]/90 text-[#1f1d1b] shadow-2xs'
                      : `${cat.pillBg} ${cat.accentText}`
                  }`}
                >
                  <BookOpen className="h-3 w-3 shrink-0 text-[#b4532a]" />
                  <span>
                    {count} {count === 1 ? 'libro' : 'libros'}
                  </span>
                </span>

                {isExpanded && (
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                      showGif
                        ? 'bg-[#fffdf9]/85 text-[#1f1d1b]'
                        : 'bg-transparent text-[#7c7265]'
                    }`}
                  >
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#b4532a]" />
                  </span>
                )}
              </div>

              <div className="relative z-10 mt-4 min-w-0">
                <h3
                  className={`truncate font-heading text-lg font-bold transition-colors duration-300 ${
                    isExpanded
                      ? 'text-[#f6c4a4]'
                      : showGif
                        ? 'text-[#fbf8f2]'
                        : 'text-[#1f1d1b]'
                  }`}
                >
                  {cat.label}
                </h3>

                <div
                  className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExpanded
                      ? 'mt-1 grid-rows-[1fr] opacity-100'
                      : 'mt-0 grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p
                      className={`line-clamp-2 text-xs leading-snug ${
                        showGif ? 'text-[#efe7d8]' : 'text-[#5c5349]'
                      }`}
                    >
                      {cat.tagline}
                    </p>

                    {bookTitles && (
                      <p
                        className={`mt-1.5 truncate text-[11px] font-semibold ${
                          showGif ? 'text-[#f6c4a4]' : 'text-[#9a3412]'
                        }`}
                      >
                        Títulos: {bookTitles}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};