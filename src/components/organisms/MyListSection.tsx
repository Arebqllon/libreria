// src/components/organisms/MyListSection.tsx
'use client';

import React, { useMemo, useState } from 'react';
import { Bookmark, BookOpen, ShoppingBag } from 'lucide-react';
import { Book, BookCategory } from '@/types/bookstore';
import { useBookstore } from '@/context/BookstoreContext';

const CATEGORY_COVERS: Record<string, string> = {
  Fantasía:
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80',
  'Ciencia Ficción':
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
  Clásicos:
    'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80',
  Ficción:
    'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=900&q=80',
  'Diseño & Arte':
    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80',
};

const DEFAULT_COVER =
  'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=900&q=80';

interface SavedBookCardProps {
  book: Book & { coverImage?: string };
  onOpenReading: (book: Book) => void;
  onAdd: (book: Book) => void;
  onRemove: (bookId: string) => void;
}

const SavedBookCard: React.FC<SavedBookCardProps> = ({
  book,
  onOpenReading,
  onAdd,
  onRemove,
}) => {
  const fallback = CATEGORY_COVERS[book.category] ?? DEFAULT_COVER;
  const [imgSrc, setImgSrc] = useState<string>(book.coverImage || fallback);

  const pageLabel =
    typeof book.pages === 'number' && book.pages > 0
      ? `${book.pages} págs.`
      : 'Edición completa';

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#e6dccb] bg-[#fffdf9] shadow-xs">
      <div>
        <div className="relative h-48 w-full overflow-hidden bg-[#f3ece0]">
          <img
            src={imgSrc}
            alt={book.title}
            onLoad={(e) => {
              if (
                e.currentTarget.naturalWidth <= 2 ||
                e.currentTarget.naturalHeight <= 2
              ) {
                setImgSrc(fallback);
              }
            }}
            onError={() => setImgSrc(fallback)}
            className="h-full w-full object-cover object-center"
          />
          <span className="absolute left-3 top-3 rounded-full border border-[#e6dccb] bg-[#fcf9f2]/95 px-3 py-1 text-[11px] font-semibold text-[#5c5349]">
            {book.category}
          </span>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#9a3412]">
            <span>{pageLabel}</span>
            <span className="font-heading text-sm font-bold text-[#1f1d1b]">
              {new Intl.NumberFormat('es-CO', {
                style: 'currency',
                currency: 'COP',
                maximumFractionDigits: 0,
              }).format(book.price)}
            </span>
          </div>
          <h3 className="mt-2 font-heading text-base font-bold text-[#1f1d1b]">
            {book.title}
          </h3>
          <p className="mt-0.5 text-xs text-[#6e6457]">{book.author}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-[#f0e8da] px-5 py-3.5">
        <button
          type="button"
          onClick={() => onOpenReading(book)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#e2d7c3] bg-[#fcf9f2] px-3 py-2 text-xs font-semibold text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#9a3412] cursor-pointer"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Leer</span>
        </button>
        <button
          type="button"
          onClick={() => onAdd(book)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#b4532a] px-3 py-2 text-xs font-semibold text-[#fffdf9] transition-colors hover:bg-[#9a3412] cursor-pointer"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>Añadir</span>
        </button>
        <button
          type="button"
          onClick={() => onRemove(book.id)}
          aria-label="Quitar de Mi Lista"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e2d7c3] bg-[#fcf9f2] text-[#b4532a] transition-colors hover:border-[#b4532a] cursor-pointer"
        >
          <Bookmark className="h-4 w-4 fill-[#b4532a]" />
        </button>
      </div>
    </article>
  );
};

export const MyListSection: React.FC = () => {
  const {
    books,
    savedBookIds,
    toggleSavedBook,
    addToCart,
    setActiveReadingBook,
  } = useBookstore();

  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

  const categories = useMemo<BookCategory[]>(() => {
    const unique = Array.from(new Set(books.map((b) => b.category)));
    return ['Todas', ...unique];
  }, [books]);

  const savedBooks = useMemo(() => {
    return books.filter((book) => {
      const inList = savedBookIds.includes(book.id);
      if (!inList) return false;
      if (selectedCategory === 'Todas') return true;
      return book.category === selectedCategory;
    });
  }, [books, savedBookIds, selectedCategory]);

  const handleOpenReading = (book: Book) => {
    setActiveReadingBook(book);
  };

  const handleAddBook = (book: Book) => {
    addToCart(book, { openDrawer: false });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e6dccb] pb-5">
        <div>
          <span className="text-xs font-bold tracking-widest text-[#b4532a] uppercase">
            Biblioteca personal
          </span>
          <h1 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b]">
            Mi Lista ({savedBookIds.length})
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === category
                  ? 'bg-[#b4532a] text-[#fffdf9]'
                  : 'border border-[#e2d7c3] bg-[#fcf9f2] text-[#5c5349] hover:border-[#b4532a]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {savedBooks.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-[#e2d7c3] bg-[#fcf9f2] p-10 text-center">
          <Bookmark className="mx-auto h-8 w-8 text-[#8a7d6b]" />
          <h2 className="mt-3 font-heading text-base font-bold text-[#1f1d1b]">
            Aún no tienes libros guardados en esta categoría
          </h2>
          <p className="mt-1 text-xs text-[#6e6457]">
            Marca el ícono de marcador en las tarjetas del catálogo para reunir tus lecturas aquí.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {savedBooks.map((book) => (
            <SavedBookCard
              key={book.id}
              book={book}
              onOpenReading={handleOpenReading}
              onAdd={handleAddBook}
              onRemove={toggleSavedBook}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default MyListSection;