'use client';

import React from 'react';
import { Book } from '@/types/bookstore';
import { BookCard } from '@/components/molecules/BookCard';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';

const CATEGORIES = [
  'Todos',
  'Fantasía',
  'Clásicos',
  'Diseño & Arte',
  'Ciencia Ficción',
  'Ficción',
] as const;

type BookCategoryFilter = (typeof CATEGORIES)[number];

interface CatalogGridProps {
  books: Book[];
  selectedCategory?: BookCategoryFilter;
  onSelectCategory?: (category: BookCategoryFilter) => void;
  savedBookIds?: string[];
  onAddToCart?: (book: Book) => void;
  onSelectForReading?: (book: Book) => void;
}

export const CatalogGrid: React.FC<CatalogGridProps> = ({
  books,
  selectedCategory = 'Todos',
  onSelectCategory,
  savedBookIds = [],
  onAddToCart,
  onSelectForReading,
}) => {
  const savedSet = new Set(savedBookIds.map((id) => String(id)));

  return (
    <section
      id="catalogo"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
            Catálogo Seleccionado
          </h2>
          <p className="mt-1 text-sm text-[#5c5349]">
            Filtra por género literario o explora los capítulos de muestra
            disponibles.
          </p>
        </div>

        {onSelectCategory && (
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className={`cursor-pointer rounded-2xl px-4 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#b4532a] text-[#fffdf9] shadow-xs'
                      : 'border border-[#e6dccb] bg-[#fffdf9] text-[#5c5349] hover:border-[#b4532a] hover:text-[#1f1d1b]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {books.length === 0 ? (
        <div className="rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-12 text-center">
          <p className="font-heading text-lg font-bold text-[#1f1d1b]">
            No encontramos libros con esos filtros
          </p>
          <p className="mt-1 text-sm text-[#5c5349]">
            Intenta cambiar la categoría o limpiar el término de búsqueda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book, index) => (
            <RevealOnScroll key={book.id} delay={(index % 3) * 0.08}>
              <BookCard
                book={book}
                isSaved={savedSet.has(String(book.id))}
                onAddToCart={onAddToCart}
                onSelectForReading={onSelectForReading}
              />
            </RevealOnScroll>
          ))}
        </div>
      )}
    </section>
  );
};