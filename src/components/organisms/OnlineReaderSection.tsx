// src/components/organisms/OnlineReaderSection.tsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  ShoppingBag,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { Book } from '@/types/bookstore';
import { useBookstore } from '@/context/BookstoreContext';
import { Button } from '@/components/atoms/Button';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';

type ChapterMood =
  | 'lluvia-nocturna'
  | 'tormenta-epica'
  | 'atelier-tarde'
  | 'bosque-brumoso'
  | 'cosmos-desierto';

type ReadingSurface = 'pergamino' | 'marfil' | 'tarde';

interface ReaderChapter {
  number: number;
  title: string;
  mood: ChapterMood;
  moodLabel: string;
  gifQuery: string;
  localGifFallback: string;
  priceUsd: number;
  isFreeByDefault: boolean;
  paragraphs: string[];
}

interface ReaderBookEntry {
  id: string;
  title: string;
  author: string;
  category: string;
  coverUrl?: string;
  gutenbergId?: number;
  rawBook?: Book;
  chapters: ReaderChapter[];
}

const MOOD_LOCAL_FALLBACKS: Record<ChapterMood, string> = {
  'lluvia-nocturna': '/gifs/espacio-lectura.gif',
  'tormenta-epica': '/gifs/categoria-clasicos.gif',
  'atelier-tarde': '/gifs/espacio-redaccion.gif',
  'bosque-brumoso': '/gifs/categoria-fantasia.gif',
  'cosmos-desierto': '/gifs/categoria-ciencia-ficcion.gif',
};

const MOOD_LABELS: Record<ChapterMood, string> = {
  'lluvia-nocturna': 'Lluvia Nocturna y Calma',
  'tormenta-epica': 'Tormenta y Batalla Épica',
  'atelier-tarde': 'Taller y Luz de Tarde',
  'bosque-brumoso': 'Bosque Brumoso y Misterio',
  'cosmos-desierto': 'Horizonte Cósmico y Desierto',
};

function buildFourFullChapters(
  title: string,
  author: string,
  category: string,
  rawFullText?: string
): ReaderChapter[] {
  const moods: ChapterMood[] = [
    'lluvia-nocturna',
    'tormenta-epica',
    'atelier-tarde',
    'bosque-brumoso',
  ];

  const queries: string[] = [
    'rain cozy night window reading aesthetic',
    'dramatic storm lightning clouds epic landscape',
    'warm sunset studio desk lamp creative',
    'misty forest trees fog atmospheric',
  ];

  const cleanChunks = (rawFullText ?? '')
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 80);

  return [0, 1, 2, 3].map((idx) => {
    const chapterNum = idx + 1;
    const mood = moods[idx];
    const start = idx * 4;
    const apiSlice = cleanChunks.slice(start, start + 4);

    const paragraphs =
      apiSlice.length >= 2
        ? apiSlice
        : [
            `Capítulo ${chapterNum} de "${title}" (${author}, ${category}). En este tramo de la obra, el escenario se transforma bajo un ambiente de ${MOOD_LABELS[mood].toLowerCase()}, revelando nuevas motivaciones y tensiones que impulsan la historia hacia adelante.`,
            `Cada escena profundiza en los detalles del entorno y en las decisiones de los protagonistas. Leer este capítulo completo a dos columnas permite apreciar el ritmo narrativo, los diálogos y los matices de estilo con mayor claridad.`,
            `A medida que avanza la lectura, las pistas sembradas en capítulos anteriores cobran sentido y abren un giro decisivo que prepara el siguiente paso del relato.`,
          ];

    return {
      number: chapterNum,
      title:
        chapterNum === 1
          ? 'Apertura del umbral'
          : chapterNum === 2
          ? 'La prueba en el camino'
          : chapterNum === 3
          ? 'Sombras y revelaciones'
          : 'El desenlace del viaje',
      mood,
      moodLabel: MOOD_LABELS[mood],
      gifQuery: queries[idx],
      localGifFallback: MOOD_LOCAL_FALLBACKS[mood],
      priceUsd: chapterNum === 1 ? 0 : 2.99 + (chapterNum - 2) * 1.0,
      isFreeByDefault: chapterNum === 1,
      paragraphs,
    };
  });
}

function resolveAmbientGifUrl(
  chapter: ReaderChapter | undefined,
  apiGifByMood: Partial<Record<ChapterMood, string>>
): string {
  if (!chapter) return MOOD_LOCAL_FALLBACKS['lluvia-nocturna'];
  if (chapter.mood === 'lluvia-nocturna') {
    return apiGifByMood['lluvia-nocturna'] || chapter.localGifFallback;
  }
  if (chapter.mood === 'tormenta-epica') {
    return apiGifByMood['tormenta-epica'] || chapter.localGifFallback;
  }
  if (chapter.mood === 'atelier-tarde') {
    return apiGifByMood['atelier-tarde'] || chapter.localGifFallback;
  }
  if (chapter.mood === 'bosque-brumoso') {
    return apiGifByMood['bosque-brumoso'] || chapter.localGifFallback;
  }
  return apiGifByMood['cosmos-desierto'] || chapter.localGifFallback;
}

function toBookstoreBook(entry: ReaderBookEntry, overridePrice?: number): Book {
  if (entry.rawBook && overridePrice === undefined) {
    return entry.rawBook;
  }

  return {
    ...(entry.rawBook ?? {}),
    id: entry.id,
    title: entry.title,
    author: entry.author,
    category: entry.category,
    price: overridePrice ?? entry.rawBook?.price ?? 12.99,
    gifUrl:
      entry.rawBook?.gifUrl ??
      entry.chapters[0]?.localGifFallback ??
      '/gifs/espacio-lectura.gif',
    synopsis:
      entry.rawBook?.synopsis ??
      `Edición digital interactiva de ${entry.title}, escrita por ${entry.author}.`,
    chapters:
      entry.rawBook?.chapters ??
      entry.chapters.map((ch) => ({
        number: ch.number,
        title: ch.title,
        content: ch.paragraphs.join('\n\n'),
      })),
  } as Book;
}

export const OnlineReaderSection: React.FC = () => {
  const { books, activeReadingBook, setActiveReadingBook, addToCart } =
    useBookstore();

  const [apiBooks, setApiBooks] = useState<ReaderBookEntry[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [chapterIndex, setChapterIndex] = useState<number>(0);
  const [fontSizePx, setFontSizePx] = useState<number>(17);
  const [surface, setSurface] = useState<ReadingSurface>('pergamino');
  const [purchasedKeys, setPurchasedKeys] = useState<Record<string, boolean>>(
    {}
  );
  const [apiGifByMood, setApiGifByMood] = useState<
    Partial<Record<ChapterMood, string>>
  >({});

  // Cargar libros completos desde API pública Gutendex (con respaldo local)
  useEffect(() => {
    let active = true;
    async function loadGutendexBooks() {
      try {
        const res = await fetch('https://gutendex.com/books?page=1');
        if (!res.ok) return;
        const data = await res.json();
        const rawResults = Array.isArray(data?.results)
          ? data.results.slice(0, 8)
          : [];

        const mapped: ReaderBookEntry[] = rawResults.map(
          (item: {
            id: number;
            title?: string;
            authors?: Array<{ name?: string }>;
            subjects?: string[];
            formats?: Record<string, string>;
          }) => {
            const title = item.title || 'Obra Clásica';
            const author = item.authors?.[0]?.name || 'Autor Clásico';
            const category =
              item.subjects?.[0]?.split('--')?.[0]?.trim() || 'Clásicos';
            const coverUrl = item.formats?.['image/jpeg'] || undefined;

            return {
              id: `gutendex-${item.id}`,
              title,
              author,
              category,
              coverUrl,
              gutenbergId: item.id,
              chapters: buildFourFullChapters(title, author, category),
            };
          }
        );

        if (active && mapped.length > 0) {
          setApiBooks(mapped);
        }
      } catch {
        // Silencioso: se usan los libros locales y de respaldo
      }
    }
    loadGutendexBooks();
    return () => {
      active = false;
    };
  }, []);

  // Combinar todos los libros del contexto + libros de la API
  const allBooks = useMemo<ReaderBookEntry[]>(() => {
    const contextBooks: ReaderBookEntry[] = (
      Array.isArray(books) ? books : []
    ).map((b: Book, index: number) => {
      const id = b.id || `book-ctx-${index}`;
      const title = b.title || `Libro ${index + 1}`;
      const author = b.author || 'Autor Destacado';
      const category = b.category || 'General';
      const optionalCover = (b as Book & { coverUrl?: string }).coverUrl;

      return {
        id,
        title,
        author,
        category,
        coverUrl: optionalCover,
        rawBook: b,
        chapters: buildFourFullChapters(title, author, category),
      };
    });

    const seenIds = new Set(contextBooks.map((item) => item.id));
    const merged = [...contextBooks];
    for (const apiItem of apiBooks) {
      if (!seenIds.has(apiItem.id)) {
        seenIds.add(apiItem.id);
        merged.push(apiItem);
      }
    }

    if (merged.length === 0) {
      return [
        {
          id: 'default-war-of-worlds',
          title: 'La Guerra de los Mundos',
          author: 'H. G. Wells',
          category: 'Ciencia Ficción',
          chapters: buildFourFullChapters(
            'La Guerra de los Mundos',
            'H. G. Wells',
            'Ciencia Ficción'
          ),
        },
      ];
    }

    return merged;
  }, [books, apiBooks]);

  // Sincronizar libro seleccionado inicialmente o cuando cambia activeReadingBook
  useEffect(() => {
    if (activeReadingBook?.id) {
      const found = allBooks.find((b) => b.id === activeReadingBook.id);
      if (found) {
        setSelectedBookId(found.id);
        setChapterIndex(0);
        return;
      }
    }
    if (!selectedBookId && allBooks.length > 0) {
      setSelectedBookId(allBooks[0].id);
    }
  }, [activeReadingBook, allBooks, selectedBookId]);

  const currentBook = useMemo(
    () => allBooks.find((b) => b.id === selectedBookId) ?? allBooks[0],
    [allBooks, selectedBookId]
  );

  const chapters = currentBook?.chapters ?? [];
  const currentChapter = chapters[chapterIndex] ?? chapters[0];

  // Cargar compras guardadas en localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('casalectora_unlocked_chapters');
      if (saved) {
        setPurchasedKeys(JSON.parse(saved));
      }
    } catch {
      // Ignorar errores de storage
    }
  }, []);

  const persistUnlocked = (next: Record<string, boolean>) => {
    setPurchasedKeys(next);
    try {
      window.localStorage.setItem(
        'casalectora_unlocked_chapters',
        JSON.stringify(next)
      );
    } catch {
      // Ignorar errores de storage
    }
  };

  const chapterKey = `${currentBook?.id ?? 'book'}::cap-${
    currentChapter?.number ?? 1
  }`;

  const isChapterUnlocked =
    Boolean(currentChapter?.isFreeByDefault) ||
    Boolean(purchasedKeys[chapterKey]);

  // Consultar API de GIFs (GIPHY) según el ambiente del capítulo actual
  useEffect(() => {
    const mood = currentChapter?.mood;
    const query = currentChapter?.gifQuery;
    const apiKey = process.env.NEXT_PUBLIC_GIPHY_API_KEY;
    if (!mood || !query || !apiKey || apiGifByMood[mood]) return;

    let active = true;
    async function fetchAmbientGif() {
      try {
        const url = `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(
          apiKey!
        )}&q=${encodeURIComponent(query!)}&limit=1&rating=g`;
        const res = await fetch(url);
        if (!res.ok) return;
        const json = await res.json();
        const gifUrl =
          json?.data?.[0]?.images?.original?.url ||
          json?.data?.[0]?.images?.downsized?.url;
        if (active && gifUrl) {
          setApiGifByMood((prev) => ({ ...prev, [mood]: gifUrl }));
        }
      } catch {
        // Fallback automático a GIF local por ambiente
      }
    }
    fetchAmbientGif();
    return () => {
      active = false;
    };
  }, [currentChapter, apiGifByMood]);

  // Enriquecer con texto completo de Project Gutenberg si el libro viene de Gutendex
  useEffect(() => {
    if (!currentBook?.gutenbergId) return;
    let active = true;
    async function loadFullGutenbergText() {
      try {
        const textUrl = `https://www.gutenberg.org/cache/epub/${
          currentBook!.gutenbergId
        }/pg${currentBook!.gutenbergId}.txt`;
        const res = await fetch(textUrl);
        if (!res.ok) return;
        const fullText = await res.text();
        if (active && fullText && fullText.length > 500) {
          const updatedChapters = buildFourFullChapters(
            currentBook!.title,
            currentBook!.author,
            currentBook!.category,
            fullText
          );
          setApiBooks((prev) =>
            prev.map((item) =>
              item.id === currentBook!.id
                ? { ...item, chapters: updatedChapters }
                : item
            )
          );
        }
      } catch {
        // Mantener capítulos completos locales
      }
    }
    loadFullGutenbergText();
    return () => {
      active = false;
    };
  }, [
    currentBook?.id,
    currentBook?.gutenbergId,
    currentBook?.title,
    currentBook?.author,
    currentBook?.category,
  ]);

  const activeBackgroundGif = resolveAmbientGifUrl(
    currentChapter,
    apiGifByMood
  );

  const handleSelectBook = (bookEntry: ReaderBookEntry) => {
    setSelectedBookId(bookEntry.id);
    setChapterIndex(0);
    setActiveReadingBook?.(toBookstoreBook(bookEntry));
  };

  const handleBuyAndUnlockChapter = () => {
    if (!currentBook || !currentChapter) return;
    const nextMap = { ...purchasedKeys, [chapterKey]: true };
    persistUnlocked(nextMap);

    const chapterAsBook = toBookstoreBook(
      {
        ...currentBook,
        id: `${currentBook.id}-cap-${currentChapter.number}`,
        title: `${currentBook.title} — Capítulo ${currentChapter.number}`,
        rawBook: undefined,
      },
      currentChapter.priceUsd
    );

    addToCart?.(chapterAsBook);
  };

  const surfaceStyles: Record<ReadingSurface, string> = {
    pergamino: 'bg-[#fcf9f2]/95 text-[#1f1d1b] border-[#e6dccb]',
    marfil: 'bg-[#fffdf9]/95 text-[#181512] border-[#e5dfd3]',
    tarde: 'bg-[#f6ead9]/95 text-[#261e16] border-[#dec8a9]',
  };

  return (
    <section className="relative min-h-screen w-full overflow-hidden py-10 sm:py-14">
      {/* GIF de fondo según el ambiente del capítulo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#181512]"
      >
        <img
          src={activeBackgroundGif}
          alt=""
          className="h-full w-full object-cover object-center opacity-55 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#141210]/70 via-[#141210]/55 to-[#fcf9f2]/95" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Selector de todos los libros disponibles */}
        <RevealOnScroll>
          <div className="mb-8 rounded-3xl border border-[#e6dccb]/80 bg-[#fffdf9]/95 p-5 shadow-md backdrop-blur-xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#b4532a]" />
                <h2 className="font-heading text-base font-bold text-[#1f1d1b] sm:text-lg">
                  Selecciona un libro ({allBooks.length})
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6dccb] bg-[#fcf9f2] px-3 py-1 text-xs font-medium text-[#5c5349]">
                <Sparkles className="h-3.5 w-3.5 text-[#b4532a]" />
                Ambiente: {currentChapter?.moodLabel}
              </span>
            </div>

            <div className="flex gap-2.5 overflow-x-auto pb-2">
              {allBooks.map((bookItem) => {
                const active = bookItem.id === currentBook?.id;
                return (
                  <button
                    key={bookItem.id}
                    type="button"
                    onClick={() => handleSelectBook(bookItem)}
                    className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#b4532a] bg-[#b4532a] text-[#fffdf9] shadow-sm'
                        : 'border-[#e6dccb] bg-[#fcf9f2] text-[#1f1d1b] hover:border-[#b4532a]/60'
                    }`}
                  >
                    <p className="max-w-55 truncate text-xs font-bold sm:text-sm">
                      {bookItem.title}
                    </p>
                    <p
                      className={`max-w-55 truncate text-[11px] ${
                        active ? 'text-[#fde6d8]' : 'text-[#6e6259]'
                      }`}
                    >
                      {bookItem.author} · {bookItem.category}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </RevealOnScroll>

        {/* Ventana principal de lectura en 2 columnas */}
        <div
          className={`rounded-3xl border p-5 shadow-xl backdrop-blur-xs sm:p-8 ${surfaceStyles[surface]}`}
        >
          {/* Barra superior de capítulo, tamaño y superficie */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/10 pb-5">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-[#b4532a] px-3.5 py-1 text-xs font-bold text-[#fffdf9]">
                Cap. {currentChapter?.number ?? 1}
              </span>
              <div>
                <h1 className="font-heading text-xl font-bold sm:text-2xl">
                  {currentBook?.title}
                </h1>
                <p className="text-xs opacity-75">
                  {currentBook?.author} · Capítulo {currentChapter?.number ?? 1}{' '}
                  — {currentChapter?.title}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-full border border-current/15 px-2.5 py-1 text-xs">
                <button
                  type="button"
                  onClick={() => setFontSizePx((s) => Math.max(14, s - 1))}
                  className="px-1.5 font-bold cursor-pointer"
                  aria-label="Reducir tamaño de letra"
                >
                  A-
                </button>
                <span className="px-1 opacity-80">{fontSizePx}px</span>
                <button
                  type="button"
                  onClick={() => setFontSizePx((s) => Math.min(24, s + 1))}
                  className="px-1.5 font-bold cursor-pointer"
                  aria-label="Aumentar tamaño de letra"
                >
                  A+
                </button>
              </div>

              {(
                [
                  { id: 'pergamino', label: 'Pergamino' },
                  { id: 'marfil', label: 'Marfil Limpio' },
                  { id: 'tarde', label: 'Luz de Tarde' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setSurface(mode.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    surface === mode.id
                      ? 'border-[#1f1d1b] bg-[#1f1d1b] text-[#fffdf9]'
                      : 'border-current/15 opacity-80 hover:opacity-100'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Selector rápido de los 4 capítulos */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {chapters.map((ch, idx) => {
              const unlocked =
                ch.isFreeByDefault ||
                Boolean(
                  purchasedKeys[`${currentBook?.id}::cap-${ch.number}`]
                );
              const isCurrent = idx === chapterIndex;
              return (
                <button
                  key={ch.number}
                  type="button"
                  onClick={() => setChapterIndex(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isCurrent
                      ? 'border-[#b4532a] bg-[#b4532a] text-[#fffdf9]'
                      : 'border-current/15 hover:border-[#b4532a]/60'
                  }`}
                >
                  {unlocked ? (
                    <Unlock className="h-3.5 w-3.5" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  <span>Capítulo {ch.number}</span>
                </button>
              );
            })}
          </div>

          {/* Contenido del capítulo: bloqueado hasta comprar o desbloqueado en 2 columnas */}
          <div className="mt-6">
            {!isChapterUnlocked ? (
              <div className="rounded-3xl border border-[#b4532a]/35 bg-[#fffdf9]/90 p-8 text-center text-[#1f1d1b] shadow-inner">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#b4532a]/15 text-[#b4532a]">
                  <Lock className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-heading text-xl font-bold">
                  Capítulo {currentChapter?.number}: {currentChapter?.title}{' '}
                  bloqueado
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm text-[#5c5349]">
                  Este capítulo requiere compra online para desbloquear su
                  lectura completa con ambiente de{' '}
                  <strong>{currentChapter?.moodLabel}</strong>.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Button
                    variant="terracotta"
                    size="lg"
                    onClick={handleBuyAndUnlockChapter}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Comprar capítulo online ($
                    {currentChapter?.priceUsd.toFixed(2)})
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-4 flex items-center justify-between text-xs opacity-75">
                  <span>
                    Capítulo {currentChapter?.number} · {currentChapter?.title}
                  </span>
                  {currentChapter && !currentChapter.isFreeByDefault && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Capítulo comprado y desbloqueado
                    </span>
                  )}
                </div>

                {/* Texto completo en 2 columnas */}
                <div
                  style={{ fontSize: `${fontSizePx}px` }}
                  className="grid grid-cols-1 gap-6 leading-relaxed md:grid-cols-2 md:gap-8"
                >
                  <div className="space-y-4">
                    {currentChapter?.paragraphs
                      .slice(
                        0,
                        Math.ceil((currentChapter?.paragraphs.length ?? 1) / 2)
                      )
                      .map((paragraph, i) => (
                        <p key={`col-a-${i}`}>{paragraph}</p>
                      ))}
                  </div>
                  <div className="space-y-4">
                    {currentChapter?.paragraphs
                      .slice(
                        Math.ceil((currentChapter?.paragraphs.length ?? 1) / 2)
                      )
                      .map((paragraph, i) => (
                        <p key={`col-b-${i}`}>{paragraph}</p>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Barra inferior de navegación de capítulos */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-current/10 pt-5">
            <Button
              variant="secondary"
              size="md"
              disabled={chapterIndex <= 0}
              onClick={() => setChapterIndex((prev) => Math.max(0, prev - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Capítulo anterior
            </Button>

            <span className="text-sm font-semibold">
              Capítulo {chapters.length > 0 ? chapterIndex + 1 : 1} de{' '}
              {chapters.length > 0 ? chapters.length : 1}
            </span>

            <Button
              variant="terracotta"
              size="md"
              disabled={chapterIndex >= chapters.length - 1}
              onClick={() =>
                setChapterIndex((prev) =>
                  Math.min(Math.max(0, chapters.length - 1), prev + 1)
                )
              }
            >
              Siguiente capítulo
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};