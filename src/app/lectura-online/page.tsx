// src/app/lectura-online/page.tsx
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Globe,
  Lock,
  Package,
  Sparkles,
  X,
} from 'lucide-react';
import { BookstoreTemplate } from '@/components/templates/BookstoreTemplate';
import { useBookstore } from '@/context/BookstoreContext';

type ReaderMood =
  | 'lluvia-nocturna'
  | 'tormenta-epica'
  | 'atelier-tarde'
  | 'bosque-brumoso'
  | 'cosmos-desierto';

interface ChapterShape {
  id?: string | number;
  number?: number;
  title?: string;
  body?: string;
  content?: string[] | string;
  gifUrl?: string;
  isPremium?: boolean;
  mood?: ReaderMood;
  moodLabel?: string;
  gifQuery?: string;
}

interface ReaderBookShape {
  id?: string;
  slug?: string;
  title?: string;
  author?: string;
  category?: string;
  price?: number;
  digitalPrice?: number;
  gifUrl?: string;
  isUnlocked?: boolean;
  chapters?: ChapterShape[];
}

interface ReaderBookstoreContext {
  activeReadingBook?: ReaderBookShape;
  setActiveReadingBook?: (book: ReaderBookShape) => void;
  isBookUnlocked?: (bookId?: string) => boolean;
  unlockedBookIds?: string[];
  buyOnlineAndGoToCart?: (book: ReaderBookShape) => void;
  addToCart?: (
    book: ReaderBookShape,
    options?: {
      format?: 'physical' | 'online';
      unlocksReading?: boolean;
      openDrawer?: boolean;
    }
  ) => void;
  updateQuantity?: (
    bookId: string,
    quantity: number,
    format?: 'physical' | 'online'
  ) => void;
  setIsCartOpen?: (open: boolean) => void;
}

const MOOD_LOCAL_FALLBACKS: Record<ReaderMood, string> = {
  'lluvia-nocturna': '/gifs/espacio-lectura.gif',
  'tormenta-epica': '/gifs/categoria-clasicos.gif',
  'atelier-tarde': '/gifs/espacio-redaccion.gif',
  'bosque-brumoso': '/gifs/categoria-fantasia.gif',
  'cosmos-desierto': '/gifs/categoria-ciencia-ficcion.gif',
};

const MOOD_LABELS: Record<ReaderMood, string> = {
  'lluvia-nocturna': 'Lluvia Nocturna y Calma',
  'tormenta-epica': 'Tormenta y Batalla Épica',
  'atelier-tarde': 'Taller y Luz de Tarde',
  'bosque-brumoso': 'Bosque Brumoso y Misterio',
  'cosmos-desierto': 'Horizonte Cósmico y Desierto',
};

// GIF propio por libro (ajusta el nombre del archivo en /gifs/ según tu carpeta public/gifs)
const BOOK_GIF_MAP: Record<string, string> = {
  'alicia en el pais de las maravillas': '/gifs/categoria-fantasia.gif',
  alicia: '/gifs/categoria-fantasia.gif',
  'cuento de navidad': '/gifs/cuento-de-navidad.gif',
  'cumbres borrascosas': '/gifs/cumbres-borrascosas.gif',
  cumbres: '/gifs/cumbres-borrascosas.gif',
  'la guerra de los mundos': '/gifs/categoria-ciencia-ficcion.gif',
  'guerra de los mundos': '/gifs/categoria-ciencia-ficcion.gif',
  dune: '/gifs/dune.gif',
  'la historia interminable': '/gifs/la-historia-interminable.gif',
  'historia interminable': '/gifs/la-historia-interminable.gif',
  'el hobbit': '/gifs/el-hobbit.gif',
  hobbit: '/gifs/el-hobbit.gif',
  'la iliada': '/gifs/la-iliada.gif',
  iliada: '/gifs/la-iliada.gif',
  hamlet: '/gifs/hamlet.gif',
  'el retrato de dorian gray': '/gifs/el-retrato-de-dorian-gray.gif',
  'dorian gray': '/gifs/el-retrato-de-dorian-gray.gif',
  'las aventuras de huckleberry finn':
    '/gifs/las-aventuras-de-huckleberry-finn.gif',
  'huckleberry finn': '/gifs/las-aventuras-de-huckleberry-finn.gif',
};

function normalizeText(value?: string): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferBookMood(book?: ReaderBookShape): ReaderMood {
  const hint = normalizeText(
    `${book?.category ?? ''} ${book?.title ?? ''} ${book?.slug ?? ''}`
  );
  if (
    hint.includes('ciencia') ||
    hint.includes('ficcion') ||
    hint.includes('guerra') ||
    hint.includes('mundos') ||
    hint.includes('dune')
  ) {
    return 'cosmos-desierto';
  }
  if (
    hint.includes('fantas') ||
    hint.includes('bosque') ||
    hint.includes('alicia') ||
    hint.includes('cumbres') ||
    hint.includes('interminable') ||
    hint.includes('hobbit')
  ) {
    return 'bosque-brumoso';
  }
  if (
    hint.includes('diseno') ||
    hint.includes('arte') ||
    hint.includes('ilustracion') ||
    hint.includes('taller')
  ) {
    return 'atelier-tarde';
  }
  if (
    hint.includes('clasic') ||
    hint.includes('iliada') ||
    hint.includes('hamlet') ||
    hint.includes('dorian') ||
    hint.includes('huckleberry') ||
    hint.includes('finn')
  ) {
    return 'tormenta-epica';
  }
  return 'lluvia-nocturna';
}

function resolveBookGif(book?: ReaderBookShape): string {
  if (book?.gifUrl) return book.gifUrl;

  const haystacks = [
    normalizeText(book?.title),
    normalizeText(book?.slug),
    normalizeText(book?.id),
  ].filter(Boolean);

  for (const [key, gifPath] of Object.entries(BOOK_GIF_MAP)) {
    const cleanKey = normalizeText(key);
    if (haystacks.some((text) => text.includes(cleanKey))) {
      return gifPath;
    }
  }

  return MOOD_LOCAL_FALLBACKS[inferBookMood(book)];
}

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

function buildLocalChapters(
  book: ReaderBookShape,
  isUnlocked: boolean
): ChapterShape[] {
  const existing = Array.isArray(book.chapters) ? book.chapters : [];
  const title = book.title || 'Obra Literaria';
  const mood = inferBookMood(book);
  const bookGif = resolveBookGif(book);

  return existing.map((capItem, idx) => {
    const requiresPayment = !isUnlocked && idx >= 3;
    const chapterBody =
      typeof capItem.body === 'string' && capItem.body.trim().length > 0
        ? capItem.body.trim()
        : Array.isArray(capItem.content)
        ? capItem.content.join('\n\n').trim()
        : typeof capItem.content === 'string'
        ? capItem.content.trim()
        : '';

    return {
      id: capItem.id ?? `cap-${idx + 1}`,
      number: capItem.number ?? idx + 1,
      title: capItem.title || `${title} · Capítulo ${idx + 1}`,
      body: chapterBody,
      mood,
      moodLabel: MOOD_LABELS[mood],
      gifUrl: bookGif,
      isPremium: requiresPayment,
    };
  });
}

export default function LecturaOnlinePage() {
  const router = useRouter();
  const bookstore = useBookstore() as unknown as ReaderBookstoreContext;
  const chaptersStripRef = useRef<HTMLDivElement | null>(null);
  const purchaseLockRef = useRef<boolean>(false);

  const [apiBooks, setApiBooks] = useState<ReaderBookShape[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [unlockedFromStorage, setUnlockedFromStorage] = useState<string[]>([]);
  const [isMarqueePaused, setIsMarqueePaused] = useState<boolean>(false);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(true);
  const [paywallChapterNumber, setPaywallChapterNumber] = useState<
    number | null
  >(null);

  useEffect(() => {
    let active = true;
    async function fetchLocalTxtBooks() {
      setIsLoadingCatalog(true);
      try {
        const res = await fetch('/api/reader-books', { cache: 'no-store' });
        const data = res.ok ? await res.json() : { books: [] };
        const items: ReaderBookShape[] = Array.isArray(data?.books)
          ? data.books
          : [];

        if (active) {
          setApiBooks(items);
        }
      } catch {
        if (active) {
          setApiBooks([]);
        }
      } finally {
        if (active) {
          setIsLoadingCatalog(false);
        }
      }
    }

    fetchLocalTxtBooks();
    return () => {
      active = false;
    };
  }, []);

  const allBooks = useMemo<ReaderBookShape[]>(() => apiBooks, [apiBooks]);

  useEffect(() => {
    if (allBooks.length === 0) {
      setSelectedBookId('');
      return;
    }
    const exists = allBooks.some((b) => String(b.id) === selectedBookId);
    if (!selectedBookId || !exists) {
      setSelectedBookId(String(allBooks[0].id));
      setCurrentIndex(0);
    }
  }, [allBooks, selectedBookId]);

  const book = useMemo(
    () =>
      allBooks.find((b) => String(b.id) === selectedBookId) ?? allBooks[0],
    [allBooks, selectedBookId]
  );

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

  const chapters = useMemo(
    () => (book ? buildLocalChapters(book, isUnlocked) : []),
    [book, isUnlocked]
  );

  const safeChapterIndex =
    chapters.length > 0 ? Math.min(currentIndex, chapters.length - 1) : 0;
  const currentChapter = chapters[safeChapterIndex] ?? chapters[0];
  const paragraphs = extractParagraphs(currentChapter);
  const isChapterLocked = !isUnlocked && safeChapterIndex >= 3;

  const backgroundGifUrl = resolveBookGif(book);

  const physicalPrice = book?.price ?? 48000;
  const onlinePrice = book?.digitalPrice ?? Math.round(physicalPrice * 0.5);

  const splitPoint = Math.ceil(paragraphs.length / 2);
  const leftBoxParagraphs = paragraphs.slice(0, splitPoint);
  const rightBoxParagraphs = paragraphs.slice(splitPoint);

  const goToCart = () => {
    if (typeof bookstore.setIsCartOpen === 'function') {
      bookstore.setIsCartOpen(true);
    } else {
      router.push('/carrito');
    }
  };

  const ensureSingleQuantityInStorage = (
    targetBook: ReaderBookShape,
    format: 'physical' | 'online',
    unlocksReading: boolean
  ) => {
    const targetId = String(targetBook.id ?? targetBook.title ?? '');
    if (!targetId) return;

    if (
      typeof bookstore.buyOnlineAndGoToCart === 'function' &&
      format === 'online'
    ) {
      bookstore.buyOnlineAndGoToCart(targetBook);
    } else if (typeof bookstore.addToCart === 'function') {
      bookstore.addToCart(targetBook, {
        format,
        unlocksReading,
        openDrawer: true,
      });
    }

    try {
      const raw = window.localStorage.getItem('casalectora_cart_items');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const normalized = parsed.map(
            (item: {
              book?: { id?: string };
              format?: string;
              quantity?: number;
            }) => {
              if (
                String(item?.book?.id ?? '') === targetId &&
                (item?.format ?? 'physical') === format
              ) {
                return { ...item, quantity: 1 };
              }
              return item;
            }
          );
          window.localStorage.setItem(
            'casalectora_cart_items',
            JSON.stringify(normalized)
          );
          if (typeof bookstore.updateQuantity === 'function') {
            bookstore.updateQuantity(targetId, 1, format);
          }
        }
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
  };

  const handleConfirmBuyOnline = () => {
    if (!book || purchaseLockRef.current) return;
    purchaseLockRef.current = true;

    try {
      if (bookIdStr) {
        window.localStorage.setItem('casalectora_pending_unlock', bookIdStr);
      }
    } catch {
      // Sin acceso a localStorage
    }

    ensureSingleQuantityInStorage(book, 'online', true);
    setPaywallChapterNumber(null);
    goToCart();

    window.setTimeout(() => {
      purchaseLockRef.current = false;
    }, 500);
  };

  const handleBuyPhysical = () => {
    if (!book || purchaseLockRef.current) return;
    purchaseLockRef.current = true;

    ensureSingleQuantityInStorage(book, 'physical', false);
    setPaywallChapterNumber(null);
    goToCart();

    window.setTimeout(() => {
      purchaseLockRef.current = false;
    }, 500);
  };

  const handleSelectBook = (item: ReaderBookShape) => {
    setSelectedBookId(String(item.id));
    setCurrentIndex(0);
    setPaywallChapterNumber(null);
    if (typeof bookstore.setActiveReadingBook === 'function') {
      bookstore.setActiveReadingBook(item);
    }
  };

  const handleChapterTabClick = (idx: number, hasPadlock: boolean) => {
    if (hasPadlock) {
      setPaywallChapterNumber(chapters[idx]?.number ?? idx + 1);
      return;
    }
    setCurrentIndex(idx);
  };

  const scrollChaptersStrip = (direction: 'left' | 'right') => {
    const el = chaptersStripRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === 'left' ? -220 : 220,
      behavior: 'smooth',
    });
  };

  return (
    <BookstoreTemplate>
      <section className="relative min-h-screen w-full overflow-hidden py-10 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#141210]"
        >
          <div
            key={backgroundGifUrl}
            style={{ backgroundImage: `url("${backgroundGifUrl}")` }}
            role="img"
            aria-label={`GIF animado de fondo: ${book?.title ?? 'Lectura'}`}
            className="h-full w-full bg-cover bg-center opacity-70 transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-[#12100e]/60" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 rounded-3xl border border-[#e6dccb]/90 bg-[#fffdf9]/95 p-5 shadow-md backdrop-blur-xs">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#b4532a]" />
                <h2 className="font-heading text-sm font-bold text-[#1f1d1b] sm:text-base">
                  Catálogo de lectura ({allBooks.length} disponibles)
                </h2>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6dccb] bg-[#fcf9f2] px-3 py-1 text-xs font-medium text-[#5c5349]">
                <Sparkles className="h-3.5 w-3.5 text-[#b4532a]" />
                <span>
                  {isLoadingCatalog
                    ? 'Cargando catálogo...'
                    : `Libro: ${book?.title || 'Obra'}`}
                </span>
              </span>
            </div>

            {allBooks.length > 0 ? (
              <div
                onMouseEnter={() => setIsMarqueePaused(true)}
                onMouseLeave={() => setIsMarqueePaused(false)}
                className="relative overflow-hidden py-1 scrollbar-none"
              >
                <div
                  style={{
                    animation: 'casalectoraBookMarquee 65s linear infinite',
                    animationPlayState: isMarqueePaused ? 'paused' : 'running',
                  }}
                  className="flex w-max items-stretch gap-2.5 will-change-transform"
                >
                  {[...allBooks, ...allBooks].map((item, loopIdx) => {
                    const isSelected = String(item.id) === String(book?.id);
                    return (
                      <button
                        key={`${String(item.id)}-${loopIdx}`}
                        type="button"
                        onClick={() => handleSelectBook(item)}
                        className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#b4532a] bg-[#b4532a] text-[#fffdf9] shadow-xs'
                            : 'border-[#e6dccb] bg-[#fcf9f2] text-[#1f1d1b] hover:border-[#b4532a]/60'
                        }`}
                      >
                        <p className="max-w-52 truncate text-xs font-bold sm:text-sm">
                          {item.title}
                        </p>
                        <p
                          className={`max-w-52 truncate text-[11px] ${
                            isSelected ? 'text-[#fde5d4]' : 'text-[#6e6457]'
                          }`}
                        >
                          {item.author}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="py-2 text-xs text-[#6e6457]">
                {isLoadingCatalog
                  ? 'Cargando libros disponibles...'
                  : 'No hay archivos .txt en public/books-txt/ todavía.'}
              </p>
            )}

            <style jsx>{`
              @keyframes casalectoraBookMarquee {
                0% {
                  transform: translate3d(0, 0, 0);
                }
                100% {
                  transform: translate3d(-50%, 0, 0);
                }
              }
            `}</style>
          </div>

          {chapters.length > 0 && (
            <div className="relative z-20 mb-8 flex flex-col items-center gap-2">
              <div className="flex w-full max-w-2xl items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollChaptersStrip('left')}
                  aria-label="Desplazar capítulos a la izquierda"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#fffdf9]/50 bg-[#181512]/80 text-[#fffdf9] transition-colors hover:border-[#b4532a] hover:bg-[#b4532a] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div
                  ref={chaptersStripRef}
                  className="flex max-w-md items-center justify-start gap-2 overflow-x-auto px-1 py-1 scrollbar-none"
                >
                  {chapters.map((cap, idx) => {
                    const isActive = idx === safeChapterIndex;
                    const isLockedChapter = !isUnlocked && idx >= 3;
                    return (
                      <button
                        key={String(cap.id ?? idx)}
                        type="button"
                        onClick={() =>
                          handleChapterTabClick(idx, isLockedChapter)
                        }
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'border-[#b4532a] bg-[#b4532a] text-[#fffdf9]'
                            : isLockedChapter
                            ? 'border-[#fde5d4]/60 bg-[#181512]/75 text-[#fde5d4] hover:border-[#b4532a]'
                            : 'border-[#fffdf9]/45 bg-[#181512]/75 text-[#fffdf9] hover:border-[#b4532a]'
                        }`}
                      >
                        <span>Cap. {cap.number ?? idx + 1}</span>
                        {isLockedChapter && <Lock className="h-3 w-3" />}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => scrollChaptersStrip('right')}
                  aria-label="Desplazar capítulos a la derecha"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#fffdf9]/50 bg-[#181512]/80 text-[#fffdf9] transition-colors hover:border-[#b4532a] hover:bg-[#b4532a] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {isUnlocked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#2f5e52] px-3 py-1 text-xs font-semibold text-[#fffdf9]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Todos desbloqueados</span>
                </span>
              )}
            </div>
          )}

          {isChapterLocked ? (
            <div className="space-y-5 rounded-3xl border border-[#fffdf9]/15 bg-[#181512]/60 p-6 sm:p-8 backdrop-blur-xs">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#b4532a] text-[#fffdf9]">
                  <Lock className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#fffdf9] [text-shadow:0_2px_12px_rgba(12,10,8,0.95)]">
                    {currentChapter?.title ?? 'Capítulo 4'} · Requiere compra
                  </h3>
                  <p className="mt-1 text-sm text-[#fffdf9]/95 [text-shadow:0_2px_10px_rgba(12,10,8,0.95)]">
                    Los capítulos 1, 2 y 3 están disponibles. Haz clic en{' '}
                    <span className="font-semibold text-[#fde5d4] underline">
                      Comprar
                    </span>{' '}
                    para abrir el aviso e ir a la bolsa.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    setPaywallChapterNumber(currentChapter?.number ?? 4)
                  }
                  className="flex flex-col items-start justify-between rounded-2xl border border-[#b4532a] bg-[#b4532a] p-4 text-left text-[#fffdf9] transition-colors hover:bg-[#9a3412] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#fde5d4]">
                    <Globe className="h-3.5 w-3.5" />
                    Comprar Online · Desbloquear todo
                  </span>
                  <span className="mt-1.5 font-heading text-base font-bold">
                    ${onlinePrice.toLocaleString('es-CO')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyPhysical}
                  className="flex flex-col items-start justify-between rounded-2xl border border-[#fffdf9]/55 bg-[#181512]/70 p-4 text-left text-[#fffdf9] transition-colors hover:border-[#b4532a] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#fde5d4]">
                    <Package className="h-3.5 w-3.5" />
                    Comprar Físico
                  </span>
                  <span className="mt-1.5 font-heading text-base font-bold">
                    ${physicalPrice.toLocaleString('es-CO')}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#fffdf9]/15 bg-[#181512]/60 p-6 sm:p-8 backdrop-blur-xs">
              {currentChapter?.title && (
                <div className="mb-5 border-b border-[#fffdf9]/15 pb-3 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#fde5d4]/85">
                    {book?.title}
                  </p>
                  <h3 className="mt-1 font-heading text-base font-bold text-[#fffdf9] sm:text-lg [text-shadow:0_2px_10px_rgba(12,10,8,0.95)]">
                    {currentChapter.title}
                  </h3>
                </div>
              )}

              <div
                key={`${bookIdStr}-cap-${safeChapterIndex}`}
                className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12"
              >
                <div className="reader-scroll max-h-[65vh] space-y-4 overflow-y-auto pr-3">
                  {leftBoxParagraphs.map((paragraph, i) => (
                    <p
                      key={`box-left-${safeChapterIndex}-${i}`}
                      className="reader-prose font-medium text-[#fffdf9] [text-shadow:0_2px_12px_rgba(12,10,8,0.95)]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="reader-scroll max-h-[65vh] space-y-4 overflow-y-auto pr-3">
                  {rightBoxParagraphs.map((paragraph, i) => (
                    <p
                      key={`box-right-${safeChapterIndex}-${i}`}
                      className="reader-prose font-medium text-[#fffdf9] [text-shadow:0_2px_12px_rgba(12,10,8,0.95)]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {chapters.length > 0 && (
            <div className="mt-10 flex items-center justify-between gap-4 pt-2">
              <button
                type="button"
                disabled={safeChapterIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#fffdf9]/50 bg-[#181512]/70 px-4 py-2 text-xs font-semibold text-[#fffdf9] transition-colors hover:border-[#b4532a] hover:bg-[#b4532a] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Capítulo anterior</span>
              </button>

              <span className="text-xs font-semibold text-[#fffdf9] [text-shadow:0_2px_10px_rgba(12,10,8,0.95)]">
                Capítulo {safeChapterIndex + 1} de {chapters.length}
              </span>

              <button
                type="button"
                disabled={safeChapterIndex === chapters.length - 1}
                onClick={() => {
                  const nextIdx = Math.min(
                    chapters.length - 1,
                    safeChapterIndex + 1
                  );
                  if (!isUnlocked && nextIdx >= 3) {
                    setPaywallChapterNumber(chapters[nextIdx]?.number ?? 4);
                    return;
                  }
                  setCurrentIndex(nextIdx);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#fffdf9]/50 bg-[#181512]/70 px-4 py-2 text-xs font-semibold text-[#fffdf9] transition-colors hover:border-[#b4532a] hover:bg-[#b4532a] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <span>Capítulo siguiente</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {paywallChapterNumber !== null && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="paywall-modal-title"
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#12100e]/75 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-6 text-[#1f1d1b] shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f6e8df] text-[#b4532a]">
                    <Lock className="h-5 w-5" />
                  </span>
                  <h3
                    id="paywall-modal-title"
                    className="font-heading text-lg font-bold text-[#1f1d1b]"
                  >
                    Debes comprar para leer el Capítulo {paywallChapterNumber}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setPaywallChapterNumber(null)}
                  aria-label="Cerrar ventana"
                  className="rounded-full p-1.5 text-[#6e6457] transition-colors hover:bg-[#f5efe2] hover:text-[#1f1d1b] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#5c5349]">
                Los primeros 3 capítulos están disponibles sin costo. Para
                continuar desde el{' '}
                <span className="font-semibold text-[#1f1d1b]">
                  Capítulo {paywallChapterNumber}
                </span>{' '}
                y desbloquear todos los capítulos de{' '}
                <span className="font-semibold text-[#1f1d1b]">
                  {book?.title}
                </span>
                , debes realizar la compra.
              </p>

              <div className="mt-4 rounded-2xl border border-[#e6dccb] bg-[#fcf9f2] px-4 py-3 text-xs text-[#5c5349]">
                Edición Online:{' '}
                <span className="font-bold text-[#1f1d1b]">
                  ${onlinePrice.toLocaleString('es-CO')}
                </span>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaywallChapterNumber(null)}
                  className="rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-4 py-2 text-xs font-semibold text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#1f1d1b] cursor-pointer"
                >
                  Seguir leyendo
                </button>

                <button
                  type="button"
                  onClick={handleConfirmBuyOnline}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#b4532a] px-5 py-2 text-xs font-bold text-[#fffdf9] transition-colors hover:bg-[#9a3412] cursor-pointer"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Comprar</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </BookstoreTemplate>
  );
}