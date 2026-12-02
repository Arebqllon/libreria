// src/utils/bookCatalogOverrides.ts
import { Book } from '@/types/bookstore';

interface ManualCoverOverride {
  title: string;
  author: string;
}

const COVER_OVERRIDES_BY_URL: Record<string, ManualCoverOverride> = {
  'https://covers.openlibrary.org/b/id/8231856-L.jpg': {
    title: 'Their Eyes Were Watching God',
    author: 'Zora Neale Hurston',
  },
  'https://covers.openlibrary.org/b/id/8406786-L.jpg': {
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
  },
  'https://covers.openlibrary.org/b/id/8739161-L.jpg': {
    title: 'Fantastic Mr. Fox',
    author: 'Roald Dahl',
  },
  'https://covers.openlibrary.org/b/id/12818862-L.jpg': {
    title: 'Wuthering Heights',
    author: 'Emily Brontë',
  },
  'https://covers.openlibrary.org/b/id/8226125-L.jpg': {
    title: 'Приключения Гекльберри Финна',
    author: 'Mark Twain',
  },
};

export function isExcludedMeditationsBook(book: Partial<Book>): boolean {
  const title = (book.title ?? '').trim().toLowerCase();
  const author = (book.author ?? '').trim().toLowerCase();
  return title === 'meditations' && author.includes('marcus aurelius');
}

export function applyManualBookNames<T extends Book & { gifUrl?: string }>(
  book: T
): T {
  const coverUrl = typeof book.gifUrl === 'string' ? book.gifUrl.trim() : '';
  const override = COVER_OVERRIDES_BY_URL[coverUrl];
  if (!override) return book;

  return {
    ...book,
    title: override.title,
    author: override.author,
  };
}

export function normalizeCatalogBooks<T extends Book & { gifUrl?: string }>(
  books: unknown
): T[] {
  if (!Array.isArray(books)) return [];
  return books
    .filter((book): book is T => Boolean(book) && typeof book === 'object')
    .filter((book) => !isExcludedMeditationsBook(book))
    .map((book) => applyManualBookNames(book));
}