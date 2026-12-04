'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Lock, ShoppingBag, X } from 'lucide-react';
import { Book } from '@/types/bookstore';
import { Button } from '@/components/atoms/Button';
import { Badge } from '@/components/atoms/Badge';

interface ChapterPreviewModalProps {
  book: Book | null;
  onClose: () => void;
  onAddToCart?: (book: Book) => void;
}

export const ChapterPreviewModal: React.FC<ChapterPreviewModalProps> = ({
  book,
  onClose,
  onAddToCart,
}) => {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  useEffect(() => {
    setActiveChapterIdx(0);
  }, [book?.id]);

  if (!book) return null;

  const chapters = Array.isArray(book.chapters) ? book.chapters : [];
  const currentChapter = chapters[activeChapterIdx] ?? chapters[0];
  const freeCount = chapters.filter((c) => c.isFree).length;
  const totalCount = book.totalChapters ?? chapters.length;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#1f1d1b]/40 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 14 }}
          className="relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#e6dccb] bg-[#fbf8f2] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#e6dccb] bg-[#fffdf9] px-6 py-4">
            <div className="flex items-center gap-3">
              <div
                style={{
                  backgroundColor: book.coverColor || '#ead6c3',
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#1f1d1b]"
              >
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-[#1f1d1b]">
                  {book.title}
                </h3>
                <p className="text-xs text-[#5c5349]">
                  {book.author} · {freeCount} de {totalCount} capítulos
                  gratuitos
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar lector"
              className="cursor-pointer rounded-full p-2 text-[#5c5349] hover:bg-[#f4ede0] hover:text-[#1f1d1b]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {chapters.length > 0 && (
            <div className="flex gap-2 overflow-x-auto border-b border-[#e6dccb] bg-[#f6f0e4] px-6 py-3">
              {chapters.map((chapter, idx) => (
                <button
                  key={chapter.number ?? idx}
                  type="button"
                  onClick={() => setActiveChapterIdx(idx)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    activeChapterIdx === idx
                      ? 'bg-[#b4532a] text-[#fffdf9]'
                      : 'bg-[#fffdf9] text-[#5c5349] hover:text-[#1f1d1b]'
                  }`}
                >
                  {!chapter.isFree && (
                    <Lock className="h-3 w-3 text-[#9a3412]" />
                  )}
                  Cap. {chapter.number ?? idx + 1}
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-12">
            {currentChapter ? (
              <>
                <Badge
                  variant={currentChapter.isFree ? 'sage' : 'terracotta'}
                  className="mb-3"
                >
                  {currentChapter.isFree
                    ? 'Vista Previa Gratuita'
                    : 'Contenido Exclusivo'}
                </Badge>

                <h4 className="font-heading text-2xl font-bold text-[#1f1d1b]">
                  {currentChapter.title}
                </h4>

                {currentChapter.isFree ? (
                  <p className="mt-5 font-body text-base leading-8 text-[#36322e]">
                    {currentChapter.content}
                  </p>
                ) : (
                  <div className="mt-6 rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-6 text-center">
                    <Lock className="mx-auto h-8 w-8 text-[#b4532a]" />
                    <p className="mt-3 font-heading text-lg font-bold text-[#1f1d1b]">
                      Continúa leyendo la historia completa
                    </p>
                    <p className="mt-1 text-sm text-[#5c5349]">
                      {currentChapter.content}
                    </p>
                    {onAddToCart && (
                      <Button
                        variant="terracotta"
                        className="mt-5"
                        onClick={() => {
                          onAddToCart(book);
                          onClose();
                        }}
                      >
                        <ShoppingBag className="h-4 w-4" />
                        Agregar libro al carrito
                      </Button>
                    )}
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-[#5c5349]">
                {book.synopsis ||
                  'Selecciona un capítulo para comenzar la lectura.'}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};