// src/components/organisms/ChapterReaderSection.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Globe,
  Lock,
  Package,
  Unlock,
} from 'lucide-react';
import { useBookstore } from '@/context/BookstoreContext';

type ReaderTheme = 'pergamino' | 'marfil' | 'tarde';

interface ChapterShape {
  id?: string | number;
  number?: number;
  title?: string;
  body?: string;
  content?: string[] | string;
  gifUrl?: string;
  isPremium?: boolean;
}

interface ReaderBookShape {
  id?: string;
  title?: string;
  author?: string;
  price?: number;
  digitalPrice?: number;
  gifUrl?: string;
  isUnlocked?: boolean;
  chapters?: ChapterShape[];
}

interface ReaderBookstoreContext {
  activeReadingBook?: ReaderBookShape;
  books?: ReaderBookShape[];
  isBookUnlocked?: (bookId?: string) => boolean;
  unlockedBookIds?: string[];
  buyOnlineAndGoToCart?: (book: ReaderBookShape) => void;
  addToCart?: (
    book: ReaderBookShape,
    options?: { format?: 'physical' | 'online'; unlocksReading?: boolean }
  ) => void;
  setIsCartOpen?: (open: boolean) => void;
}

const THEME_STYLES: Record<
  ReaderTheme,
  {
    shell: string;
    topBar: string;
    textPrimary: string;
    textMuted: string;
    pillActive: string;
    pillInactive: string;
  }
> = {
  pergamino: {
    shell: 'bg-[#fcf9f2] text-[#1f1d1b] border-[#e8decb]',
    topBar: 'bg-[#f5efe2] border-[#e6dccb]',
    textPrimary: 'text-[#1f1d1b]',
    textMuted: 'text-[#6e6457]',
    pillActive: 'bg-[#1f1d1b] text-[#fffdf9]',
    pillInactive: 'bg-[#fffdf9] text-[#5c5349] border-[#e2d7c3]',
  },
  marfil: {
    shell: 'bg-[#ffffff] text-[#1f1d1b] border-[#e5e7eb]',
    topBar: 'bg-[#f8f7f4] border-[#e5e7eb]',
    textPrimary: 'text-[#1f1d1b]',
    textMuted: 'text-[#6b7280]',
    pillActive: 'bg-[#1f1d1b] text-[#ffffff]',
    pillInactive: 'bg-[#ffffff] text-[#4b5563] border-[#d1d5db]',
  },
  tarde: {
    shell: 'bg-[#f7efe2] text-[#261f18] border-[#dfd0b8]',
    topBar: 'bg-[#efe3cf] border-[#dfd0b8]',
    textPrimary: 'text-[#261f18]',
    textMuted: 'text-[#6e5c48]',
    pillActive: 'bg-[#9a3412] text-[#fffdf9]',
    pillInactive: 'bg-[#fcf7ee] text-[#5c4936] border-[#d9c7ab]',
  },
};

const FALLBACK_CHAPTERS: ChapterShape[] = [
  {
    id: 'cap-1',
    number: 1,
    title: 'El Taller del Ciprés',
    gifUrl: '/gifs/categoria-fantasia.gif',
    isPremium: false,
    body: 'Cada mañana, cuando el aroma a café recién molido y papel envejecido llenaba el patio de piedra, Clara abría los postigos del taller. Sobre la mesa de roble aguardaba un legajo atado con cinta de lino crudo y una caligrafía serena.\n\nNo había remitente en el sobre, pero el sello de lacre verde salvia llevaba grabada la silueta de un árbol partido por la mitad. La brisa húmeda movía las ramas altas del ciprés mientras la lluvia fina golpeaba los cristales del ventanal.\n\nClara encendió la lámpara de latón y desplegó la primera hoja con cuidado. Cada palabra parecía haber esperado años para ser leída en voz baja.',
  },
  {
    id: 'cap-2',
    number: 2,
    title: 'La Tinta que Recuerda',
    gifUrl: '/gifs/categoria-fantasia.gif',
    isPremium: true,
    body: 'A medida que avanzaba el segundo cuaderno, las letras cambiaban de matiz según la hora del día. Al mediodía tomaban un tono ámbar; al caer la noche, un azul profundo de tinta ferrogálica.\n\nClara comprendió entonces que las cartas no narraban lo que había ocurrido en el jardín, sino lo que aún podía volver a ocurrir si alguien se atrevía a responder.',
  },
  {
    id: 'cap-3',
    number: 3,
    title: 'El Reloj del Patio',
    gifUrl: '/gifs/categoria-fantasia.gif',
    isPremium: true,
    body: 'El viejo reloj de sol del patio marcó las seis aunque el cielo ya estaba cubierto de estrellas. Clara dejó la pluma sobre el tintero y abrió la puerta hacia el sendero de grava.\n\nAl final del camino, bajo el ciprés más antiguo, la esperaba la respuesta que había buscado durante todo el invierno.',
  },
];

function extractParagraphs(chapter?: ChapterShape | null): string[] {
  if (!chapter) return [];

  if (typeof chapter.body === 'string' && chapter.body.trim().length > 0) {
    return chapter.body
      .split(/\n\s*\n|\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  if (Array.isArray(chapter.content) && chapter.content.length > 0) {
    return chapter.content
      .map((p) => (typeof p === 'string' ? p.trim() : ''))
      .filter(Boolean);
  }

  if (typeof chapter.content === 'string' && chapter.content.trim().length > 0) {
    return chapter.content
      .split(/\n\s*\n|\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  return [];
}

export const ChapterReaderSection: React.FC = () => {
  const router = useRouter();
  const bookstore = useBookstore() as unknown as ReaderBookstoreContext;

  const book = bookstore.activeReadingBook ?? bookstore.books?.[0];
  const rawChapters: ChapterShape[] =
    Array.isArray(book?.chapters) && book.chapters.length > 0
      ? book.chapters
      : FALLBACK_CHAPTERS;

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [fontSize, setFontSize] = useState<number>(18);
  const [theme, setTheme] = useState<ReaderTheme>('pergamino');
  const [gifError, setGifError] = useState<boolean>(false);
  const [unlockedFromStorage, setUnlockedFromStorage] = useState<string[]>([]);

  useEffect(() => {
    setCurrentIndex(0);
    setGifError(false);
  }, [book?.id]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('casalectora_unlocked_books');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setUnlockedFromStorage(parsed.map(String));
        }
      }
    } catch {
      // Sin acceso a localStorage
    }
  }, []);

  const currentChapter = rawChapters[currentIndex] ?? rawChapters[0];
  const paragraphs = extractParagraphs(currentChapter);

  const bookIdStr = book?.id !== undefined ? String(book.id) : '';
  const isUnlocked = book
    ? Boolean(book.isUnlocked) ||
      unlockedFromStorage.includes(bookIdStr) ||
      (typeof bookstore.isBookUnlocked === 'function'
        ? Boolean(bookstore.isBookUnlocked(book.id))
        : false) ||
      (Array.isArray(bookstore.unlockedBookIds)
        ? bookstore.unlockedBookIds.map(String).includes(bookIdStr)
        : false)
    : false;

  const isChapterLocked = Boolean(currentChapter?.isPremium) && !isUnlocked;

  const gifSource =
    currentChapter?.gifUrl || book?.gifUrl || '/gifs/categoria-fantasia.gif';
  const currentTheme = THEME_STYLES[theme];
  const physicalPrice = book?.price ?? 48000;
  const onlinePrice = book?.digitalPrice ?? Math.round(physicalPrice * 0.5);

  const goToCart = () => {
    if (typeof bookstore.setIsCartOpen === 'function') {
      bookstore.setIsCartOpen(true);
    } else {
      router.push('/carrito');
    }
  };

  const handleBuyOnline = () => {
    if (!book) return;

    try {
      if (bookIdStr) {
        window.localStorage.setItem('casalectora_pending_unlock', bookIdStr);
      }
    } catch {
      // Sin acceso a localStorage
    }

    if (typeof bookstore.buyOnlineAndGoToCart === 'function') {
      bookstore.buyOnlineAndGoToCart(book);
    } else if (typeof bookstore.addToCart === 'function') {
      bookstore.addToCart(book, { format: 'online', unlocksReading: true });
    }

    goToCart();
  };

  const handleBuyPhysical = () => {
    if (!book) return;

    if (typeof bookstore.addToCart === 'function') {
      bookstore.addToCart(book, { format: 'physical', unlocksReading: false });
    }

    goToCart();
  };

  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          className={`overflow-hidden rounded-3xl border shadow-sm transition-colors ${currentTheme.shell}`}
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-4 border-b px-5 py-3.5 ${currentTheme.topBar}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              {rawChapters.map((cap, idx) => {
                const isActive = idx === currentIndex;
                const lockedCap = Boolean(cap.isPremium) && !isUnlocked;
                return (
                  <button
                    key={String(cap.id ?? idx)}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#b4532a] bg-[#b4532a] text-[#fffdf9]'
                        : currentTheme.pillInactive
                    }`}
                  >
                    <span>Cap. {cap.number ?? idx + 1}</span>
                    {lockedCap && <Lock className="h-3 w-3 opacity-80" />}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd5c3] bg-[#fffdf9] px-3 py-1 text-xs font-medium text-[#5c5349]">
                <span className="font-serif italic">T</span>
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.max(15, s - 1))}
                  className="px-1 font-semibold hover:text-[#b4532a] cursor-pointer"
                  aria-label="Reducir tamaño de letra"
                >
                  A-
                </button>
                <span className="tabular-nums text-[#7c7265]">{fontSize}px</span>
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.min(24, s + 1))}
                  className="px-1 font-semibold hover:text-[#b4532a] cursor-pointer"
                  aria-label="Aumentar tamaño de letra"
                >
                  A+
                </button>
              </div>

              <div className="inline-flex items-center gap-1 rounded-full border border-[#dfd5c3] bg-[#fffdf9] p-1 text-xs">
                {(
                  [
                    { id: 'pergamino', label: 'Pergamino' },
                    { id: 'marfil', label: 'Marfil Limpio' },
                    { id: 'tarde', label: 'Luz de Tarde' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTheme(item.id)}
                    className={`rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
                      theme === item.id
                        ? currentTheme.pillActive
                        : 'text-[#5c5349] hover:text-[#1f1d1b]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <div className="relative h-80 w-full overflow-hidden rounded-3xl border border-[#e6dccb] bg-[#f3ece0] sm:h-96 lg:h-107.5">
                {!gifError ? (
                  <Image
                    src={gifSource}
                    alt={`Animación de ${book?.title ?? 'libro'}`}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    onError={() => setGifError(true)}
                    className="object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                    <BookOpen className="h-9 w-9 text-[#b4532a]" />
                    <p className="mt-2 font-heading text-sm font-semibold text-[#5c5349]">
                      Animación del capítulo
                    </p>
                  </div>
                )}

                {isUnlocked && (
                  <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#2f5e52] px-3 py-1 text-xs font-semibold text-[#fffdf9] shadow-xs">
                    <Unlock className="h-3.5 w-3.5" />
                    <span>Lectura desbloqueada</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3ece8] px-3 py-1 text-xs font-semibold text-[#2f5e52]">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>
                      Capítulo {currentChapter?.number ?? currentIndex + 1} ·{' '}
                      {isChapterLocked ? 'Vista Previa' : 'Texto Completo'}
                    </span>
                  </span>

                  <span className={`text-xs ${currentTheme.textMuted}`}>
                    {book?.title} · {book?.author}
                  </span>
                </div>

                <h1
                  className={`font-heading text-2xl font-bold sm:text-3xl ${currentTheme.textPrimary}`}
                >
                  {currentChapter?.title ?? `Capítulo ${currentIndex + 1}`}
                </h1>

                {isChapterLocked ? (
                  <div className="mt-6 space-y-5">
                    {paragraphs[0] && (
                      <p
                        style={{ fontSize: `${fontSize}px` }}
                        className={`leading-relaxed ${currentTheme.textPrimary}`}
                      >
                        {paragraphs[0]}
                      </p>
                    )}

                    <div className="rounded-2xl border border-[#e6dccb] bg-[#fffdf9] p-5 sm:p-6">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f6e8df] text-[#b4532a]">
                          <Lock className="h-4 w-4" />
                        </span>
                        <div className="flex-1">
                          <h2 className="font-heading text-base font-bold text-[#1f1d1b]">
                            Desbloquea la lectura online de este libro
                          </h2>
                          <p className="mt-1 text-sm text-[#5c5349]">
                            Elige cómo quieres comprar{' '}
                            <span className="font-semibold text-[#1f1d1b]">
                              {book?.title}
                            </span>
                            . Si lo compras{' '}
                            <span className="font-semibold text-[#9a3412]">
                              Online
                            </span>
                            , irás al carrito para pagar y al completar el
                            pago regresarás aquí con la lectura desbloqueada.
                          </p>

                          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <button
                              type="button"
                              onClick={handleBuyOnline}
                              className="flex flex-col items-start justify-between rounded-2xl border border-[#b4532a] bg-[#b4532a] p-4 text-left text-[#fffdf9] transition-colors hover:bg-[#9a3412] cursor-pointer"
                            >
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#fde5d4]">
                                <Globe className="h-3.5 w-3.5" />
                                Comprar Online · Desbloquea lectura
                              </span>
                              <span className="mt-1.5 font-heading text-base font-bold">
                                ${onlinePrice.toLocaleString('es-CO')}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={handleBuyPhysical}
                              className="flex flex-col items-start justify-between rounded-2xl border border-[#d8cbb6] bg-[#fcf9f2] p-4 text-left text-[#1f1d1b] transition-colors hover:border-[#b4532a] cursor-pointer"
                            >
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5c5349]">
                                <Package className="h-3.5 w-3.5 text-[#b4532a]" />
                                Comprar Físico
                              </span>
                              <span className="mt-1.5 font-heading text-base font-bold">
                                ${physicalPrice.toLocaleString('es-CO')}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 space-y-5">
                    {paragraphs.map((paragraph, i) => (
                      <p
                        key={i}
                        style={{ fontSize: `${fontSize}px` }}
                        className={`leading-relaxed ${currentTheme.textPrimary}`}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-10 flex items-center justify-between gap-4 border-t border-[#e8decb] pt-5">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-4 py-2 text-xs font-semibold text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#9a3412] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Capítulo anterior</span>
                </button>

                <span
                  className={`text-xs font-medium ${currentTheme.textMuted}`}
                >
                  Capítulo {currentIndex + 1} de {rawChapters.length}
                </span>

                <button
                  type="button"
                  disabled={currentIndex === rawChapters.length - 1}
                  onClick={() =>
                    setCurrentIndex((i) =>
                      Math.min(rawChapters.length - 1, i + 1)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-4 py-2 text-xs font-semibold text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#9a3412] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  <span>Siguiente capítulo</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};