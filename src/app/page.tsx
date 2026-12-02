// src/app/page.tsx
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, Bookmark, Layers, PenTool } from 'lucide-react';
import { Book } from '@/types/bookstore';
import { useBookstore } from '@/context/BookstoreContext';
import { BookstoreTemplate } from '@/components/templates/BookstoreTemplate';
import { HeroSection3D } from '@/components/organisms/HeroSection3D';
import { BookCard } from '@/components/molecules/BookCard';
import { EditorialImageFrame } from '@/components/molecules/EditorialImageFrame';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';
import { Button } from '@/components/atoms/Button';
import { normalizeCatalogBooks } from '@/utils/bookCatalogOverrides';

export default function HomePage() {
  const { books, addToCart, setActiveReadingBook, activeReadingBook } =
    useBookstore();
  const prefersReducedMotion = useReducedMotion();

  const safeBooks = useMemo(
    () => normalizeCatalogBooks<Book & { gifUrl?: string }>(books),
    [books]
  );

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

  return (
    <BookstoreTemplate>
      <HeroSection3D
        featuredBook={activeReadingBook ?? safeBooks[0]}
        books={safeBooks}
        onSelectBookToRead={setActiveReadingBook}
      />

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
                <RevealOnScroll key={item.href} delay={idx * 0.07}>
                  <motion.div
                    whileHover={
                      prefersReducedMotion ? undefined : { y: -8, scale: 1.02 }
                    }
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.98 }
                    }
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className="h-full"
                  >
                    <Link
                      href={item.href}
                      className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-6 transition-all duration-300 hover:border-[#b4532a] hover:bg-linear-to-br hover:from-[#fffdf9] hover:via-[#fdf7ee] hover:to-[#f6e6d8] hover:shadow-xl hover:shadow-[#b4532a]/15"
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
              <RevealOnScroll key={space.src} delay={0.05 + idx * 0.06}>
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

      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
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
          </RevealOnScroll>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {safeBooks.slice(0, 6).map((book, idx) => (
              <RevealOnScroll key={book.id} delay={idx * 0.06}>
                <BookCard
                  book={book}
                  onAddToCart={addToCart}
                  onSelectForReading={setActiveReadingBook}
                />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>
    </BookstoreTemplate>
  );
}