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
  Unlock,
  X,
} from 'lucide-react';
import { BookstoreTemplate } from '@/components/templates/BookstoreTemplate';
import { useBookstore } from '@/context/BookstoreContext';
import {
  GutendexBookItem,
  pickPlainTextUrl,
  splitTextIntoChapters,
} from '@/lib/gutenbergReader';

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
  title?: string;
  author?: string;
  category?: string;
  synopsis?: string;
  description?: string;
  price?: number;
  digitalPrice?: number;
  gifUrl?: string;
  isUnlocked?: boolean;
  gutenbergId?: number;
  formats?: Record<string, string>;
  chapters?: ChapterShape[];
}

interface ReaderBookstoreContext {
  activeReadingBook?: ReaderBookShape;
  books?: ReaderBookShape[];
  setActiveReadingBook?: (book: ReaderBookShape) => void;
  isBookUnlocked?: (bookId?: string) => boolean;
  unlockedBookIds?: string[];
  buyOnlineAndGoToCart?: (book: ReaderBookShape) => void;
  addToCart?: (
    book: ReaderBookShape,
    options?: { format?: 'physical' | 'online'; unlocksReading?: boolean }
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

const MOOD_GIPHY_QUERIES: Record<ReaderMood, string> = {
  'lluvia-nocturna': 'rain cozy night window reading aesthetic',
  'tormenta-epica': 'dramatic storm lightning clouds epic landscape',
  'atelier-tarde': 'warm sunset studio desk lamp creative',
  'bosque-brumoso': 'misty forest trees fog atmospheric',
  'cosmos-desierto': 'desert dunes starry night cosmos sci fi',
};

function inferBookMood(book?: ReaderBookShape): ReaderMood {
  const hint = `${book?.category ?? ''} ${book?.title ?? ''}`.toLowerCase();
  if (
    hint.includes('ciencia') ||
    hint.includes('ficción') ||
    hint.includes('dune') ||
    hint.includes('mundos')
  ) {
    return 'cosmos-desierto';
  }
  if (
    hint.includes('fantas') ||
    hint.includes('bosque') ||
    hint.includes('alicia')
  ) {
    return 'bosque-brumoso';
  }
  if (
    hint.includes('diseño') ||
    hint.includes('arte') ||
    hint.includes('taller')
  ) {
    return 'atelier-tarde';
  }
  if (
    hint.includes('clásic') ||
    hint.includes('ilíada') ||
    hint.includes('guerra')
  ) {
    return 'tormenta-epica';
  }
  return 'lluvia-nocturna';
}

function resolveBackgroundGif(
  mood: ReaderMood,
  bookGifUrl: string | undefined,
  apiGifByMood: Partial<Record<ReaderMood, string>>
): string {
  return apiGifByMood[mood] || bookGifUrl || MOOD_LOCAL_FALLBACKS[mood];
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

function buildBookChapters(
  book: ReaderBookShape,
  isUnlocked: boolean,
  externalFullText?: string
): ChapterShape[] {
  const existing = Array.isArray(book.chapters) ? book.chapters : [];
  const title = book.title || 'Obra Literaria';
  const author = book.author || 'Autor Destacado';
  const mood = inferBookMood(book);

  const parsedFromApi = externalFullText
    ? splitTextIntoChapters(externalFullText, title)
    : [];

  const sourcePool =
    parsedFromApi.length >= 2
      ? parsedFromApi
      : existing.length >= 2
      ? existing
      : [];

  const summaryText = (book.synopsis ?? book.description ?? '').trim();

  if (sourcePool.length >= 2) {
    const visibleChapters = isUnlocked
      ? sourcePool
      : sourcePool.slice(0, Math.max(4, sourcePool.length));

    return visibleChapters.map((capItem, idx) => {
      const requiresPayment = !isUnlocked && idx >= 3;
      return {
        id: `cap-${idx + 1}`,
        number: idx + 1,
        title: capItem.title || `Capítulo ${idx + 1}`,
        body: typeof capItem.body === 'string' ? capItem.body : '',
        mood,
        moodLabel: MOOD_LABELS[mood],
        gifQuery: MOOD_GIPHY_QUERIES[mood],
        gifUrl: book.gifUrl || MOOD_LOCAL_FALLBACKS[mood],
        isPremium: requiresPayment,
      };
    });
  }

  // Para libros sin texto completo cargado en API pública, mostramos su ficha/sinopsis en Cap. 1
  const previewParagraphs = summaryText
    ? [summaryText]
    : [
        `"${title}" de ${author}. Esta obra no cuenta con texto íntegro abierto en la API pública de dominio público; selecciona un título con texto disponible en el catálogo para leer sus capítulos completos.`,
      ];

  const count = isUnlocked ? 4 : 4;
  return Array.from({ length: count }, (_, idx) => {
    const requiresPayment = !isUnlocked && idx >= 3;
    return {
      id: `cap-${idx + 1}`,
      number: idx + 1,
      title: idx === 0 ? `${title} · Ficha de lectura` : `Capítulo ${idx + 1}`,
      body: idx === 0 ? previewParagraphs.join('\n\n') : '',
      mood,
      moodLabel: MOOD_LABELS[mood],
      gifQuery: MOOD_GIPHY_QUERIES[mood],
      gifUrl: book.gifUrl || MOOD_LOCAL_FALLBACKS[mood],
      isPremium: requiresPayment,
    };
  });
}

export default function LecturaOnlinePage() {
  const router = useRouter();
  const bookstore = useBookstore() as unknown as ReaderBookstoreContext;
  const chaptersStripRef = useRef<HTMLDivElement | null>(null);

  const [apiBooks, setApiBooks] = useState<ReaderBookShape[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [unlockedFromStorage, setUnlockedFromStorage] = useState<string[]>([]);
  const [isMarqueePaused, setIsMarqueePaused] = useState<boolean>(false);
  const [isLoadingChapters, setIsLoadingChapters] = useState<boolean>(false);
  const [paywallChapterNumber, setPaywallChapterNumber] = useState<
    number | null
  >(null);
  const [apiGifByMood, setApiGifByMood] = useState<
    Partial<Record<ReaderMood, string>>
  >({});

  useEffect(() => {
    let active = true;
    async function fetchCatalogFromGutendex() {
      try {
        const [res1, res2] = await Promise.all([
          fetch('https://gutendex.com/books?page=1'),
          fetch('https://gutendex.com/books?page=2'),
        ]);

        const data1 = res1.ok ? await res1.json() : { results: [] };
        const data2 = res2.ok ? await res2.json() : { results: [] };

        const combinedItems: GutendexBookItem[] = [
          ...(Array.isArray(data1?.results) ? data1.results : []),
          ...(Array.isArray(data2?.results) ? data2.results : []),
        ].slice(0, 24);

        const mapped: ReaderBookShape[] = combinedItems.map((item) => {
          const category =
            item.subjects?.[0]?.split('--')?.[0]?.trim() || 'Clásicos';
          const mood = inferBookMood({ title: item.title, category });
          return {
            id: `gutendex-${item.id}`,
            title: item.title || 'Clásico Universal',
            author: item.authors?.[0]?.name || 'Autor Clásico',
            category,
            price: 45000,
            digitalPrice: 22500,
            gutenbergId: item.id,
            formats: item.formats,
            gifUrl: MOOD_LOCAL_FALLBACKS[mood],
          };
        });

        if (active && mapped.length > 0) {
          setApiBooks(mapped);
        }
      } catch {
        // Respaldo con libros locales del contexto
      }
    }

    fetchCatalogFromGutendex();
    return () => {
      active = false;
    };
  }, []);

  const allBooks = useMemo<ReaderBookShape[]>(() => {
    const localList = Array.isArray(bookstore.books) ? bookstore.books : [];
    const seen = new Set<string>();
    const combined: ReaderBookShape[] = [];

    for (const item of [...localList, ...apiBooks]) {
      const id = String(item.id ?? item.title ?? combined.length);
      if (!seen.has(id)) {
        seen.add(id);
        combined.push({ ...item, id });
      }
    }

    if (combined.length === 0) {
      combined.push({
        id: 'default-libro-1',
        title: 'El Taller del Ciprés',
        author: 'CasaLectora Ediciones',
        category: 'Fantasía',
        price: 48000,
        digitalPrice: 24000,
        gifUrl: '/gifs/categoria-fantasia.gif',
      });
    }

    return combined;
  }, [bookstore.books, apiBooks]);

  useEffect(() => {
    const activeId =
      bookstore.activeReadingBook?.id !== undefined
        ? String(bookstore.activeReadingBook.id)
        : '';
    if (activeId && allBooks.some((b) => String(b.id) === activeId)) {
      setSelectedBookId(activeId);
      setCurrentIndex(0);
      return;
    }
    if (!selectedBookId && allBooks.length > 0) {
      setSelectedBookId(String(allBooks[0].id));
    }
  }, [bookstore.activeReadingBook?.id, allBooks, selectedBookId]);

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

  useEffect(() => {
    if (!book?.gutenbergId) return;
    if (Array.isArray(book.chapters) && book.chapters.length >= 2) return;

    let active = true;
    async function loadFullBookChapters() {
      setIsLoadingChapters(true);
      try {
        const sourceUrl = pickPlainTextUrl({
          id: book!.id ?? book!.gutenbergId!,
          gutenbergId: book!.gutenbergId,
          formats: book!.formats,
        });

        const res = await fetch(
          `/api/gutendex-text?url=${encodeURIComponent(sourceUrl)}`
        );
        if (!res.ok) return;
        const fullText = await res.text();
        if (active && fullText && fullText.length > 600) {
          const parsedChapters = buildBookChapters(
            book!,
            isUnlocked,
            fullText
          );
          setApiBooks((prev) =>
            prev.map((item) =>
              String(item.id) === String(book!.id)
                ? { ...item, chapters: parsedChapters }
                : item
            )
          );
        }
      } catch {
        // Mantener capítulos disponibles
      } finally {
        if (active) setIsLoadingChapters(false);
      }
    }

    loadFullBookChapters();
    return () => {
      active = false;
    };
  }, [book, isUnlocked]);

  const chapters = useMemo(
    () => (book ? buildBookChapters(book, isUnlocked) : []),
    [book, isUnlocked]
  );

  const currentChapter = chapters[currentIndex] ?? chapters[0];
  const paragraphs = extractParagraphs(currentChapter);
  const isChapterLocked = !isUnlocked && currentIndex >= 3;

  const activeMood = useMemo(() => inferBookMood(book), [book]);

  useEffect(() => {
    const query = MOOD_GIPHY_QUERIES[activeMood];
    const apiKey = process.env.NEXT_PUBLIC_GIPHY_API_KEY;
    if (!query || !apiKey || apiGifByMood[activeMood]) return;

    let active = true;
    async function fetchMoodGif() {
      try {
        const res = await fetch(
          `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(
            apiKey!
          )}&q=${encodeURIComponent(query)}&limit=1&rating=g`
        );
        if (!res.ok) return;
        const json = await res.json();
        const gifUrl =
          json?.data?.[0]?.images?.original?.url ||
          json?.data?.[0]?.images?.downsized?.url;
        if (active && gifUrl) {
          setApiGifByMood((prev) => ({ ...prev, [activeMood]: gifUrl }));
        }
      } catch {
        // Respaldo automático al GIF local
      }
    }
    fetchMoodGif();
    return () => {
      active = false;
    };
  }, [activeMood, apiGifByMood]);

  const backgroundGifUrl = resolveBackgroundGif(
    activeMood,
    book?.gifUrl,
    apiGifByMood
  );

  const physicalPrice = book?.price ?? 48000;
  const onlinePrice = book?.digitalPrice ?? Math.round(physicalPrice * 0.5);

  const leftBoxParagraphs = paragraphs.slice(
    0,
    Math.ceil(paragraphs.length / 2)
  );
  const rightBoxParagraphs = paragraphs.slice(
    Math.ceil(paragraphs.length / 2)
  );

  const goToCart = () => {
    if (typeof bookstore.setIsCartOpen === 'function') {
      bookstore.setIsCartOpen(true);
    } else {
      router.push('/carrito');
    }
  };

  const handleConfirmBuyOnline = () => {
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

    setPaywallChapterNumber(null);
    goToCart();
  };

  const handleBuyPhysical = () => {
    if (!book) return;

    if (typeof bookstore.addToCart === 'function') {
      bookstore.addToCart(book, { format: 'physical', unlocksReading: false });
    }

    setPaywallChapterNumber(null);
    goToCart();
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
            aria-label={`GIF animado de ambiente: ${MOOD_LABELS[activeMood]}`}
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
                  Elige un libro para leer ({allBooks.length} disponibles)
                </h2>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6dccb] bg-[#fcf9f2] px-3 py-1 text-xs font-medium text-[#5c5349]">
                <Sparkles className="h-3.5 w-3.5 text-[#b4532a]" />
                <span>
                  {isLoadingChapters
                    ? 'Cargando capítulos...'
                    : `Ambiente: ${MOOD_LABELS[activeMood]}`}
                </span>
              </span>
            </div>

            <div
              onMouseEnter={() => setIsMarqueePaused(true)}
              onMouseLeave={() => setIsMarqueePaused(false)}
              className="relative overflow-hidden py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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

          <div className="mb-8 flex flex-col items-center gap-2">
            <div className="flex w-full max-w-2xl items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => scrollChaptersStrip('left')}
                aria-label="Desplazar capítulos a la izquierda"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#fffdf9]/50 bg-[#181512]/70 text-[#fffdf9] transition-colors hover:border-[#b4532a] hover:bg-[#b4532a] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div
                ref={chaptersStripRef}
                className={`flex items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                  isUnlocked ? 'max-w-md justify-start' : 'justify-center'
                }`}
              >
                {chapters.map((cap, idx) => {
                  const isActive = idx === currentIndex;
                  const isLockedChapter = !isUnlocked && idx >= 3;
                  return (
                    <button
                      key={String(cap.id ?? idx)}
                      type="button"
                      onClick={() => handleChapterTabClick(idx, isLockedChapter)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#b4532a] bg-[#b4532a] text-[#fffdf9]'
                          : isLockedChapter
                          ? 'border-[#fde5d4]/60 bg-[#181512]/65 text-[#fde5d4] hover:border-[#b4532a]'
                          : 'border-[#fffdf9]/45 bg-[#181512]/65 text-[#fffdf9] hover:border-[#b4532a]'
                      }`}
                    >
                      <span>Cap. {cap.number ?? idx + 1}</span>
                      {idx < 3 || isUnlocked ? (
                        <Unlock className="h-3 w-3 opacity-85" />
                      ) : (
                        <Lock className="h-3 w-3" />
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => scrollChaptersStrip('right')}
                aria-label="Desplazar capítulos a la derecha"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#fffdf9]/50 bg-[#181512]/70 text-[#fffdf9] transition-colors hover:border-[#b4532a] hover:bg-[#b4532a] cursor-pointer"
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

          {isChapterLocked ? (
            <div className="space-y-5">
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
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
              <div className="space-y-4">
                {leftBoxParagraphs.map((paragraph, i) => (
                  <p
                    key={`box-left-${i}`}
                    className="text-[17px] leading-relaxed font-medium text-[#fffdf9] [text-shadow:0_2px_12px_rgba(12,10,8,0.95)]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="space-y-4">
                {rightBoxParagraphs.map((paragraph, i) => (
                  <p
                    key={`box-right-${i}`}
                    className="text-[17px] leading-relaxed font-medium text-[#fffdf9] [text-shadow:0_2px_12px_rgba(12,10,8,0.95)]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10 flex items-center justify-between gap-4 pt-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#fffdf9]/50 bg-[#181512]/70 px-4 py-2 text-xs font-semibold text-[#fffdf9] transition-colors hover:border-[#b4532a] hover:bg-[#b4532a] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Capítulo anterior</span>
            </button>

            <span className="text-xs font-semibold text-[#fffdf9] [text-shadow:0_2px_10px_rgba(12,10,8,0.95)]">
              Capítulo {currentIndex + 1} de {chapters.length}
            </span>

            <button
              type="button"
              disabled={currentIndex === chapters.length - 1}
              onClick={() => {
                const nextIdx = Math.min(chapters.length - 1, currentIndex + 1);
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
        </div>

        {paywallChapterNumber !== null && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="paywall-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#12100e]/75 p-4 backdrop-blur-xs"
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