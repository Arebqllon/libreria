// src/components/organisms/CategoriesSection.tsx
'use client';

import React, { useMemo, useState } from 'react';
import { BookOpen, RotateCcw } from 'lucide-react';
import { useBookstore } from '@/context/BookstoreContext';
import { HorizontalCategoryAccordion } from '@/components/molecules/HorizontalCategoryAccordion';
import { BookCard } from '@/components/molecules/BookCard';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';
import { Button } from '@/components/atoms/Button';
import { normalizeCatalogBooks } from '@/utils/bookCatalogOverrides';

export const CategoriesSection: React.FC = () => {
  const { books, searchQuery, setSearchQuery, addToCart, setActiveReadingBook } =
    useBookstore();
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

  const normalizedBooks = useMemo(
    () => normalizeCatalogBooks(books),
    [books]
  );

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const isAllCategories =
      selectedCategory === 'Todas' ||
      selectedCategory === 'Todas las categorías' ||
      selectedCategory === '';

    return normalizedBooks.filter((book) => {
      const matchesCategory =
        isAllCategories ||
        book.category.toLowerCase() === selectedCategory.toLowerCase();

      const matchesQuery =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.category.toLowerCase().includes(query);

      return matchesCategory && matchesQuery;
    });
  }, [normalizedBooks, selectedCategory, searchQuery]);

  const handleResetAll = () => {
    setSelectedCategory('Todas');
    setSearchQuery('');
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
              Sección Categorías
            </span>
            <h1 className="mt-1 font-heading text-3xl font-bold text-[#1f1d1b] sm:text-4xl">
              Catálogo por Géneros
            </h1>
            <p className="mt-1.5 text-sm text-[#5c5349]">
              Pasa el cursor sobre el acordeón horizontal para expandir cada
              categoría y filtrar el catálogo de tarjetas.
            </p>
          </div>
        </RevealOnScroll>

        <HorizontalCategoryAccordion
          books={normalizedBooks}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onResetFilters={() => setSearchQuery('')}
        />

        <div className="mt-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#5c5349]">
              Mostrando{' '}
              <span className="font-bold text-[#1f1d1b]">
                {filteredBooks.length}
              </span>{' '}
              {filteredBooks.length === 1 ? 'libro' : 'libros'}
              {selectedCategory !== 'Todas' && (
                <>
                  {' '}
                  en{' '}
                  <span className="font-bold text-[#9a3412]">
                    {selectedCategory}
                  </span>
                </>
              )}
              {searchQuery.trim() && (
                <>
                  {' '}
                  para &ldquo;
                  <span className="font-bold text-[#1f1d1b]">
                    {searchQuery.trim()}
                  </span>
                  &rdquo;
                </>
              )}
            </p>

            {(selectedCategory !== 'Todas' || searchQuery.trim() !== '') && (
              <Button variant="secondary" size="sm" onClick={handleResetAll}>
                <RotateCcw className="h-3.5 w-3.5" />
                Ver todos los libros
              </Button>
            )}
          </div>

          {filteredBooks.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#d8cbb6] bg-[#fffdf9] p-10 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-[#b4532a]" />
              <h2 className="mt-3 font-heading text-lg font-bold text-[#1f1d1b]">
                No se encontraron libros con ese criterio
              </h2>
              <p className="mt-1 text-sm text-[#5c5349]">
                Selecciona otra categoría en el acordeón o limpia el buscador.
              </p>
              <div className="mt-5 flex justify-center">
                <Button variant="primary" size="sm" onClick={handleResetAll}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Mostrar todos los libros
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBooks.map((book, idx) => (
                <RevealOnScroll key={book.id} delay={idx * 0.05}>
                  <BookCard
                    book={book}
                    onAddToCart={addToCart}
                    onSelectForReading={setActiveReadingBook}
                  />
                </RevealOnScroll>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};