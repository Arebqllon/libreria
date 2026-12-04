export type PurchaseFormat = 'physical' | 'online';

export type BookCategory =
  | 'Fantasía'
  | 'Ciencia Ficción'
  | 'Clásicos'
  | 'Ficción'
  | 'Diseño & Arte'
  | string;

export interface Chapter {
  id?: string;
  number: number;
  title: string;
  gifUrl?: string;
  isFree?: boolean;
  isPremium?: boolean;
  content: string[] | string;
}

export interface Book {
  totalChapters: number;
  coverColor: string;
  id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  digitalPrice?: number;
  rating?: number;
  pages?: number;
  gifUrl: string;
  coverImage?: string;
  coverTone?: string;
  spineTone?: string;
  synopsis: string;
  chapters: Chapter[];
}

export interface CartItem {
  book: Book;
  quantity: number;
  format?: PurchaseFormat;
  unlocksReading?: boolean;
}