// src/components/molecules/BookFavoriteCard.tsx
'use client';

import React from 'react';
import Image from 'next/image';
import { BookOpen, ShoppingBag } from 'lucide-react';
import { Book } from '@/types/bookstore';
import { HeartFavoriteButton } from '@/components/atoms/HeartFavoriteButton';

export interface BookFavoriteCardProps {
  book: Book;
  isFavorite: boolean;
  onToggleFavorite: (bookId: string) => void;
  onReadBook?: (book: Book) => void;
  onAddToCart?: (book: Book) => void;
}

export const BookFavoriteCard: React.FC<BookFavoriteCardProps> = ({
  book,
  isFavorite,
  onToggleFavorite,
  onReadBook,
  onAddToCart,
}) => {
  const isGif =
    book.gifUrl.toLowerCase().includes('.gif') ||
    book.gifUrl.includes('giphy.com');

  const handleHeartClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleFavorite(book.id);
  };

  return (
    <article className="group flex flex-col justify-between rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-4 shadow-xs transition-shadow hover:shadow-md">
      <div>
        <div className="relative mb-4 aspect-3/4 w-full overflow-hidden rounded-2xl bg-[#f5efe2]">
          <Image
            src={book.gifUrl || '/gifs/espacio-lectura.gif'}
            alt={book.title}
            fill
            unoptimized={isGif}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <HeartFavoriteButton
            isFavorite={isFavorite}
            bookTitle={book.title}
            onToggle={handleHeartClick}
            className="absolute top-3 right-3 z-10"
          />
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#b4532a]">
          {book.category}
        </p>
        <h3 className="mt-1 line-clamp-1 font-heading text-base font-bold text-[#1f1d1b]">
          {book.title}
        </h3>
        <p className="line-clamp-1 text-xs text-[#6e6457]">{book.author}</p>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5c5349]">
          {book.synopsis}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#efe7d8] pt-3">
        <span className="font-heading text-sm font-bold text-[#1f1d1b]">
          ${book.price.toLocaleString('es-CO')}
        </span>

        <div className="flex items-center gap-1.5">
          {onReadBook && (
            <button
              type="button"
              onClick={() => onReadBook(book)}
              className="inline-flex items-center gap-1 rounded-full border border-[#e2d7c3] bg-[#fcf9f2] px-3 py-1.5 text-xs font-semibold text-[#1f1d1b] transition-colors hover:border-[#b4532a] hover:text-[#b4532a] cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Leer</span>
            </button>
          )}
          {onAddToCart && (
            <button
              type="button"
              onClick={() => onAddToCart(book)}
              className="inline-flex items-center gap-1 rounded-full bg-[#b4532a] px-3 py-1.5 text-xs font-semibold text-[#fffdf9] transition-colors hover:bg-[#9a3412] cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Añadir</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};