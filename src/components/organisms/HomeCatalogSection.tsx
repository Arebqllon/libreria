// src/components/organisms/HomeCatalogSection.tsx
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { BookOpen, Bookmark, ShoppingBag, Star } from 'lucide-react';
import { useBookstore } from '@/context/BookstoreContext';
import { GifMedia } from '@/components/atoms/GifMedia';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';

interface CatalogBookItem {
  id: string | number;
  title?: string;
  author?: string;
  category?: string;
  price?: number;
  rating?: number;
  pages?: number;
  coverUrl?: string;
  gifUrl?: string;
}

interface HomeCatalogContext {
  books?: CatalogBookItem[];
  savedIds?: string[];
  savedBookIds?: string[];
  setActiveReadingBook?: (book: CatalogBookItem) => void;
  addToCart?: (
    book: CatalogBookItem,
    options?: { format?: 'physical' | 'online'; unlocksReading?: boolean }
  ) => void;
  toggleSavedBook?: (bookId: string) => void;
  toggleSave?: (bookId: string) => void;
}

const STARTER_HOME_BOOKS: CatalogBookItem[] = [
  {
    id: 'inicio-1',
    title: 'La Ciudad de los Cipreses',
    author: 'Valeria Restrepo',
    category: 'Fantasía',
    price: 54000,
    rating: 4.9,
    pages: 312,
    coverUrl: '/gifs/categoria-fantasia.gif',
  },
  {
    id: 'inicio-2',
    title: 'Cartas desde el Invierno',
    author: 'Mateo Arbeláez',
    category: 'Ficción',
    price: 46000,
    rating: 4.8,
    pages: 248,
    coverUrl: '/gifs/categoria-ficcion.gif',
  },
  {
    id: 'inicio-3',
    title: 'Arquitectura del Silencio',
    author: 'Camila Osorio',
    category: 'Ensayo',
    price: 52000,
    rating: 4.7,
    pages: 196,
    coverUrl: '/gifs/categoria-ensayo.gif',
  },
  {
    id: 'inicio-4',
    title: 'Bitácora de un Viajero',
    author: 'Andrés Montoya',
    category: 'Aventura',
    price: 49000,
    rating: 4.8,
    pages: 274,
    coverUrl: '/gifs/categoria-aventura.gif',
  },
];

export const HomeCatalogSection: React.FC = () => {
  const bookstore = useBookstore() as unknown as HomeCatalogContext;

  const displayedBooks: CatalogBookItem[] = useMemo(() => {
    const contextBooks = Array.isArray(bookstore?.books) ? bookstore.books : [];
    if (contextBooks.length >= 4) {
      return contextBooks.slice(0, 8);
    }
    if (contextBooks.length > 0) {
      const existingIds = new Set(contextBooks.map((b) => String(b.id)));
      const filler = STARTER_HOME_BOOKS.filter(
        (item) => !existingIds.has(String(item.id))
      );
      return [...contextBooks, ...filler].slice(0, 8);
    }
    return STARTER_HOME_BOOKS;
  }, [bookstore?.books]);

  const savedIdSet = useMemo(() => {
    const rawIds = Array.isArray(bookstore?.savedIds)
      ? bookstore.savedIds
      : Array.isArray(bookstore?.savedBookIds)
      ? bookstore.savedBookIds
      : [];
    return new Set(rawIds.map(String));
  }, [bookstore?.savedIds, bookstore?.savedBookIds]);

  const handleToggleSave = (idStr: string) => {
    const fn = bookstore?.toggleSavedBook ?? bookstore?.toggleSave;
    if (typeof fn === 'function') {
      fn(idStr);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <RevealOnScroll>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#e6dccb] pb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
              Catálogo Destacado
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
              Libros recomendados para hoy
            </h2>
          </div>

          <Link
            href="/categorias"
            className="rounded-full border border-[#dfd5c3] bg-[#fffdf9] px-4 py-2 text-xs font-semibold text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#9a3412]"
          >
            Ver todo el catálogo
          </Link>
        </div>
      </RevealOnScroll>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {displayedBooks.map((book) => {
          const idStr = String(book.id);
          const isSaved = savedIdSet.has(idStr);
          const title = book.title ?? 'Título sin nombre';
          const author = book.author ?? 'Autoría CasaLectora';
          const category = book.category ?? 'General';
          const price =
            typeof book.price === 'number' && !Number.isNaN(book.price)
              ? book.price
              : 48000;
          const rating =
            typeof book.rating === 'number' && !Number.isNaN(book.rating)
              ? book.rating.toFixed(1)
              : '4.8';
          const pages =
            typeof book.pages === 'number' && !Number.isNaN(book.pages)
              ? book.pages
              : 220;
          const mediaSrc = book.coverUrl || book.gifUrl;

          return (
            <RevealOnScroll key={idStr}>
              <article className="group flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#e6dccb] bg-[#fffdf9] shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#d4c3a8] hover:shadow-md">
                <div>
                  <div className="relative h-56 w-full overflow-hidden bg-[#f3ece0]">
                    <GifMedia
                      src={mediaSrc}
                      alt={title}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />

                    <span className="absolute left-3 top-3 rounded-full border border-[#e6dccb] bg-[#fcf9f2]/95 px-3 py-1 text-[11px] font-semibold text-[#5c5349]">
                      {category}
                    </span>

                    {(bookstore?.toggleSavedBook || bookstore?.toggleSave) && (
                      <button
                        type="button"
                        onClick={() => handleToggleSave(idStr)}
                        aria-label={
                          isSaved ? 'Quitar de mi lista' : 'Guardar en mi lista'
                        }
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#e6dccb] bg-[#fffdf9]/95 text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#b4532a] cursor-pointer"
                      >
                        <Bookmark
                          className={`h-4 w-4 ${
                            isSaved ? 'fill-[#b4532a] text-[#b4532a]' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#9a3412]">
                        <Star className="h-3.5 w-3.5 fill-[#b4532a] text-[#b4532a]" />
                        {rating} · {pages} págs.
                      </span>
                      <span className="font-heading text-sm font-bold text-[#1f1d1b]">
                        ${price.toLocaleString('es-CO')}
                      </span>
                    </div>

                    <h3 className="font-heading text-base font-bold text-[#1f1d1b] line-clamp-1">
                      {title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6e6457] line-clamp-1">
                      {author}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-[#f0e8da] px-5 py-3.5">
                  <Link
                    href="/lectura-online"
                    onClick={() => bookstore?.setActiveReadingBook?.(book)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#e2d7c3] bg-[#fcf9f2] px-3 py-2 text-xs font-semibold text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#9a3412]"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Leer</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      bookstore?.addToCart?.(book, {
                        format: 'physical',
                        unlocksReading: false,
                      })
                    }
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#b4532a] px-3 py-2 text-xs font-semibold text-[#fffdf9] transition-colors hover:bg-[#9a3412] cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Añadir</span>
                  </button>
                </div>
              </article>
            </RevealOnScroll>
          );
        })}
      </div>
    </section>
  );
};