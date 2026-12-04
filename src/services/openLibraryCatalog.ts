// src/services/openLibraryCatalog.ts
import { Book, Chapter } from '@/types/bookstore';

export interface CatalogBook extends Book {
  openLibraryKey?: string;
  gutenbergId?: number;
  textUrl?: string;
}

const DEFAULT_CHAPTERS: Chapter[] = [
  {
    id: 'default-cap-1',
    number: 1,
    title: 'Apertura del umbral',
    isFree: true,
    isPremium: false,
    content: [
      'En el silencio de la tarde, las páginas guardan el pulso de quienes caminaron estas líneas antes que nosotros.',
      'Cada capítulo abre una habitación distinta donde el tiempo se detiene para escuchar con calma.',
    ],
  },
];

const COVER_PALETTE = [
  '#7c2d12',
  '#1b5e5a',
  '#b4532a',
  '#6b4f3a',
  '#9a3412',
  '#2f5e52',
];

export const FALLBACK_SUBJECT_BOOKS: CatalogBook[] = [
  {
    id: 'das-schloss-kafka',
    title: 'Das Schloß',
    author: 'Franz Kafka',
    category: 'Ficción',
    price: 54000,
    digitalPrice: 27000,
    totalChapters: DEFAULT_CHAPTERS.length,
    coverColor: COVER_PALETTE[0],
    gifUrl: 'https://covers.openlibrary.org/b/id/8231856-L.jpg',
    synopsis:
      'K. llega a una aldea nevada bajo el dominio de un castillo inaccesible y enfrenta laberintos administrativos y existenciales.',
    chapters: DEFAULT_CHAPTERS,
  },
  {
    id: 'la-iliada-homero',
    title: 'La Ilíada',
    author: 'Homero',
    category: 'Clásicos',
    price: 48000,
    digitalPrice: 24000,
    totalChapters: DEFAULT_CHAPTERS.length,
    coverColor: COVER_PALETTE[1],
    gifUrl: 'https://covers.openlibrary.org/b/id/8406786-L.jpg',
    synopsis:
      'La cólera de Aquiles y el destino de los héroes ante las murallas de Troya en una edición clásica.',
    chapters: DEFAULT_CHAPTERS,
  },
  {
    id: 'cien-anos-de-soledad',
    title: 'Cien años de soledad',
    author: 'Gabriel García Márquez',
    category: 'Ficción',
    price: 62000,
    digitalPrice: 31000,
    totalChapters: DEFAULT_CHAPTERS.length,
    coverColor: COVER_PALETTE[2],
    gifUrl: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    synopsis:
      'La saga de la familia Buendía en Macondo entre memorias, prodigios y ciclos del tiempo.',
    chapters: DEFAULT_CHAPTERS,
  },
  {
    id: 'la-historia-interminable',
    title: 'La historia interminable',
    author: 'Michael Ende',
    category: 'Fantasía',
    price: 56000,
    digitalPrice: 28000,
    totalChapters: DEFAULT_CHAPTERS.length,
    coverColor: COVER_PALETTE[3],
    gifUrl: 'https://covers.openlibrary.org/b/id/10523345-L.jpg',
    synopsis:
      'Un libro dentro de otro libro que invita a cruzar hacia Fantasía y salvar su reino de la Nada.',
    chapters: DEFAULT_CHAPTERS,
  },
  {
    id: 'pride-and-prejudice',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    category: 'Clásicos',
    price: 52000,
    digitalPrice: 26000,
    totalChapters: DEFAULT_CHAPTERS.length,
    coverColor: COVER_PALETTE[4],
    gifUrl: 'https://covers.openlibrary.org/b/id/12818862-L.jpg',
    synopsis:
      'Elizabeth Bennet y Fitzwilliam Darcy en una comedia de costumbres sobre el orgullo y las primeras impresiones.',
    chapters: DEFAULT_CHAPTERS,
  },
  {
    id: 'alicia-pais-maravillas',
    title: 'Alicia en el País de las Maravillas',
    author: 'Lewis Carroll',
    category: 'Fantasía',
    price: 42000,
    digitalPrice: 21000,
    totalChapters: DEFAULT_CHAPTERS.length,
    coverColor: COVER_PALETTE[5],
    gifUrl: 'https://covers.openlibrary.org/b/id/8226125-L.jpg',
    synopsis:
      'La caída por la madriguera hacia un mundo de lógica invertida, naipes vivos y acertijos.',
    chapters: DEFAULT_CHAPTERS,
  },
];

function isExcludedTitle(title?: string, author?: string): boolean {
  const cleanTitle = (title ?? '').trim().toLowerCase();
  const cleanAuthor = (author ?? '').trim().toLowerCase();
  return cleanTitle === 'meditations' && cleanAuthor.includes('marcus aurelius');
}

function buildCoverUrlFromId(coverId?: number | null): string | null {
  if (!coverId || typeof coverId !== 'number' || coverId <= 0) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
}

async function resolveCoverViaSearch(
  title: string,
  author: string,
  signal?: AbortSignal
): Promise<string | null> {
  try {
    const query = encodeURIComponent(`${title} ${author}`.trim());
    const res = await fetch(
      `https://openlibrary.org/search.json?q=${query}&limit=1&fields=cover_i`,
      { signal }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      docs?: Array<{ cover_i?: number }>;
    };
    const coverId = data.docs?.[0]?.cover_i;
    return buildCoverUrlFromId(coverId);
  } catch {
    return null;
  }
}

export async function fetchOpenLibrarySubjectCatalog(
  signal?: AbortSignal
): Promise<CatalogBook[]> {
  try {
    const response = await fetch(
      'https://openlibrary.org/subjects/fiction.json?limit=12',
      { signal }
    );
    if (!response.ok) {
      return FALLBACK_SUBJECT_BOOKS;
    }

    const data = (await response.json()) as {
      works?: Array<{
        key?: string;
        title?: string;
        cover_id?: number;
        authors?: Array<{ name?: string }>;
      }>;
    };

    const works = Array.isArray(data.works) ? data.works : [];

    const apiBooks: CatalogBook[] = await Promise.all(
      works
        .map((work, idx) => ({ work, idx }))
        .filter(({ work }) => {
          const title = (work.title ?? '').trim();
          const author = work.authors?.[0]?.name?.trim() || 'Autoría Universal';
          return Boolean(title) && !isExcludedTitle(title, author);
        })
        .slice(0, 8)
        .map(async ({ work, idx }) => {
          const title = (work.title ?? '').trim();
          const author =
            work.authors?.[0]?.name?.trim() || 'Autoría Universal';
          const directCover = buildCoverUrlFromId(work.cover_id);
          const searchedCover =
            directCover ?? (await resolveCoverViaSearch(title, author, signal));
          const fallbackCover =
            FALLBACK_SUBJECT_BOOKS[idx % FALLBACK_SUBJECT_BOOKS.length]
              ?.gifUrl ?? 'https://covers.openlibrary.org/b/id/8231856-L.jpg';

          return {
            id: work.key ? work.key.replace(/\W+/g, '-') : `ol-book-${idx}`,
            openLibraryKey: work.key,
            title,
            author,
            category:
              idx % 3 === 0
                ? 'Clásicos'
                : idx % 2 === 0
                  ? 'Fantasía'
                  : 'Ficción',
            price: 48000 + idx * 2000,
            digitalPrice: 24000 + idx * 1000,
            totalChapters: DEFAULT_CHAPTERS.length,
            coverColor: COVER_PALETTE[idx % COVER_PALETTE.length],
            gifUrl: searchedCover ?? fallbackCover,
            synopsis: `Edición de "${title}" curada para el catálogo de CasaLectora.`,
            chapters: DEFAULT_CHAPTERS,
          };
        })
    );

    const combined = [...FALLBACK_SUBJECT_BOOKS, ...apiBooks];
    const uniqueByTitle = combined.filter(
      (item, index, arr) =>
        !isExcludedTitle(item.title, item.author) &&
        arr.findIndex(
          (other) => other.title.toLowerCase() === item.title.toLowerCase()
        ) === index
    );

    return uniqueByTitle.length > 0 ? uniqueByTitle : FALLBACK_SUBJECT_BOOKS;
  } catch {
    return FALLBACK_SUBJECT_BOOKS;
  }
}

const gutenbergCache = new Map<
  string,
  { gutenbergId?: number; textUrl?: string } | null
>();

export async function resolveGutenbergSource(
  title: string,
  author?: string,
  signal?: AbortSignal
): Promise<{ gutenbergId?: number; textUrl?: string } | null> {
  const key = `${title.toLowerCase().trim()}::${(author ?? '')
    .toLowerCase()
    .trim()}`;
  if (gutenbergCache.has(key)) {
    return gutenbergCache.get(key) ?? null;
  }

  try {
    const query = encodeURIComponent(`${title} ${author ?? ''}`.trim());
    const res = await fetch(`https://gutendex.com/books?search=${query}`, {
      signal,
    });
    if (!res.ok) {
      gutenbergCache.set(key, null);
      return null;
    }

    const data = (await res.json()) as {
      results?: Array<{
        id?: number;
        title?: string;
        formats?: Record<string, string>;
      }>;
    };

    const first = Array.isArray(data.results) ? data.results[0] : null;
    if (!first?.id) {
      gutenbergCache.set(key, null);
      return null;
    }

    const formats = first.formats ?? {};
    const plainEntry = Object.entries(formats).find(
      ([mime, url]) =>
        mime.startsWith('text/plain') &&
        typeof url === 'string' &&
        !url.endsWith('.zip')
    );

    const resolved = {
      gutenbergId: first.id,
      textUrl:
        plainEntry?.[1] ??
        `https://www.gutenberg.org/cache/epub/${first.id}/pg${first.id}.txt`,
    };

    gutenbergCache.set(key, resolved);
    return resolved;
  } catch {
    return null;
  }
}