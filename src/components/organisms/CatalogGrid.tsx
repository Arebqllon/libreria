'use client';

import React from 'react';
import { Book, BookCategory } from '@/types/book';
import { BookCard } from '@/components/molecules/BookCard';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';

const CATEGORIES: BookCategory[] = [
  'Todos',
  'Fantasía',
  'Clásicos',
  'Diseño & Arte',
  'Ciencia Ficción',
  'Ficción',
];

interface CatalogGridProps {
  books: Book[];
  selectedCategory: BookCategory;
  onSelectCategory: (category: BookCategory) => void;
  wishlistIds: string[];
  onToggleWishlist: (bookId: string) => void;
  onAddToCart: (book: Book) => void;
  onOpenPreview: (book: Book) => void;
}

export const CatalogGrid: React.FC<CatalogGridProps> = ({
  books,
  selectedCategory,
  onSelectCategory,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onOpenPreview,
}) => {
  return (
    <section id="catalogo" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Encabezado y Pestañas de Categoría */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
            Catálogo Seleccionado
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Filtra por género literario o explora los capítulos de muestra disponibles.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`rounded-2xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'border border-white/80 bg-white/70 text-slate-700 hover:bg-violet-100/70'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grilla de Libros */}
      {books.length === 0 ? (
        <div className="rounded-3xl border border-white/80 bg-white/70 p-12 text-center backdrop-blur-md">
          <p className="font-heading text-lg font-bold text-slate-800">
            No encontramos libros con esos filtros
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Intenta cambiar la categoría o limpiar el término de búsqueda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book, index) => (
            <RevealOnScroll key={book.id} delay={(index % 3) * 0.08}>
              <BookCard
                book={book}
                isWishlisted={wishlistIds.includes(book.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onOpenPreview={onOpenPreview}
              />
            </RevealOnScroll>
          ))}
        </div>
      )}
    </section>
  );
};