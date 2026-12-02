// src/app/mi-lista/page.tsx
'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Bookmark, ShoppingBag, Trash2 } from 'lucide-react';
import { useBookstore } from '@/context/BookstoreContext';
import { PageShellTemplate } from '@/components/templates/PageShellTemplate';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';
import { Button } from '@/components/atoms/Button';
import { Badge } from '@/components/atoms/Badge';
import { Book } from '@/types/book';

interface BookWithTones extends Book {
  coverTone?: string;
  spineTone?: string;
  gifUrl?: string;
}

interface BookstoreListContext {
  books?: BookWithTones[];
  savedIds?: string[];
  savedBookIds?: string[];
  favorites?: string[];
  setActiveReadingBook?: (book: BookWithTones) => void;
  addToCart?: (
    book: BookWithTones,
    options?: { format?: 'physical' | 'online'; unlocksReading?: boolean }
  ) => void;
  toggleSavedBook?: (bookId: string) => void;
  toggleSave?: (bookId: string) => void;
  onToggleSave?: (bookId: string) => void;
}

export default function MiListaPage() {
  const bookstore = useBookstore() as unknown as BookstoreListContext;
  const [localSavedIds, setLocalSavedIds] = useState<string[]>([]);

  const safeBooks: BookWithTones[] = useMemo(
    () => (Array.isArray(bookstore?.books) ? bookstore.books : []),
    [bookstore?.books]
  );

  const contextSavedIds: string[] = useMemo(() => {
    if (Array.isArray(bookstore?.savedIds)) return bookstore.savedIds.map(String);
    if (Array.isArray(bookstore?.savedBookIds))
      return bookstore.savedBookIds.map(String);
    if (Array.isArray(bookstore?.favorites)) return bookstore.favorites.map(String);
    return [];
  }, [bookstore?.savedIds, bookstore?.savedBookIds, bookstore?.favorites]);

  const activeSavedIds = useMemo(() => {
    if (contextSavedIds.length > 0 || Array.isArray(bookstore?.savedIds)) {
      return contextSavedIds;
    }
    return localSavedIds;
  }, [contextSavedIds, bookstore?.savedIds, localSavedIds]);

  const savedBooks = useMemo(
    () => safeBooks.filter((b) => activeSavedIds.includes(String(b.id))),
    [safeBooks, activeSavedIds]
  );

  const handleRemoveSaved = (bookId: string) => {
    const externalToggle =
      bookstore?.toggleSavedBook ?? bookstore?.toggleSave ?? bookstore?.onToggleSave;
    if (typeof externalToggle === 'function') {
      externalToggle(bookId);
    } else {
      setLocalSavedIds((prev) => prev.filter((id) => id !== bookId));
    }
  };

  return (
    <PageShellTemplate>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#e6dccb] pb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                Página Mi Lista
              </span>
              <h1 className="mt-1 font-heading text-3xl font-bold text-[#1f1d1b] sm:text-4xl">
                Mis Lecturas Guardadas
              </h1>
              <p className="mt-1 text-sm text-[#6e6457]">
                Títulos marcados para leer en línea o añadir a tu bolsa de compra.
              </p>
            </div>
            <Badge variant="sage">
              <Bookmark className="h-3.5 w-3.5" />
              {savedBooks.length}{' '}
              {savedBooks.length === 1 ? 'libro guardado' : 'libros guardados'}
            </Badge>
          </div>
        </RevealOnScroll>

        {savedBooks.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#d8cbb6] bg-[#fffdf9] p-12 text-center">
            <Bookmark className="mx-auto h-10 w-10 text-[#b4532a]/70" />
            <h2 className="mt-3 font-heading text-xl font-bold text-[#1f1d1b]">
              Aún no tienes libros en Mi Lista
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#6e6457]">
              Explora el catálogo en Categorías y pulsa el ícono de marcador en
              cualquier libro para guardarlo aquí.
            </p>
            <div className="mt-6">
              <Link href="/categorias">
                <Button variant="terracotta" size="md">
                  Explorar Categorías
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {savedBooks.map((book) => {
              const coverTone = book.coverTone ?? '#b4532a';
              const spineTone = book.spineTone ?? '#7c2d12';

              return (
                <RevealOnScroll key={book.id}>
                  <article className="flex h-full flex-col justify-between rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-6 shadow-xs">
                    <div>
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <Badge variant="terracotta">{book.category}</Badge>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/10"
                            style={{ backgroundColor: coverTone }}
                            title="Tono de portada"
                          />
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/10"
                            style={{ backgroundColor: spineTone }}
                            title="Tono de lomo"
                          />
                        </div>
                      </div>

                      <h2 className="font-heading text-xl font-bold text-[#1f1d1b]">
                        {book.title}
                      </h2>
                      <p className="mt-0.5 text-xs font-medium text-[#6e6457]">
                        {book.author}
                      </p>

                      {book.synopsis && (
                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#5c5349]">
                          {book.synopsis}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 border-t border-[#f0e8da] pt-4">
                      <div className="mb-4 flex items-center justify-between">
                        <span className="text-xs text-[#7c7265]">
                          Edición física
                        </span>
                        <span className="font-heading text-lg font-bold text-[#1f1d1b]">
                          ${book.price.toLocaleString('es-CO')}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href="/lectura-online"
                          onClick={() => bookstore?.setActiveReadingBook?.(book)}
                          className="flex-1"
                        >
                          <Button
                            variant="secondary"
                            size="sm"
                            className="w-full"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            Leer
                          </Button>
                        </Link>

                        <Button
                          variant="terracotta"
                          size="sm"
                          onClick={() =>
                            bookstore?.addToCart?.(book, {
                              format: 'physical',
                              unlocksReading: false,
                            })
                          }
                          className="flex-1"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Añadir
                        </Button>

                        <button
                          type="button"
                          onClick={() => handleRemoveSaved(String(book.id))}
                          aria-label={`Quitar ${book.title} de Mi Lista`}
                          className="rounded-full border border-[#e6dccb] p-2 text-[#6e6457] transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>
        )}
      </section>
    </PageShellTemplate>
  );
}