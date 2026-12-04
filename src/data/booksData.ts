// src/data/booksData.ts
import { Book } from '@/types/bookstore';

export const STORE_MEDIA = {
  heroReadingGif: '/gifs/espacio-lectura.gif',
};

export interface ExtendedBookData extends Book {
  rating: number;
  pages: number;
  coverImage: string;
  openPages?: unknown;
  coverTone: string;
  spineTone: string;
  synopsis: string;
}

export const INITIAL_BOOKS: ExtendedBookData[] = [
  {
    id: 'fantasia-juego-de-tronos',
    title: 'Juego de tronos',
    author: 'George R.R. Martin',
    category: 'Fantasía',
    price: 54000,
    digitalPrice: 27000,
    totalChapters: 1,
    coverColor: '#7c2d12',
    rating: 4.9,
    pages: 694,
    coverImage: '/images/portadas/juego-de-tronos.jpg',
    gifUrl: '/gifs/espacio-lectura.gif',
    synopsis:
      'Las casas nobles de Poniente disputan el Trono de Hierro mientras antiguas amenazas regresan más allá del Muro.',
    coverTone: '#7c2d12',
    spineTone: '#4a1908',
    chapters: [
      {
        id: 'juego-de-tronos-cap-1',
        number: 1,
        title: 'Prólogo · Más Allá del Muro',
        gifUrl: '/gifs/espacio-lectura.gif',
        isFree: true,
        isPremium: false,
        content: [
          'Edición digital y física de Juego de tronos por George R.R. Martin en el catálogo de Fantasía.',
        ],
      },
    ],
  },
  {
    id: 'ciencia-ficcion-teoria-de-kim',
    title: 'La teoría de Kim',
    author: 'Jay Sandoval',
    category: 'Ciencia Ficción',
    price: 46000,
    digitalPrice: 23000,
    totalChapters: 1,
    coverColor: '#1b5e5a',
    rating: 4.8,
    pages: 268,
    coverImage: '/images/portadas/la-teoria-de-kim.jpg',
    gifUrl: '/gifs/espacio-lectura.gif',
    synopsis:
      'Relato de ciencia ficción centrado en una hipótesis científica que transforma la percepción del tiempo y la memoria.',
    coverTone: '#1b5e5a',
    spineTone: '#123f3c',
    chapters: [
      {
        id: 'teoria-de-kim-cap-1',
        number: 1,
        title: 'Capítulo I · La Hipótesis',
        gifUrl: '/gifs/espacio-lectura.gif',
        isFree: true,
        isPremium: false,
        content: [
          'Edición digital y física de La teoría de Kim por Jay Sandoval en el catálogo de Ciencia Ficción.',
        ],
      },
    ],
  },
  {
    id: 'clasicos-don-quijote',
    title: 'Don Quijote de la Mancha',
    author: 'Miguel de Cervantes',
    category: 'Clásicos',
    price: 52000,
    digitalPrice: 26000,
    totalChapters: 1,
    coverColor: '#b4532a',
    rating: 4.9,
    pages: 863,
    coverImage: '/images/portadas/don-quijote.jpg',
    gifUrl: '/gifs/espacio-lectura.gif',
    synopsis:
      'Las andanzas del ingenioso hidalgo don Quijote y su escudero Sancho Panza por los caminos de La Mancha.',
    coverTone: '#b4532a',
    spineTone: '#6e2f14',
    chapters: [
      {
        id: 'don-quijote-cap-1',
        number: 1,
        title: 'Capítulo I · El Hidalgo de La Mancha',
        gifUrl: '/gifs/espacio-lectura.gif',
        isFree: true,
        isPremium: false,
        content: [
          'Edición digital y física de Don Quijote de la Mancha por Miguel de Cervantes en el catálogo de Clásicos.',
        ],
      },
    ],
  },
  {
    id: 'ficcion-la-ciudad-y-la-ciudad',
    title: 'La ciudad y la ciudad',
    author: 'China Miéville',
    category: 'Ficción',
    price: 49000,
    digitalPrice: 24500,
    totalChapters: 1,
    coverColor: '#6b4f3a',
    rating: 4.8,
    pages: 312,
    coverImage: '/images/portadas/la-ciudad-y-la-ciudad.jpg',
    gifUrl: '/gifs/espacio-lectura.gif',
    synopsis:
      'Una investigación detectivesca en dos ciudades superpuestas en el mismo espacio físico que sus habitantes aprenden a ignorar.',
    coverTone: '#6b4f3a',
    spineTone: '#422f20',
    chapters: [
      {
        id: 'ciudad-y-ciudad-cap-1',
        number: 1,
        title: 'Capítulo I · Desatención Deliberada',
        gifUrl: '/gifs/espacio-lectura.gif',
        isFree: true,
        isPremium: false,
        content: [
          'Edición digital y física de La ciudad y la ciudad por China Miéville en el catálogo de Ficción.',
        ],
      },
    ],
  },
  {
    id: 'diseno-color-en-el-arte-y-el-diseno',
    title: 'Color en el Arte y el Diseño',
    author: 'Laura Perryman',
    category: 'Diseño & Arte',
    price: 64000,
    digitalPrice: 32000,
    totalChapters: 1,
    coverColor: '#9a3412',
    rating: 4.9,
    pages: 210,
    coverImage: '/images/portadas/color-arte-diseno.jpg',
    gifUrl: '/gifs/espacio-lectura.gif',
    synopsis:
      'Guía visual sobre teoría cromática, contrastes, armonías y aplicación práctica del color en artes visuales y diseño.',
    coverTone: '#9a3412',
    spineTone: '#5c1d07',
    chapters: [
      {
        id: 'color-arte-diseno-cap-1',
        number: 1,
        title: 'Capítulo I · Teoría y Paleta',
        gifUrl: '/gifs/espacio-lectura.gif',
        isFree: true,
        isPremium: false,
        content: [
          'Edición digital y física de Color en el Arte y el Diseño por Laura Perryman en el catálogo de Diseño & Arte.',
        ],
      },
    ],
  },
  {
    id: 'clasicos-orgullo-y-prejuicio',
    title: 'Orgullo y prejuicio',
    author: 'Jane Austen',
    category: 'Clásicos',
    price: 45000,
    digitalPrice: 22500,
    totalChapters: 1,
    coverColor: '#2f5e52',
    rating: 4.9,
    pages: 279,
    coverImage: '/images/portadas/orgullo-y-prejuicio.jpg',
    gifUrl: '/gifs/espacio-lectura.gif',
    synopsis:
      'La relación entre Elizabeth Bennet y Fitzwilliam Darcy entre malentendidos sociales, orgullo y segundas impresiones.',
    coverTone: '#2f5e52',
    spineTone: '#1b3830',
    chapters: [
      {
        id: 'orgullo-y-prejuicio-cap-1',
        number: 1,
        title: 'Capítulo I · Longbourn',
        gifUrl: '/gifs/espacio-lectura.gif',
        isFree: true,
        isPremium: false,
        content: [
          'Edición digital y física de Orgullo y prejuicio por Jane Austen en el catálogo de Clásicos.',
        ],
      },
    ],
  },
];