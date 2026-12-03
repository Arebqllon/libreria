// src/components/molecules/BookCard.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Heart, ShoppingBag, Star } from 'lucide-react';
import { TiltCard3D } from '@/components/atoms/TiltCard3D';
import { useBookstore } from '@/context/BookstoreContext';

interface BookRecord {
  id: string;
  title: string;
  author: string;
  category?: string;
  price?: number;
  rating?: number;
  pages?: number;
  coverImage?: string;
}

export interface BookCardProps {
  book: unknown;
  isSaved?: boolean;
  onToggleSave?: (bookId: string) => void;
  onAddToCart?: (book: never, options?: { openDrawer?: boolean }) => void;
  onReadOnline?: (book: never) => void;
  onSelectForReading?: (book: never) => void;
}

const CATEGORY_FALLBACK_COVERS: Record<string, string> = {
  Fantasía:
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80',
  'Ciencia Ficción':
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
  Clásicos:
    'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80',
  Ficción:
    'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=900&q=80',
  'Diseño & Arte':
    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80',
};

const DEFAULT_FALLBACK_COVER =
  'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=900&q=80';

function getFallbackForCategory(category?: string): string {
  if (!category) return DEFAULT_FALLBACK_COVER;
  return CATEGORY_FALLBACK_COVERS[category] ?? DEFAULT_FALLBACK_COVER;
}

function isRoomSpaceGif(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes('/gifs/espacio-categorias') ||
    lower.includes('/gifs/espacio-lectura') ||
    lower.includes('/gifs/espacio-redaccion')
  );
}

function pickCover(
  obj: Record<string, unknown>,
  keys: string[]
): string | undefined {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed.length > 0 && !isRoomSpaceGif(trimmed)) {
        return trimmed;
      }
    }
  }
  return undefined;
}

function asBookRecord(value: unknown): BookRecord {
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return {
      id: typeof obj.id === 'string' ? obj.id : String(obj.id ?? ''),
      title: typeof obj.title === 'string' ? obj.title : 'Título sin nombre',
      author: typeof obj.author === 'string' ? obj.author : 'Autoría Clásica',
      category: typeof obj.category === 'string' ? obj.category : undefined,
      price: typeof obj.price === 'number' ? obj.price : undefined,
      rating: typeof obj.rating === 'number' ? obj.rating : undefined,
      pages: typeof obj.pages === 'number' ? obj.pages : undefined,
      coverImage: pickCover(obj, [
        'coverImage',
        'coverUrl',
        'gifUrl',
        'image',
        'imageUrl',
        'thumbnail',
        'poster',
      ]),
    };
  }

  return {
    id: '',
    title: 'Título sin nombre',
    author: 'Autoría Clásica',
  };
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  isSaved = false,
  onToggleSave,
  onAddToCart,
  onReadOnline,
  onSelectForReading,
}) => {
  const { savedBookIds, toggleSavedBook } = useBookstore();
  const data = asBookRecord(book);
  const fallbackSrc = getFallbackForCategory(data.category);
  const [imgSrc, setImgSrc] = useState<string>(data.coverImage || fallbackSrc);

  const isSavedInContext =
    Boolean(data.id) &&
    Array.isArray(savedBookIds) &&
    savedBookIds.map(String).includes(String(data.id));

  const [isRed, setIsRed] = useState<boolean>(isSavedInContext || isSaved);

  useEffect(() => {
    setImgSrc(data.coverImage || fallbackSrc);
  }, [data.coverImage, fallbackSrc]);

  useEffect(() => {
    if (isSavedInContext || isSaved) {
      setIsRed(true);
    }
  }, [isSavedInContext, isSaved]);

  const handleHeartClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    setIsRed((prev) => !prev);

    if (data.id) {
      toggleSavedBook(String(data.id));
      onToggleSave?.(String(data.id));
    }
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth <= 2 || img.naturalHeight <= 2) {
      if (imgSrc !== fallbackSrc) {
        setImgSrc(fallbackSrc);
      }
    }
  };

  const handleImageError = () => {
    if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    }
  };

  const handleReadClick = onSelectForReading ?? onReadOnline;

  const formattedRating =
    typeof data.rating === 'number' && !Number.isNaN(data.rating)
      ? data.rating.toFixed(1)
      : '4.8';
  const pageCount =
    typeof data.pages === 'number' && !Number.isNaN(data.pages)
      ? data.pages
      : 180;
  const priceValue =
    typeof data.price === 'number' && !Number.isNaN(data.price)
      ? data.price
      : 48000;
  const formattedPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(priceValue);

  return (
    <div className="relative h-full">
      <TiltCard3D>
        <article className="group flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#e6dccb] bg-[#fffdf9] shadow-xs transition-all duration-300 hover:border-[#b4532a] hover:shadow-xl hover:shadow-[#b4532a]/15">
          <div>
            <div className="relative h-56 w-full overflow-hidden bg-[#f3ece0]">
              <img
                src={imgSrc}
                alt={data.title}
                loading="lazy"
                onLoad={handleImageLoad}
                onError={handleImageError}
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
              />

              {data.category && (
                <span className="absolute left-3 top-3 z-20 rounded-full border border-[#e6dccb] bg-[#fcf9f2]/95 px-3 py-1 text-[11px] font-semibold text-[#5c5349]">
                  {data.category}
                </span>
              )}
            </div>

            <div className="p-5">
              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-[#9a3412]">
                  <Star className="h-3.5 w-3.5 fill-[#b4532a] text-[#b4532a]" />
                  {formattedRating} · {pageCount} págs.
                </span>
                <span className="font-heading text-sm font-bold text-[#1f1d1b]">
                  {formattedPrice}
                </span>
              </div>

              <h3 className="font-heading text-base font-bold text-[#1f1d1b] line-clamp-1">
                {data.title}
              </h3>
              <p className="mt-0.5 text-xs text-[#6e6457] line-clamp-1">
                {data.author}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-[#f0e8da] px-5 py-3.5">
            {handleReadClick ? (
              <button
                type="button"
                onClick={() => handleReadClick(book as never)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#e2d7c3] bg-[#fcf9f2] px-3 py-2 text-xs font-semibold text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#9a3412] cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Leer</span>
              </button>
            ) : (
              <Link
                href="/lectura-online"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#e2d7c3] bg-[#fcf9f2] px-3 py-2 text-xs font-semibold text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#9a3412]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Leer</span>
              </Link>
            )}

            {onAddToCart && (
              <button
                type="button"
                onClick={() =>
                  onAddToCart(book as never, { openDrawer: false } as never)
                }
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#b4532a] px-3 py-2 text-xs font-semibold text-[#fffdf9] transition-colors hover:bg-[#9a3412] cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Añadir</span>
              </button>
            )}
          </div>
        </article>
      </TiltCard3D>

      <button
        type="button"
        onClick={handleHeartClick}
        aria-pressed={isRed}
        aria-label={
          isRed
            ? `Quitar ${data.title} de Mi Lista`
            : `Guardar ${data.title} en Mi Lista`
        }
        style={{
          backgroundColor: 'transparent',
          border: 'none',
          padding: 4,
        }}
        className="absolute right-3 top-3 z-50 inline-flex items-center justify-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)] transition-transform duration-150 active:scale-90 cursor-pointer"
      >
        <Heart
          size={24}
          color={isRed ? '#ef4444' : '#ffffff'}
          fill={isRed ? '#ef4444' : 'transparent'}
          strokeWidth={2.2}
        />
      </button>
    </div>
  );
};

export default BookCard;