// src/components/organisms/HeroSection3D.tsx
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Bookmark,
  Layers,
  PenTool,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { Book } from '@/types/bookstore';
import { Button } from '@/components/atoms/Button';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';

interface HeroSection3DProps {
  featuredBook?: Book | null;
  books?: Array<Book & { gifUrl?: string }>;
  onSelectBookToRead: (book: Book) => void;
}

interface HeroMediaItem {
  id: string;
  categoryLabel: string;
  title: string;
  author: string;
  editionTag: string;
  formatNote: string;
  description: string;
  mediaSrc: string;
  fallbackSrc: string;
  book?: Book;
}

interface HoverTiltState {
  rotateX: number;
  rotateY: number;
  glowX: number;
  glowY: number;
  hovered: boolean;
}

const AUTO_ADVANCE_MS = 8_000;
const CLICK_PAUSE_MS = 60_000;

const IDLE_HOVER_STATE: HoverTiltState = {
  rotateX: 0,
  rotateY: 0,
  glowX: 50,
  glowY: 50,
  hovered: false,
};

const ORDERED_HERO_ITEMS: HeroMediaItem[] = [
  {
    id: 'item-ciencia-ficcion',
    categoryLabel: 'Ciencia Ficción',
    title: 'La Guerra de los Mundos',
    author: 'H. G. Wells',
    editionTag: 'Clásico de Ciencia Ficción',
    formatNote: 'Edición digital e impresa',
    description:
      'Una invasión marciana pone a prueba la supervivencia humana en una novela fundacional de ciencia ficción. Explora capítulos, guarda citas y continúa tu lectura cuando quieras.',
    mediaSrc: '/gifs/categoria-ciencia-ficcion.gif',
    fallbackSrc: '/gifs/espacio-lectura.gif',
  },
  {
    id: 'item-clasicos',
    categoryLabel: 'Clásicos',
    title: 'La Ilíada',
    author: 'Homero',
    editionTag: 'Epopeya Universal',
    formatNote: 'Traducción y capítulos',
    description:
      'La épica de Homero sobre el honor, la cólera de Aquiles y el destino de los héroes ante Troya. Ideal para leer por cantos y anotar pasajes clave.',
    mediaSrc: '/gifs/categoria-clasicos.gif',
    fallbackSrc: '/gifs/espacio-categorias.gif',
  },
  {
    id: 'item-diseno-arte',
    categoryLabel: 'Diseño & Arte',
    title: 'Guía Completa de Ilustración y Diseño',
    author: 'Terence Dalley',
    editionTag: 'Artes Visuales y Composición',
    formatNote: 'Referencia visual',
    description:
      'Técnicas, composición visual y procesos creativos para explorar el arte editorial, el color y la estructura gráfica en cada proyecto.',
    mediaSrc: '/gifs/categoria-diseno-arte.gif',
    fallbackSrc: '/gifs/espacio-redaccion.gif',
  },
  {
    id: 'item-fantasia',
    categoryLabel: 'Fantasía',
    title: 'Alicia en el País de las Maravillas',
    author: 'Lewis Carroll',
    editionTag: 'Fantasía Ilustrada',
    formatNote: 'Clásico ilustrado',
    description:
      'Un viaje imaginativo a través de un mundo subterráneo lleno de enigmas, personajes inolvidables y asombro constante en cada escena.',
    mediaSrc: '/gifs/categoria-fantasia.gif',
    fallbackSrc: '/gifs/espacio-lectura.gif',
  },
  {
    id: 'item-ficcion',
    categoryLabel: 'Ficción',
    title: 'Dune',
    author: 'Frank Herbert',
    editionTag: 'Saga Literaria',
    formatNote: 'Lectura y lista',
    description:
      'Intrigas políticas, ecología desértica y destinos entrelazados en el planeta Arrakis. Marca tus favoritos y salta directo a Lectura Online o Redactar.',
    mediaSrc: '/gifs/categoria-ficcion.gif',
    fallbackSrc: '/gifs/espacio-categorias.gif',
  },
];

export const HeroSection3D: React.FC<HeroSection3DProps> = ({
  featuredBook,
  books = [],
  onSelectBookToRead,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const items = useMemo<HeroMediaItem[]>(() => {
    const cleanBooks = (Array.isArray(books) ? books : []).filter(
      (b) =>
        !(
          (b.title ?? '').trim().toLowerCase() === 'meditations' &&
          (b.author ?? '').trim().toLowerCase().includes('marcus aurelius')
        )
    );

    return ORDERED_HERO_ITEMS.map((item, idx) => {
      const matchedBook = cleanBooks[idx];
      return {
        ...item,
        author: matchedBook?.author || item.author,
        book: matchedBook,
      };
    });
  }, [books]);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [pausedUntil, setPausedUntil] = useState<number>(0);
  const [brokenSrcs, setBrokenSrcs] = useState<Record<string, boolean>>({});
  const [hoverStates, setHoverStates] = useState<Record<string, HoverTiltState>>(
    {}
  );
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentItem = items[activeIndex] ?? ORDERED_HERO_ITEMS[0];

  useEffect(() => {
    items.forEach((item) => {
      const img = new window.Image();
      img.src = item.mediaSrc;
      const fallbackImg = new window.Image();
      fallbackImg.src = item.fallbackSrc;
    });
  }, [items]);

  const queueCards = useMemo(() => {
    if (items.length <= 1) return [];
    return Array.from({ length: items.length - 1 }, (_, step) => {
      const originalIndex = (activeIndex + 1 + step) % items.length;
      return {
        item: items[originalIndex],
        originalIndex,
        step,
      };
    });
  }, [items, activeIndex]);

  const getMediaUrl = (item: HeroMediaItem) =>
    brokenSrcs[item.mediaSrc] ? item.fallbackSrc : item.mediaSrc;

  const handleMediaError = (src: string) => {
    setBrokenSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() < pausedUntil) {
        return;
      }
      setActiveIndex((prev) => {
        const next = (prev + 1) % items.length;
        const targetBook = items[next]?.book;
        if (targetBook) {
          onSelectBookToRead(targetBook);
        }
        return next;
      });
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(interval);
  }, [items, pausedUntil, onSelectBookToRead]);

  useEffect(() => {
    if (pausedUntil <= Date.now()) return;
    const remaining = pausedUntil - Date.now();
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = setTimeout(() => {
      setPausedUntil(0);
    }, remaining);

    return () => {
      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
      }
    };
  }, [pausedUntil]);

  const handleCardClick = (index: number) => {
    setActiveIndex(index);
    setPausedUntil(Date.now() + CLICK_PAUSE_MS);
    const targetBook = items[index]?.book ?? featuredBook;
    if (targetBook) {
      onSelectBookToRead(targetBook);
    }
  };

  const handleReadClick = () => {
    const targetBook = currentItem?.book ?? featuredBook;
    if (targetBook) {
      onSelectBookToRead(targetBook);
    }
  };

  const handlePointerMove = (
    e: React.PointerEvent<HTMLButtonElement>,
    id: string
  ) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    setHoverStates((prev) => ({
      ...prev,
      [id]: {
        rotateX: (0.5 - y) * 16,
        rotateY: (x - 0.5) * 16,
        glowX: Math.round(x * 100),
        glowY: Math.round(y * 100),
        hovered: true,
      },
    }));
  };

  const handlePointerLeave = (id: string) => {
    setHoverStates((prev) => ({
      ...prev,
      [id]: { ...IDLE_HOVER_STATE },
    }));
  };

  return (
    <section className="relative min-h-[720px] w-full overflow-hidden bg-[#181512] text-[#fffdf9] lg:min-h-[780px]">
      {/* Fondo animado con transición rápida y sin esperas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <AnimatePresence initial={false}>
          <motion.img
            key={currentItem.id}
            src={getMediaUrl(currentItem)}
            alt=""
            decoding="sync"
            onError={() => handleMediaError(currentItem.mediaSrc)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.78 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.3, ease: 'easeOut' }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </AnimatePresence>

        <div className="absolute inset-0 bg-linear-to-r from-[#141210]/86 via-[#141210]/55 to-[#141210]/30" />
        <div className="absolute inset-0 bg-linear-to-t from-[#141210]/35 via-transparent to-[#141210]/22" />

        {/* Difuminado inferior ligero y transparente sin línea de corte */}
        <div
          style={{
            background:
              'linear-gradient(to bottom, rgba(252, 249, 242, 0) 0%, rgba(252, 249, 242, 0.04) 48%, rgba(252, 249, 242, 0.16) 72%, rgba(252, 249, 242, 0.38) 90%, rgba(252, 249, 242, 0.65) 100%)',
          }}
          className="absolute inset-x-0 bottom-0 h-72 sm:h-80 lg:h-96"
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[720px] max-w-7xl flex-col justify-between px-4 pt-12 pb-28 sm:px-6 sm:pb-32 lg:min-h-[780px] lg:px-8 lg:pt-16">
        <div className="my-auto grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Izquierda: información detallada del libro en fondo */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={currentItem.id}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <RevealOnScroll>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block rounded-full border border-[#e8b896]/50 bg-[#b4532a]/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#fffdf9]">
                      {currentItem.categoryLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#fffdf9]/25 bg-[#141210]/65 px-2.5 py-1 text-[11px] font-medium text-[#f5ece0] backdrop-blur-xs">
                      <Sparkles className="h-3 w-3 text-[#e8b896]" />
                      {currentItem.editionTag}
                    </span>
                  </div>

                  <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#fffdf9] sm:text-4xl lg:text-[2.45rem] lg:leading-[1.08]">
                    {currentItem.title}
                  </h1>

                  <div className="mt-2.5 flex items-center gap-2 text-sm font-semibold text-[#f5d0be]">
                    <UserRound className="h-4 w-4 shrink-0" />
                    <span>{currentItem.author}</span>
                  </div>

                  <p className="mt-3.5 text-sm leading-relaxed text-[#f2ebe0]">
                    {currentItem.description}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-2.5">
                    <div className="rounded-2xl border border-[#fffdf9]/15 bg-[#141210]/70 px-3.5 py-2.5 backdrop-blur-xs">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#e8b896]">
                        Modalidad
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-[#fffdf9]">
                        {currentItem.formatNote}
                      </span>
                    </div>
                    <div className="rounded-2xl border border-[#fffdf9]/15 bg-[#141210]/70 px-3.5 py-2.5 backdrop-blur-xs">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#e8b896]">
                        Biblioteca
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-[#fffdf9]">
                        Lectura, notas y listas
                      </span>
                    </div>
                  </div>
                </RevealOnScroll>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Derecha: libros recostados a la derecha, rotación rápida y efecto 3D solo en hover */}
          <div className="flex w-full justify-end lg:col-span-9 lg:pl-12">
            <div
              style={{ perspective: '1200px' }}
              className="grid w-full max-w-5xl grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-4"
            >
              {queueCards.map(({ item, originalIndex, step }) => {
                const state = hoverStates[item.id] ?? IDLE_HOVER_STATE;
                const isHovered = state.hovered && !prefersReducedMotion;

                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    layout={!prefersReducedMotion}
                    onClick={() => handleCardClick(originalIndex)}
                    onPointerMove={(e) => handlePointerMove(e, item.id)}
                    onPointerLeave={() => handlePointerLeave(item.id)}
                    aria-label={`Subir ${item.title} al fondo`}
                    animate={{
                      rotateX: isHovered ? state.rotateX : 0,
                      rotateY: isHovered ? state.rotateY : 0,
                      y: isHovered ? -10 : 0,
                      scale: isHovered ? 1.03 : 1,
                    }}
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.98 }
                    }
                    transition={{
                      layout: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                      type: 'spring',
                      stiffness: 320,
                      damping: 24,
                    }}
                    style={{
                      transformStyle: 'preserve-3d',
                      zIndex: queueCards.length - step,
                    }}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#fffdf9]/20 bg-[#1c1815]/95 text-left shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-colors duration-200 hover:border-[#e8b896]/90 hover:shadow-[0_24px_50px_rgba(0,0,0,0.72),0_0_28px_rgba(232,184,150,0.3)] cursor-pointer"
                  >
                    {/* Efecto tecnológico y reflejo 3D únicamente al hacer hover */}
                    <div
                      aria-hidden="true"
                      style={{
                        background: `radial-gradient(circle at ${state.glowX}% ${state.glowY}%, rgba(255, 241, 224, 0.32), rgba(180, 83, 42, 0.1) 42%, transparent 72%)`,
                      }}
                      className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-200 ${
                        isHovered ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute left-2 top-2 z-20 h-3 w-3 border-l-2 border-t-2 border-[#e8b896] transition-opacity duration-200 ${
                        isHovered ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-2 right-2 z-20 h-3 w-3 border-b-2 border-r-2 border-[#e8b896] transition-opacity duration-200 ${
                        isHovered ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    <div className="relative h-64 w-full overflow-hidden bg-[#141210] sm:h-72 lg:h-80">
                      <img
                        src={getMediaUrl(item)}
                        alt={item.title}
                        decoding="sync"
                        onError={() => handleMediaError(item.mediaSrc)}
                        className={`h-full w-full object-cover object-center transition-transform duration-300 ${
                          isHovered ? 'scale-108' : 'scale-100'
                        }`}
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full border border-[#fffdf9]/15 bg-[#141210]/80 px-2.5 py-0.5 text-[10px] font-semibold text-[#f5d0be] backdrop-blur-xs">
                        {item.categoryLabel}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between border-t border-[#fffdf9]/12 bg-[#1c1815]/95 px-3.5 py-3 transition-colors duration-200 group-hover:border-[#e8b896]/40">
                      <div>
                        <p className="line-clamp-2 font-heading text-xs font-bold leading-snug text-[#fffdf9] transition-colors duration-200 group-hover:text-[#fde6d8] sm:text-sm">
                          {item.title}
                        </p>
                        <p className="mt-1 line-clamp-1 text-[11px] text-[#d6cbb9]">
                          {item.author}
                        </p>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between border-t border-[#fffdf9]/10 pt-2 text-[10px] font-medium text-[#e8b896]">
                        <span className="inline-flex items-center gap-1">
                          <Bookmark className="h-3 w-3" />
                          {item.formatNote}
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Botones de acción alineados abajo */}
        <div className="mt-10 flex flex-wrap items-center gap-3 pt-4">
          <Link href="/categorias">
            <Button variant="terracotta" size="lg">
              <Layers className="h-4 w-4" />
              Categorías
            </Button>
          </Link>
          <Link href="/lectura-online" onClick={handleReadClick}>
            <Button variant="secondary" size="lg">
              <BookOpen className="h-4 w-4" />
              Lectura Online
            </Button>
          </Link>
          <Link href="/redactar">
            <Button variant="sage" size="lg">
              <PenTool className="h-4 w-4" />
              Redactar
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};