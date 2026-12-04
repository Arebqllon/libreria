// src/app/page.tsx
'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Compass,
  Feather,
  Heart,
  Layers,
  Library,
  PenTool,
  Smartphone,
} from 'lucide-react';
import { Book } from '@/types/bookstore';
import { useBookstore } from '@/context/BookstoreContext';
import { BookstoreTemplate } from '@/components/templates/BookstoreTemplate';
import { HeroSection3D } from '@/components/organisms/HeroSection3D';
import { BookCard } from '@/components/molecules/BookCard';
import { EditorialImageFrame } from '@/components/molecules/EditorialImageFrame';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';
import { Button } from '@/components/atoms/Button';
import { normalizeCatalogBooks } from '@/utils/bookCatalogOverrides';
import { FloatingPetalsBackground } from '@/components/atoms/FloatingPetalsBackground';

const APK_DOWNLOAD_URL =
  'https://github.com/Arebqllon/libreria/releases/download/v1.0.0/casalectora-bono.apk';
const APK_QR_IMAGE_SRC = '/images/apk-download-qr.jpg';

const MOOD_FILTERS = [
  { id: 'todos', label: 'Todos', hint: 'Selección general de la casa' },
  {
    id: 'pausa',
    label: 'Lectura pausada',
    hint: 'Ideal para tardes tranquilas y reflexión',
  },
  {
    id: 'aventura',
    label: 'Mundos y viaje',
    hint: 'Historias para perderse entre páginas',
  },
  {
    id: 'clasicos',
    label: 'Clásicos vivos',
    hint: 'Obras que siempre vale la pena releer',
  },
] as const;

type MoodId = (typeof MOOD_FILTERS)[number]['id'];

const EDITORIAL_PILLARS = [
  {
    icon: Compass,
    title: 'Catálogo curado',
    desc: 'Explora géneros, sinopsis y portadas con filtros rápidos sin perder el hilo de la librería.',
    bullets: [
      'Filtro por estado de ánimo en Inicio',
      'Acceso directo a Categorías completas',
      'Selección de títulos destacados',
    ],
  },
  {
    icon: BookMarked,
    title: 'Lectura en línea',
    desc: 'Lee capítulos en un espacio tranquilo con ambientación cuidada y cambio ágil de obra.',
    bullets: [
      'Selecciona cualquier libro para leer',
      'Ambientación visual en escena',
      'Ritmo pensado para leer sin prisa',
    ],
  },
  {
    icon: Heart,
    title: 'Mi Lista y reseñas',
    desc: 'Marca tus favoritos con el corazón rojo, organiza tu lista y registra tus valoraciones.',
    bullets: [
      'Guardado persistente de favoritos',
      'Puntaje por estrellas y criterios',
      'Tarjetas de notas fáciles de repasar',
    ],
  },
  {
    icon: Feather,
    title: 'Taller Redactar',
    desc: 'Escribe capítulos o borradores con varias páginas, metas de palabras, notas y exportación.',
    bullets: [
      'Múltiples páginas por borrador',
      'Tipografías, tamaño, alineación y citas',
      'Copiar texto o descargar en .TXT',
    ],
  },
];

export default function HomePage() {
  const {
    books,
    cart,
    savedBookIds,
    addToCart,
    setActiveReadingBook,
    activeReadingBook,
  } = useBookstore();
  const prefersReducedMotion = useReducedMotion();
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const [selectedMood, setSelectedMood] = useState<MoodId>('todos');
  const [showMoreBooks, setShowMoreBooks] = useState<boolean>(false);

  const safeBooks = useMemo(
    () => normalizeCatalogBooks<Book & { gifUrl?: string }>(books),
    [books]
  );

  const savedSet = useMemo(
    () => new Set(savedBookIds.map((id) => String(id))),
    [savedBookIds]
  );

  const cartCount = useMemo(() => {
    if (!Array.isArray(cart)) return 0;
    return cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }, [cart]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const book of safeBooks) {
      const cat = (book.category || 'General').trim();
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .slice(0, 6);
  }, [safeBooks]);

  const filteredRecommendedBooks = useMemo(() => {
    if (selectedMood === 'todos') {
      return safeBooks.slice(0, 6);
    }
    const matched = safeBooks.filter((book) => {
      const cat = (book.category ?? '').toLowerCase();
      if (selectedMood === 'clasicos') {
        return cat.includes('clásic') || cat.includes('clasic');
      }
      if (selectedMood === 'aventura') {
        return (
          cat.includes('fantas') ||
          cat.includes('avent') ||
          cat.includes('ficci')
        );
      }
      return (
        cat.includes('ensay') || cat.includes('poes') || cat.includes('ficci')
      );
    });
    return (matched.length > 0 ? matched : safeBooks).slice(0, 6);
  }, [safeBooks, selectedMood]);

  const secondaryBooks = useMemo(() => {
    const base = safeBooks.length > 6 ? safeBooks.slice(6) : safeBooks;
    return showMoreBooks ? base : base.slice(0, 6);
  }, [safeBooks, showMoreBooks]);

  const highlightBook = activeReadingBook ?? safeBooks[0];

  const sections = [
    {
      href: '/categorias',
      icon: Layers,
      title: 'Categorías',
      desc: 'Acordeón horizontal extendido y tarjetas con portadas del catálogo.',
    },
    {
      href: '/lectura-online',
      icon: BookOpen,
      title: 'Lectura Online',
      desc: 'Capítulos completos con GIF ambiental según el clima o lugar.',
    },
    {
      href: '/redactar',
      icon: PenTool,
      title: 'Redactar',
      desc: 'Procesador de texto con tipografías, métricas, citas y borradores.',
    },
    {
      href: '/mi-lista',
      icon: Bookmark,
      title: 'Mi Lista',
      desc: 'Colecciones, avance de lectura, notas personales y compra.',
    },
  ];

  const readingSpaces = [
    {
      src: '/gifs/espacio-categorias.gif',
      alt: 'Animación de estanterías y exploración de categorías',
      fallbackBg: '#ead6c3',
      caption: 'Selección por género y época',
    },
    {
      src: '/gifs/espacio-lectura.gif',
      alt: 'Animación de rincón tranquilo de lectura',
      fallbackBg: '#d6e3dc',
      caption: 'Lectura cómoda y pausada',
    },
    {
      src: '/gifs/espacio-redaccion.gif',
      alt: 'Animación de encuadernación y escritura editorial',
      fallbackBg: '#e0d9e8',
      caption: 'Ediciones impresas y redacción',
    },
  ];

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: dir === 'left' ? -360 : 360,
      behavior: 'smooth',
    });
  };

  return (
    <BookstoreTemplate>
      <FloatingPetalsBackground count={14} />

      <div className="relative z-10">
        <HeroSection3D
          featuredBook={highlightBook}
          books={safeBooks}
          onSelectBookToRead={setActiveReadingBook}
        />

        {/* 1. Secciones independientes */}
        <section className="border-b border-[#e6dccb] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <RevealOnScroll>
              <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                    Secciones Independientes
                  </span>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
                    Explora cada espacio de la biblioteca
                  </h2>
                </div>
                <p className="text-sm text-[#5c5349]">
                  Cada opción del menú abre su propia página dedicada.
                </p>
              </div>
            </RevealOnScroll>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {sections.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <RevealOnScroll key={item.href} delay={idx * 0.05}>
                    <motion.div
                      whileHover={
                        prefersReducedMotion
                          ? undefined
                          : { y: -8, scale: 1.02 }
                      }
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.98 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 320,
                        damping: 22,
                      }}
                      className="h-full"
                    >
                      <Link
                        href={item.href}
                        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-6 transition-all duration-300 hover:border-[#b4532a] hover:bg-linear-to-br hover:from-[#fffdf9] hover:via-[#fdf7ee] hover:to-[#f6e6d8] hover:shadow-xl hover:shadow-[#b4532a]/15"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#e8b896]/0 blur-2xl transition-all duration-300 group-hover:bg-[#e8b896]/45"
                        />

                        <div className="relative z-10">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7e6de] text-[#b4532a] transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-[#b4532a] group-hover:text-[#fffdf9] group-hover:shadow-md group-hover:shadow-[#b4532a]/30">
                            <Icon className="h-5 w-5" />
                          </div>
                          <h3 className="mt-4 font-heading text-lg font-bold text-[#1f1d1b] transition-colors duration-200 group-hover:text-[#9a3412]">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#5c5349]">
                            {item.desc}
                          </p>
                        </div>

                        <span className="relative z-10 mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#9a3412]">
                          Abrir página
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
                        </span>
                      </Link>
                    </motion.div>
                  </RevealOnScroll>
                );
              })}
            </div>
          </div>
        </section>

        {/* 2. Espacios de lectura */}
        <section className="border-b border-[#e6dccb] bg-[#f6f0e4]/80 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <RevealOnScroll>
              <div className="mb-8 max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-widest text-[#4d7c6f]">
                  Espacios de Lectura
                </span>
                <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
                  El calor de la librería en cada detalle
                </h2>
              </div>
            </RevealOnScroll>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {readingSpaces.map((space, idx) => (
                <RevealOnScroll key={space.src} delay={0.05 + idx * 0.05}>
                  <EditorialImageFrame
                    src={space.src}
                    alt={space.alt}
                    fallbackBg={space.fallbackBg}
                    caption={space.caption}
                    isAnimatedGif
                    className="h-64"
                  />
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Títulos recomendados con filtro por estado de ánimo */}
        <section className="border-b border-[#e6dccb] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <RevealOnScroll>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                    Destacados
                  </span>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
                    Títulos recomendados
                  </h2>
                </div>
                <Link href="/categorias">
                  <Button variant="secondary" size="sm">
                    Ver todo el catálogo
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>

              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6dccb] bg-[#fffdf9]/90 p-3">
                <div className="flex flex-wrap gap-1.5">
                  {MOOD_FILTERS.map((mood) => {
                    const active = selectedMood === mood.id;
                    return (
                      <button
                        key={mood.id}
                        type="button"
                        onClick={() => setSelectedMood(mood.id)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#b4532a] text-[#fffdf9]'
                            : 'bg-[#fcf9f2] text-[#5c5349] hover:text-[#1f1d1b]'
                        }`}
                      >
                        {mood.label}
                      </button>
                    );
                  })}
                </div>
                <p className="px-2 text-xs text-[#6e6457]">
                  {MOOD_FILTERS.find((m) => m.id === selectedMood)?.hint}
                </p>
              </div>
            </RevealOnScroll>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRecommendedBooks.map((book, idx) => (
                <RevealOnScroll key={book.id || idx} delay={idx * 0.04}>
                  <BookCard
                    book={book}
                    isSaved={savedSet.has(String(book.id))}
                    onAddToCart={addToCart}
                    onSelectForReading={setActiveReadingBook}
                  />
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Resumen en vivo de tu actividad en CasaLectora */}
        <section className="border-b border-[#e6dccb] bg-[#fcf9f2]/95 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-5 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8c8172]">
                  Catálogo activo
                </p>
                <p className="mt-1.5 font-heading text-3xl font-extrabold text-[#1f1d1b]">
                  {safeBooks.length}
                </p>
                <p className="mt-1 text-xs text-[#5c5349]">
                  Obras disponibles para explorar y leer
                </p>
              </div>

              <div className="rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-5 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8c8172]">
                  En Mi Lista
                </p>
                <p className="mt-1.5 font-heading text-3xl font-extrabold text-[#b4532a]">
                  {savedBookIds.length}
                </p>
                <p className="mt-1 text-xs text-[#5c5349]">
                  Libros marcados como favoritos
                </p>
              </div>

              <div className="rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-5 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8c8172]">
                  En tu bolsa
                </p>
                <p className="mt-1.5 font-heading text-3xl font-extrabold text-[#4d7c6f]">
                  {cartCount}
                </p>
                <p className="mt-1 text-xs text-[#5c5349]">
                  Ejemplares listos para revisar
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-5 shadow-xs">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9a3412]">
                    Lectura en curso
                  </p>
                  <p className="mt-1 line-clamp-1 font-heading text-sm font-bold text-[#1f1d1b]">
                    {highlightBook?.title || 'Selecciona un libro'}
                  </p>
                </div>
                <Link
                  href="/lectura-online"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#9a3412] hover:underline"
                >
                  <span>Continuar lectura</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Estanterías por categoría */}
        <section className="border-b border-[#e6dccb] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#4d7c6f]">
                  Estanterías por Género
                </span>
                <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
                  Colecciones de la librería
                </h2>
              </div>
              <Link
                href="/categorias"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#9a3412] hover:underline"
              >
                <span>Ver todas las categorías</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categoryCounts.map((item) => (
                <Link
                  key={item.name}
                  href="/categorias"
                  className="group flex items-center justify-between rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-5 shadow-xs transition-all hover:border-[#b4532a] hover:shadow-md"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7e6de] text-[#b4532a] transition-colors group-hover:bg-[#b4532a] group-hover:text-[#fffdf9]">
                      <Library className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-heading text-base font-bold text-[#1f1d1b] group-hover:text-[#9a3412]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#6e6457]">
                        {item.count}{' '}
                        {item.count === 1 ? 'libro' : 'libros'} en este estante
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#8c8172] transition-transform group-hover:translate-x-1 group-hover:text-[#9a3412]" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Segunda vitrina de libros + carrusel rápido */}
        <section className="border-b border-[#e6dccb] bg-[#f6f0e4]/75 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                  Más en el Estante
                </span>
                <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
                  Otras obras del catálogo
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {safeBooks.length > 12 && (
                  <button
                    type="button"
                    onClick={() => setShowMoreBooks((prev) => !prev)}
                    className="cursor-pointer rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-4 py-2 text-xs font-bold text-[#1f1d1b] transition-colors hover:border-[#b4532a] hover:text-[#9a3412]"
                  >
                    {showMoreBooks ? 'Mostrar menos' : 'Ver más libros'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => scrollCarousel('left')}
                  aria-label="Desplazar fila a la izquierda"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e2d7c3] bg-[#fffdf9] text-[#1f1d1b] hover:border-[#b4532a]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel('right')}
                  aria-label="Desplazar fila a la derecha"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e2d7c3] bg-[#fffdf9] text-[#1f1d1b] hover:border-[#b4532a]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {secondaryBooks.map((book, idx) => (
                <BookCard
                  key={`sec-${book.id || idx}`}
                  book={book}
                  isSaved={savedSet.has(String(book.id))}
                  onAddToCart={addToCart}
                  onSelectForReading={setActiveReadingBook}
                />
              ))}
            </div>

            {safeBooks.length > 3 && (
              <div className="mt-10">
                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#6e6457]">
                  Recorrido horizontal rápido
                </p>
                <div
                  ref={carouselRef}
                  className="flex gap-5 overflow-x-auto pb-3"
                >
                  {safeBooks.map((book, idx) => (
                    <div
                      key={`row-${book.id || idx}`}
                      className="w-[290px] shrink-0 sm:w-[320px]"
                    >
                      <BookCard
                        book={book}
                        isSaved={savedSet.has(String(book.id))}
                        onAddToCart={addToCart}
                        onSelectForReading={setActiveReadingBook}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 7. Pilares de la experiencia (4 bloques con viñetas) */}
        <section className="border-b border-[#e6dccb] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#4d7c6f]">
                Cómo Funciona CasaLectora
              </span>
              <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
                Herramientas pensadas para lectores y escritores
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {EDITORIAL_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex h-full flex-col justify-between rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-6 shadow-xs sm:p-7"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7e6de] text-[#b4532a]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="font-heading text-lg font-bold text-[#1f1d1b]">
                          {pillar.title}
                        </h3>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#5c5349]">
                        {pillar.desc}
                      </p>
                    </div>

                    <ul className="mt-5 space-y-2 border-t border-[#f0e8da] pt-4 text-xs text-[#3d3730]">
                      {pillar.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#4d7c6f]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. Descarga APK y código QR para celular */}
        <section
          id="descargar-apk"
          className="border-b border-[#e6dccb] bg-[#f6f0e4]/85 py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <RevealOnScroll>
              <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-6 shadow-xs sm:p-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                    <Smartphone className="h-3.5 w-3.5" />
                    Android · Juego y Bono
                  </span>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
                    Descarga el APK en tu celular
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#5c5349]">
                    Escanea el código QR desde tu teléfono o usa el botón de
                    descarga directa para instalar el paquete APK desde{' '}
                    <span className="font-semibold text-[#1f1d1b]">
                      https://libreria-ed1x.vercel.app/
                    </span>{' '}
                    y jugar los niveles y el modo bono en Android.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={APK_DOWNLOAD_URL}
                      download="casalectora-bono.apk"
                      className="inline-flex items-center justify-center rounded-full bg-[#b4532a] px-5 py-2.5 text-xs font-bold text-[#fffdf9] transition-colors hover:bg-[#9a3412]"
                    >
                      Descargar APK
                    </a>
                    <span className="text-xs text-[#6e6457]">
                      Si Android lo solicita, permite instalar desde tu
                      navegador o gestor de archivos.
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center rounded-2xl border border-[#e6dccb] bg-[#fcf9f2] p-5 text-center lg:col-span-5">
                  <img
                    src={APK_QR_IMAGE_SRC}
                    alt="Código QR para descargar el APK de CasaLectora"
                    className="h-44 w-44 rounded-xl border border-[#e6dccb] bg-white p-2 object-contain"
                  />
                  <p className="mt-3 text-xs font-semibold text-[#1f1d1b]">
                    Escanea con la cámara de tu celular
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6e6457]">
                    Enlace directo al instalador APK para Android
                  </p>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </section>
      </div>
    </BookstoreTemplate>
  );
}