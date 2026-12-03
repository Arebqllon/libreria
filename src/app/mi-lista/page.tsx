// src/app/mi-lista/page.tsx
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Cormorant_Garamond } from 'next/font/google';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Heart,
  MessageSquarePlus,
  Quote,
  Star,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { Book } from '@/types/bookstore';
import { useBookstore } from '@/context/BookstoreContext';
import { BookstoreTemplate } from '@/components/templates/BookstoreTemplate';
import { BookCard } from '@/components/molecules/BookCard';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';
import { normalizeCatalogBooks } from '@/utils/bookCatalogOverrides';
import { FloatingPetalsBackground } from '@/components/atoms/FloatingPetalsBackground';

const miListaHeadingFont = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['600', '700'],
  style: ['normal', 'italic'],
});

interface BookReviewItem {
  id: string;
  bookId: string;
  bookTitle: string;
  author: string;
  rating: number;
  scores: {
    historia: number;
    ritmo: number;
    estilo: number;
  };
  comment: string;
  likes: number;
  createdAt: string;
}

const REVIEWS_STORAGE_KEY = 'casalectora_my_reviews_v2';
const SAVED_IDS_STORAGE_KEY = 'casalectora_saved_book_ids';

function getScoreLabel(pct: number): string {
  if (pct >= 85) return 'Excelente';
  if (pct >= 70) return 'Muy bueno';
  if (pct >= 50) return 'Bueno';
  return 'Regular';
}

export default function MiListaPage() {
  const {
    books,
    savedBookIds,
    toggleSavedBook,
    addToCart,
    setActiveReadingBook,
  } = useBookstore();
  const prefersReducedMotion = useReducedMotion();
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const [localSavedIds, setLocalSavedIds] = useState<string[]>([]);
  const [reviews, setReviews] = useState<BookReviewItem[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [scoreHistoria, setScoreHistoria] = useState<number>(90);
  const [scoreRitmo, setScoreRitmo] = useState<number>(85);
  const [scoreEstilo, setScoreEstilo] = useState<number>(92);
  const [reviewText, setReviewText] = useState<string>('');
  const [isComposerOpen, setIsComposerOpen] = useState<boolean>(false);

  // Al montar: lee los IDs guardados en localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_IDS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setLocalSavedIds(parsed.map(String));
        }
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, []);

  // Cuando el contexto tenga IDs guardados, actualiza el estado local y localStorage
  useEffect(() => {
    if (!Array.isArray(savedBookIds)) return;
    if (savedBookIds.length === 0) return;

    const normalized = savedBookIds.map(String);
    setLocalSavedIds(normalized);
    try {
      window.localStorage.setItem(
        SAVED_IDS_STORAGE_KEY,
        JSON.stringify(normalized)
      );
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [savedBookIds]);

  const activeSavedIds = useMemo(() => {
    if (Array.isArray(savedBookIds) && savedBookIds.length > 0) {
      return Array.from(new Set(savedBookIds.map(String)));
    }
    return Array.from(new Set(localSavedIds.map(String)));
  }, [savedBookIds, localSavedIds]);

  const safeBooks = useMemo(
    () => normalizeCatalogBooks<Book & { gifUrl?: string }>(books),
    [books]
  );

  const savedBooks = useMemo(() => {
    const idSet = new Set(activeSavedIds);
    return safeBooks.filter((item) => idSet.has(String(item.id)));
  }, [safeBooks, activeSavedIds]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setReviews(parsed);
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [reviews]);

  useEffect(() => {
    if (savedBooks.length === 0) {
      setSelectedBookId('');
      return;
    }
    const stillExists = savedBooks.some(
      (b) => String(b.id) === String(selectedBookId)
    );
    if (!stillExists) {
      setSelectedBookId(String(savedBooks[0].id));
    }
  }, [savedBooks, selectedBookId]);

  const stats = useMemo(() => {
    if (reviews.length === 0) {
      return {
        average: '4.90',
        starsRounded: 5,
        historia: 92,
        ritmo: 84,
        estilo: 90,
      };
    }

    const totalRating = reviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = totalRating / reviews.length;
    const avgHistoria = Math.round(
      reviews.reduce((acc, r) => acc + (r.scores?.historia ?? 85), 0) /
        reviews.length
    );
    const avgRitmo = Math.round(
      reviews.reduce((acc, r) => acc + (r.scores?.ritmo ?? 80), 0) /
        reviews.length
    );
    const avgEstilo = Math.round(
      reviews.reduce((acc, r) => acc + (r.scores?.estilo ?? 88), 0) /
        reviews.length
    );

    return {
      average: avg.toFixed(2),
      starsRounded: Math.round(avg),
      historia: avgHistoria,
      ritmo: avgRitmo,
      estilo: avgEstilo,
    };
  }, [reviews]);

  const handleClearList = () => {
    setLocalSavedIds([]);
    try {
      window.localStorage.setItem(SAVED_IDS_STORAGE_KEY, JSON.stringify([]));
    } catch {
      // Ignorar errores de almacenamiento
    }
    activeSavedIds.forEach((id) => toggleSavedBook(String(id)));
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reviewText.trim();
    if (!trimmed || savedBooks.length === 0) return;

    const targetBook =
      savedBooks.find((b) => String(b.id) === String(selectedBookId)) ??
      savedBooks[0];

    const newReview: BookReviewItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      bookId: String(targetBook.id),
      bookTitle: targetBook.title,
      author: targetBook.author,
      rating,
      scores: {
        historia: scoreHistoria,
        ritmo: scoreRitmo,
        estilo: scoreEstilo,
      },
      comment: trimmed,
      likes: 1,
      createdAt: new Date().toLocaleDateString('es-CO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    setReviews((prev) => [newReview, ...prev]);
    setReviewText('');
    setRating(5);
    setIsComposerOpen(false);
  };

  const handleLikeReview = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((item) =>
        item.id === reviewId ? { ...item, likes: item.likes + 1 } : item
      )
    );
  };

  const handleDeleteReview = (reviewId: string) => {
    setReviews((prev) => prev.filter((item) => item.id !== reviewId));
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const distance = direction === 'left' ? -340 : 340;
    carouselRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  };

  const evaluationBars = [
    {
      label: 'Profundidad de la historia',
      value: stats.historia,
      gradient: 'from-[#d97706] via-[#b4532a] to-[#7c2d12]',
    },
    {
      label: 'Ritmo y fluidez de lectura',
      value: stats.ritmo,
      gradient: 'from-[#eab308] via-[#4d7c6f] to-[#2f5d50]',
    },
    {
      label: 'Estilo narrativo y ambientación',
      value: stats.estilo,
      gradient: 'from-[#f59e0b] via-[#b4532a] to-[#9a3412]',
    },
  ];

  return (
    <BookstoreTemplate>
      <FloatingPetalsBackground count={14} />

      <section className="relative z-10 mx-auto min-h-[70vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-6 shadow-xs"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500" />
                <span>Favoritos de CasaLectora</span>
              </span>
              <h1
                className={`${miListaHeadingFont.className} mt-1 text-4xl font-semibold leading-none tracking-[-0.015em] text-[#1f1d1b] sm:text-[2.75rem]`}
              >
                Mi Lista{' '}
                <span className="not-italic font-semibold text-[#b4532a]">
                  ({savedBooks.length})
                </span>
              </h1>
              <p className="mt-1 text-sm text-[#5c5349]">
                Los libros que marques con el corazón rojo en Inicio o
                Categorías aparecen aquí.
              </p>
            </div>

            {savedBooks.length > 0 && (
              <button
                type="button"
                onClick={handleClearList}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d7c3] bg-[#fcf9f2] px-4 py-2 text-xs font-semibold text-[#5c5349] transition-colors hover:border-red-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Limpiar lista</span>
              </button>
            )}
          </motion.div>
        </RevealOnScroll>

        {savedBooks.length === 0 ? (
          <RevealOnScroll>
            <div className="rounded-3xl border border-dashed border-[#dfd3be] bg-[#fffdf9] px-6 py-14 text-center">
              <p className="font-heading text-lg font-bold text-[#1f1d1b]">
                Aún no tienes libros en Mi Lista
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5c5349]">
                Haz clic en el corazón blanco de cualquier libro en Inicio o
                Categorías para cambiarlo a rojo y guardarlo aquí.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#b4532a] px-5 py-2.5 text-xs font-bold text-[#fffdf9] transition-colors hover:bg-[#9a3412]"
                >
                  <span>Ir a Inicio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/categorias"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d7c3] bg-[#fcf9f2] px-5 py-2.5 text-xs font-semibold text-[#1f1d1b] transition-colors hover:border-[#b4532a]"
                >
                  <span>Ver Categorías</span>
                </Link>
              </div>
            </div>
          </RevealOnScroll>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {savedBooks.map((book, idx) => (
                <RevealOnScroll key={book.id} delay={idx * 0.05}>
                  <BookCard
                    book={book}
                    isSaved={true}
                    onAddToCart={addToCart}
                    onSelectForReading={setActiveReadingBook}
                  />
                </RevealOnScroll>
              ))}
            </div>

            <div className="mt-14 space-y-8 rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-6 shadow-xs sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0e8da] pb-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                    Bitácora y Valoraciones
                  </span>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
                    Mis reseñas y comentarios
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setIsComposerOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#b4532a] px-5 py-2.5 text-xs font-bold text-[#fffdf9] shadow-xs transition-colors hover:bg-[#9a3412] cursor-pointer"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                  <span>
                    {isComposerOpen ? 'Cerrar formulario' : 'Escribir reseña'}
                  </span>
                </button>
              </div>

              {isComposerOpen && (
                <motion.form
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleAddReview}
                  className="rounded-3xl border border-[#e6dccb] bg-[#fcf9f2] p-6 space-y-5"
                >
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor="review-book-select"
                        className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5c5349]"
                      >
                        Libro seleccionado
                      </label>
                      <select
                        id="review-book-select"
                        value={selectedBookId}
                        onChange={(e) => setSelectedBookId(e.target.value)}
                        className="w-full rounded-2xl border border-[#dfd3be] bg-[#fffdf9] px-4 py-2.5 text-sm font-medium text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                      >
                        {savedBooks.map((b) => (
                          <option key={b.id} value={String(b.id)}>
                            {b.title} — {b.author}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5c5349]">
                        Puntuación general ({rating}.0 / 5)
                      </span>
                      <div className="flex h-[42px] items-center gap-1.5 rounded-2xl border border-[#dfd3be] bg-[#fffdf9] px-4">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = (hoverRating || rating) >= star;
                          return (
                            <button
                              key={star}
                              type="button"
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              onClick={() => setRating(star)}
                              aria-label={`${star} estrellas`}
                              className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                            >
                              <Star
                                className={`h-5 w-5 ${
                                  active
                                    ? 'fill-[#f59e0b] text-[#f59e0b]'
                                    : 'fill-transparent text-[#d6cbb8]'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[#ebe1d0] bg-[#fffdf9] p-3.5">
                      <div className="flex justify-between text-xs font-semibold text-[#5c5349]">
                        <span>Historia</span>
                        <span className="text-[#9a3412]">{scoreHistoria}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={100}
                        value={scoreHistoria}
                        onChange={(e) =>
                          setScoreHistoria(Number(e.target.value))
                        }
                        className="mt-2 w-full accent-[#b4532a] cursor-pointer"
                      />
                    </div>

                    <div className="rounded-2xl border border-[#ebe1d0] bg-[#fffdf9] p-3.5">
                      <div className="flex justify-between text-xs font-semibold text-[#5c5349]">
                        <span>Ritmo</span>
                        <span className="text-[#4d7c6f]">{scoreRitmo}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={100}
                        value={scoreRitmo}
                        onChange={(e) => setScoreRitmo(Number(e.target.value))}
                        className="mt-2 w-full accent-[#4d7c6f] cursor-pointer"
                      />
                    </div>

                    <div className="rounded-2xl border border-[#ebe1d0] bg-[#fffdf9] p-3.5">
                      <div className="flex justify-between text-xs font-semibold text-[#5c5349]">
                        <span>Estilo</span>
                        <span className="text-[#9a3412]">{scoreEstilo}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={100}
                        value={scoreEstilo}
                        onChange={(e) => setScoreEstilo(Number(e.target.value))}
                        className="mt-2 w-full accent-[#b4532a] cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-comment-input"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5c5349]"
                    >
                      Comentario o reflexión
                    </label>
                    <textarea
                      id="review-comment-input"
                      rows={3}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Comparte qué te transmitió esta lectura, personajes favoritos o una cita memorable..."
                      className="w-full rounded-2xl border border-[#dfd3be] bg-[#fffdf9] px-4 py-3 text-sm text-[#1f1d1b] placeholder:text-[#8c8172] focus:border-[#b4532a] focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsComposerOpen(false)}
                      className="rounded-full border border-[#dfd3be] bg-[#fffdf9] px-4 py-2 text-xs font-semibold text-[#5c5349] hover:border-[#b4532a] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#b4532a] px-5 py-2 text-xs font-bold text-[#fffdf9] hover:bg-[#9a3412] cursor-pointer"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      <span>Publicar reseña</span>
                    </button>
                  </div>
                </motion.form>
              )}

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="flex flex-col justify-center rounded-3xl border border-[#ebe1d0] bg-[#fcf9f2] p-8 text-center lg:col-span-5">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#8c8172]">
                    Promedio de tus lecturas
                  </span>
                  <div className="mt-3 font-heading text-6xl font-extrabold tracking-tight text-[#1f1d1b]">
                    {stats.average}
                  </div>
                  <div className="mt-3 flex items-center justify-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-6 w-6 ${
                          star <= stats.starsRounded
                            ? 'fill-[#f59e0b] text-[#f59e0b]'
                            : 'fill-transparent text-[#d6cbb8]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2.5 text-xs font-medium text-[#6e6457]">
                    Basado en {reviews.length}{' '}
                    {reviews.length === 1
                      ? 'reseña personal'
                      : 'reseñas personales'}
                  </p>
                </div>

                <div className="space-y-3.5 lg:col-span-7">
                  <h3 className="font-heading text-base font-bold text-[#1f1d1b]">
                    Criterios de valoración
                  </h3>
                  {evaluationBars.map((bar) => (
                    <div
                      key={bar.label}
                      className="rounded-2xl border border-[#ebe1d0] bg-[#fcf9f2] p-4"
                    >
                      <div className="mb-2 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#1f1d1b]">
                          {bar.label}
                        </span>
                        <span className="text-[#6e6457]">
                          Promedio:{' '}
                          <strong className="text-[#9a3412]">
                            {getScoreLabel(bar.value)}
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="w-9 text-xs font-bold text-[#b4532a]">
                          {bar.value}%
                        </span>
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e9dfce]">
                          <div
                            style={{ width: `${bar.value}%` }}
                            className={`h-full rounded-full bg-linear-to-r ${bar.gradient} transition-all duration-500`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#f0e8da] pt-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="flex flex-col justify-between lg:col-span-3">
                    <div>
                      <Quote className="h-12 w-12 fill-[#dfd3be] text-[#dfd3be]" />
                      <h3 className="mt-4 font-heading text-2xl font-bold leading-snug text-[#1f1d1b]">
                        Lo que dicen tus notas de lectura
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#6e6457]">
                        Tus impresiones guardadas sobre los títulos de tu
                        colección.
                      </p>
                    </div>

                    {reviews.length > 1 && (
                      <div className="mt-6 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => scrollCarousel('left')}
                          aria-label="Anterior reseña"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#dfd3be] bg-[#fcf9f2] text-[#1f1d1b] transition-colors hover:border-[#b4532a] hover:text-[#9a3412] cursor-pointer"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                        <div className="h-0.5 flex-1 bg-[#e6dccb]">
                          <div className="h-full w-1/2 bg-[#1f1d1b]" />
                        </div>
                        <button
                          type="button"
                          onClick={() => scrollCarousel('right')}
                          aria-label="Siguiente reseña"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#dfd3be] bg-[#fcf9f2] text-[#1f1d1b] transition-colors hover:border-[#b4532a] hover:text-[#9a3412] cursor-pointer"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    ref={carouselRef}
                    className="flex gap-5 overflow-x-auto pb-4 lg:col-span-9"
                  >
                    {reviews.length === 0 ? (
                      <div className="flex w-full flex-col items-center justify-center rounded-3xl border border-dashed border-[#dfd3be] bg-[#fcf9f2] px-6 py-12 text-center">
                        <p className="font-heading text-base font-bold text-[#1f1d1b]">
                          Aún no hay tarjetas de reseñas
                        </p>
                        <p className="mt-1 max-w-sm text-xs text-[#6e6457]">
                          Pulsa <strong>“Escribir reseña”</strong> arriba para
                          calificar con estrellas y guardar tu primer comentario
                          en formato tarjeta.
                        </p>
                      </div>
                    ) : (
                      reviews.map((item) => (
                        <div
                          key={item.id}
                          className="flex min-w-[290px] max-w-[330px] shrink-0 flex-col justify-between"
                        >
                          <article className="relative flex flex-1 flex-col justify-between rounded-3xl border border-[#e6dccb] bg-[#fcf9f2] p-6 shadow-xs">
                            <p className="text-sm leading-relaxed text-[#3d3730]">
                              “{item.comment}”
                            </p>

                            <div className="mt-5 flex items-center justify-between border-t border-[#ece2d0] pt-3.5">
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`h-4 w-4 ${
                                      star <= item.rating
                                        ? 'fill-[#4d7c6f] text-[#4d7c6f]'
                                        : 'fill-transparent text-[#d6cbb8]'
                                    }`}
                                  />
                                ))}
                              </div>

                              <button
                                type="button"
                                onClick={() => handleLikeReview(item.id)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#5c5349] transition-colors hover:text-[#b4532a] cursor-pointer"
                              >
                                <ThumbsUp className="h-3.5 w-3.5 text-[#b4532a]" />
                                <span>{item.likes}</span>
                              </button>
                            </div>

                            <div
                              aria-hidden="true"
                              className="absolute -bottom-2 left-8 h-4 w-4 rotate-45 border-b border-r border-[#e6dccb] bg-[#fcf9f2]"
                            />
                          </article>

                          <div className="mt-4 flex items-center justify-between px-2">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3e5d8] text-[#9a3412]">
                                <BookOpen className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="font-heading text-xs font-bold text-[#1f1d1b] line-clamp-1">
                                  {item.bookTitle}
                                </p>
                                <p className="text-[11px] text-[#6e6457]">
                                  {item.author} · {item.createdAt}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteReview(item.id)}
                              aria-label={`Eliminar reseña de ${item.bookTitle}`}
                              className="rounded-full p-1.5 text-[#8c8172] transition-colors hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </section>
    </BookstoreTemplate>
  );
}