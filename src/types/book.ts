export type BookCategory =
  | 'Todos'
  | 'Ficción'
  | 'Fantasía'
  | 'Clásicos'
  | 'Diseño & Arte'
  | 'Ciencia Ficción';

export interface ChapterPreview {
  number: number;
  title: string;
  content: string;
  isFree: boolean;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  price: number;
  category: Exclude<BookCategory, 'Todos'>;
  rating: number;
  pages: number;
  coverColor: string;
  spineColor: string;
  accentColor: string;
  synopsis: string;
  badge?: string;
  totalChapters: number;
  freeChaptersCount: number;
  chapters: ChapterPreview[];
}

export interface CartItem {
  book: Book;
  quantity: number;
}