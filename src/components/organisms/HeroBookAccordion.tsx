// src/components/organisms/HeroAccordionBackdrop.tsx
'use client';

import React, { useMemo, useState } from 'react';
import { Book } from '@/types/bookstore';
import { useBookstore } from '@/context/BookstoreContext';
import { AccordionBookStrip } from '@/components/molecules/AccordionBookStrip';

const SPINE_ACCENTS = [
  'bg-[#b4532a]',
  'bg-[#2f5e52]',
  'bg-[#9a3412]',
  'bg-[#7c6a53]',
  'bg-[#3b6e60]',
  'bg-[#c26a43]',
] as const;

export const HeroAccordionBackdrop: React.FC = () => {
  const { books, setActiveReadingBook, activeReadingBook } = useBookstore();

  const accordionBooks = useMemo(() => {
    return (Array.isArray(books) ? books : [])
      .filter(
        (item) =>
          !(
            item.title.trim().toLowerCase() === 'meditations' &&
            item.author.trim().toLowerCase().includes('marcus aurelius')
          )
      )
      .slice(0, 6);
  }, [books]);

  const [expandedId, setExpandedId] = useState<string | null>(
    () => accordionBooks[0]?.id ?? null
  );

  const handleSelectBook = (book: Book) => {
    setExpandedId(book.id);
    setActiveReadingBook(book);
  };

  return (
    <div
      aria-label="Acordeón de libros de fondo"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div className="pointer-events-auto flex h-full w-full gap-2.5 p-3 opacity-80 sm:gap-3 sm:p-4">
        {accordionBooks.map((book, index) => (
          <AccordionBookStrip
            key={book.id}
            book={book}
            isExpanded={
              expandedId === book.id || activeReadingBook?.id === book.id
            }
            onHoverStart={() => setExpandedId(book.id)}
            onSelectBook={handleSelectBook}
            spineColor={SPINE_ACCENTS[index % SPINE_ACCENTS.length]}
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#fffdf9]/82 via-[#fffdf9]/65 to-[#fffdf9]/55"
      />
    </div>
  );
};

export default HeroAccordionBackdrop;