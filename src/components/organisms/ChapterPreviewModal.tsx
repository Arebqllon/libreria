'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Lock, ShoppingBag, X } from 'lucide-react';
import { Book } from '@/types/book';
import { Button } from '@/components/atoms/Button';
import { Badge } from '@/components/atoms/Badge';

interface ChapterPreviewModalProps {
  book: Book | null;
  onClose: () => void;
  onAddToCart: (book: Book) => void;
}

export const ChapterPreviewModal: React.FC<ChapterPreviewModalProps> = ({
  book,
  onClose,
  onAddToCart,
}) => {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  if (!book) return null;

  const currentChapter = book.chapters[activeChapterIdx] ?? book.chapters[0];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          className="relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-[2rem] border border-white bg-[#fdfbf7] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200/70 bg-white/80 px-6 py-4 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundColor: book.coverColor }}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-900"
              >
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-slate-900">
                  {book.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {book.author} · {book.freeChaptersCount} de {book.totalChapters}{' '}
                  capítulos gratuitos
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar lector"
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Selector de Capítulos */}
          <div className="flex gap-2 overflow-x-auto border-b border-slate-200/60 bg-violet-50/40 px-6 py-3">
            {book.chapters.map((chapter, idx) => (
              <button
                key={chapter.number}
                type="button"
                onClick={() => setActiveChapterIdx(idx)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  activeChapterIdx === idx
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 hover:bg-violet-100/70'
                }`}
              >
                {!chapter.isFree && <Lock className="h-3 w-3 text-pink-500" />}
                Cap. {chapter.number}
              </button>
            ))}
          </div>

          {/* Contenido de Lectura */}
          <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-12">
            <Badge variant={currentChapter.isFree ? 'blue' : 'pink'} className="mb-3">
              {currentChapter.isFree ? 'Vista Previa Gratuita' : 'Contenido Exclusivo'}
            </Badge>

            <h4 className="font-heading text-2xl font-bold text-slate-900">
              {currentChapter.title}
            </h4>

            {currentChapter.isFree ? (
              <p className="mt-5 font-body text-base leading-8 text-slate-700">
                {currentChapter.content}
              </p>
            ) : (
              <div className="mt-6 rounded-3xl border border-pink-200/80 bg-gradient-to-br from-pink-50 via-violet-50 to-sky-50 p-6 text-center">
                <Lock className="mx-auto h-8 w-8 text-violet-600" />
                <p className="mt-3 font-heading text-lg font-bold text-slate-900">
                  Continúa leyendo la historia completa
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {currentChapter.content}
                </p>
                <Button
                  variant="primary"
                  className="mt-5"
                  onClick={() => {
                    onAddToCart(book);
                    onClose();
                  }}
                >
                  <ShoppingBag className="h-4 w-4" />
                  Agregar libro al carrito
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};