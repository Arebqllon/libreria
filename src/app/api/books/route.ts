// src/app/api/books/route.ts
import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Book } from '@/types/bookstore';
import * as booksDataModule from '@/data/booksData';
import { normalizeCatalogBooks } from '@/utils/bookCatalogOverrides';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const TXT_BY_SLUG: Record<string, string> = {
  'huckleberry-finn': 'las_aventuras_de_huckleberry_finn.txt',
  'las-aventuras-de-huckleberry-finn': 'las_aventuras_de_huckleberry_finn.txt',
  'el-hobbit': '53930_El_Hobbit.txt',
  'cuento-de-navidad': 'Charles Dickens, Cuento de Navidad.txt',
  'cumbres-borrascosas': 'Charlotte Brontë Cumbres Borrascosas.txt',
  'guerra-de-los-mundos': 'Herbert George Wells La Guerra de los Mundos.txt',
  'dune': 'i-dune-de-frank-herbert-r1-3.txt',
  'la-historia-interminable': 'La20Interminable20Michael%20Ende.txt',
  'el-retrato-de-dorian-gray': 'Oscar Wilde El Retrato de Dorian Gray.txt',
  'hamlet': 'William Shakespeare Hamlet.txt',
};

function slugify(text: string): string {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function resolveRawBooks(): Array<Book & { gifUrl?: string }> {
  const mod = booksDataModule as Record<string, unknown>;
  const firstArray = Object.values(mod).find((val) => Array.isArray(val));
  return Array.isArray(firstArray)
    ? (firstArray as Array<Book & { gifUrl?: string }>)
    : [];
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  try {
    const txtDir = path.join(process.cwd(), 'public', 'books-txt');
    const gifsDir = path.join(process.cwd(), 'public', 'gifs');

    let availableGifs = new Set<string>();
    try {
      const gifFiles = await fs.readdir(gifsDir);
      availableGifs = new Set(gifFiles);
    } catch {
      availableGifs = new Set();
    }

    const baseBooks = normalizeCatalogBooks<Book & { gifUrl?: string }>(
      resolveRawBooks()
    );

    const payload = await Promise.all(
      baseBooks.map(async (raw, idx) => {
        const record = raw as unknown as Record<string, unknown>;
        const id = String(raw.id ?? idx + 1);
        const title = String(raw.title ?? `Libro ${idx + 1}`);
        const slug = slugify(title) || slugify(id);

        const preferredGif = `${slug}.gif`;
        const gifUrl = availableGifs.has(preferredGif)
          ? `/gifs/${preferredGif}`
          : String(raw.gifUrl ?? '/gifs/espacio-lectura.gif');

        const txtName = TXT_BY_SLUG[slug] ?? TXT_BY_SLUG[slugify(id)];
        let excerpt = String(record.synopsis ?? record.description ?? '');

        if (txtName) {
          try {
            const fullTxt = await fs.readFile(path.join(txtDir, txtName), 'utf8');
            const clean = fullTxt.replace(/\s+/g, ' ').trim();
            if (clean.length > 0) {
              excerpt = clean.slice(0, 420);
            }
          } catch {
            // Si el archivo no existe, conserva la sinopsis
          }
        }

        return {
          id,
          slug,
          title,
          author: String(raw.author ?? 'Autor desconocido'),
          category: String(raw.category ?? 'Clásicos'),
          priceCop: Number(record.price ?? record.priceCop ?? 48000),
          gifUrl,
          excerpt,
          txtFile: txtName ?? null,
        };
      })
    );

    return NextResponse.json(
      { ok: true, count: payload.length, books: payload },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Error al construir el catálogo',
      },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}