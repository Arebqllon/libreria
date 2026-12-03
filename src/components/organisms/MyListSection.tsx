// src/components/molecules/BookCard.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, ShoppingBag, Star } from 'lucide-react';
import { Book } from '@/types/bookstore';
import { useBookstore } from '@/context/BookstoreContext';
import { HeartFavoriteButton } from '@/components/atoms/HeartFavoriteButton';
import { Button } from '@/components/atoms/Button';

export interface BookCardProps {
  book: Book & { gifUrl?: string };
  onAddToCart?: (book: Book) => void;
  onSelectForReading?: (book: Book) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (bookId: string) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  onAddToCart,
  onSelectForReading,
  isFavorite: controlledFavorite,
  onToggleFavorite: controlledToggleFavorite,
}) => {
  const {
    isBookSaved,
    toggleSavedBook,
    addToCart: contextAddToCart,
    setActiveReadingBook,
  } = useBookstore();

  const favoriteState =
    typeof controlledFavorite === 'boolean'
      ? controlledFavorite
      : isBookSaved(book.id);

  const handleToggleHeart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (controlledToggleFavorite) {
      controlledToggleFavorite(book.id);
    } else {
      toggleSavedBook(book.id);
    }
  };

  const handleAdd = () => {
    if (onAddToCart) {
      onAddToCart(book);
    } else {
      contextAddToCart(book, { format: 'physical', openDrawer: true });
    }
  };

  const handleRead = () => {
    if (onSelectForReading) {
      onSelectForReading(book);
    } else {
      setActiveReadingBook(book);
    }
  };

  const mediaSrc = book.gifUrl || book.coverImage || '/gifs/espacio-lectura.gif';
  const isGif =
    mediaSrc.toLowerCase().includes('.gif') || mediaSrc.includes('giphy.com');

  return (
    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#b4532a]/60 hover:shadow-lg">
      <div>
        <div className="relative mb-4 aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#f5efe2]">
          <img
            src={mediaSrc}
            alt={book.title}
            loading="lazy"
            decoding={isGif ? 'sync' : 'async'}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />

          <HeartFavoriteButton
            isFavorite={favoriteState}
            bookTitle={book.title}
            onToggle={handleToggleHeart}
            className="absolute top-3 right-3 z-10"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#b4532a]">
            {book.category || 'Ficción'}
          </span>
          {typeof book.rating === 'number' && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5c5349]">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {book.rating.toFixed(1)}
            </span>
          )}
        </div>

        <h3 className="mt-1.5 line-clamp-1 font-heading text-lg font-bold text-[#1f1d1b]">
          {book.title}
        </h3>
        <p className="line-clamp-1 text-xs font-medium text-[#6e6457]">
          {book.author}
        </p>
        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#5c5349]">
          {book.synopsis}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#efe7d8] pt-4">
        <span className="font-heading text-base font-bold text-[#1f1d1b]">
          ${book.price.toLocaleString('es-CO')}
        </span>

        <div className="flex items-center gap-2">
          <Link href="/lectura-online" onClick={handleRead}>
            <Button variant="secondary" size="sm">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Leer</span>
            </Button>
          </Link>
          <Button variant="primary" size="sm" onClick={handleAdd}>
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Añadir</span>
          </Button>
        </div>
      </div>
    </article>
  );
};

export default BookCard;