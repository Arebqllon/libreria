// src/app/api/reader-books/route.ts
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

export interface ReaderApiChapter {
  number: number;
  title: string;
  body: string;
}

export interface ReaderApiBook {
  id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  digitalPrice: number;
  chapters: ReaderApiChapter[];
}

const TXT_DIR = path.resolve(process.cwd(), 'public', 'books-txt');

function cleanReadableTitle(fileBaseName: string): string {
  let decoded = fileBaseName;
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Mantener tal cual si no es URI válida
  }

  const normalized = decoded
    .replace(/%20/gi, ' ')
    .replace(/([a-zA-ZáéíóúñÁÉÍÓÚÑ])20([A-ZÁÉÍÓÚÑa-záéíóúñ])/g, '$1 $2')
    .replace(/^\d+[\s_-]+(?:\d{2,4}[\s_-]+)*/g, '')
    .replace(/\bcompress\b/gi, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const knownAliases: Array<[RegExp, string]> = [
    [/alicia.*maravillas/i, 'Alicia en el País de las Maravillas'],
    [/guerra.*mundos/i, 'La Guerra de los Mundos'],
    [/cumbres.*borrascosas/i, 'Cumbres Borrascosas'],
    [/huckleberry.*finn/i, 'Las Aventuras de Huckleberry Finn'],
    [/dorian.*gray/i, 'El Retrato de Dorian Gray'],
    [/\bhamlet\b/i, 'Hamlet'],
    [/\bhobbit\b/i, 'El Hobbit'],
    [/historia.*interminable|la\s+interminable/i, 'La Historia Interminable'],
    [/cuento.*navidad/i, 'Cuento de Navidad'],
    [/\bdune\b/i, 'Dune'],
  ];

  for (const [pattern, cleanName] of knownAliases) {
    if (pattern.test(normalized)) {
      return cleanName;
    }
  }

  return normalized.replace(/\b\w/g, (char) => char.toUpperCase());
}

function cleanParagraphSpacing(text: string): string {
  return text
    .replace(/(?:^|\.\s+)\d{1,3}\s+(?=[a-zA-ZáéíóúñüÁÉÍÓÚÑÜ])/g, (match) =>
      match.startsWith('.') ? '. ' : ''
    )
    .replace(/\s+/g, ' ')
    .replace(
      /([A-Za-zÁÉÍÓÚáéíóúñüÑ]{2,})-\s+([a-záéíóúñü]{2,})/g,
      '$1$2'
    )
    .replace(/([—–-])\s+([A-ZÁÉÍÓÚÑa-záéíóúñ])/g, '$1$2')
    .replace(/([.!?…»”])\s*([—–-])/g, '$1 $2')
    .replace(/\s+([,.;:!?…])/g, '$1')
    .trim();
}

function isCorruptedPdfLine(trimmed: string): boolean {
  if (!trimmed) return false;
  const noisyChars =
    trimmed.match(/[^a-záéíóúñüA-ZÁÉÍÓÚÑÜ0-9\s.,;:¿?¡!()«»—–-]/g) ?? [];
  if (trimmed.length >= 12 && noisyChars.length / trimmed.length > 0.14) {
    return true;
  }
  return false;
}

function isCreditOrLegalText(text: string): boolean {
  const normalized = text.trim();
  if (!normalized) return false;

  if (
    /\b(?:cedro|conlicencia|newsletter|edicionesminotauro|minotaurolibros|facebook\/instagram|twitter:|papel utilizado|bosques gestionados|unwin\s*\(publishers\)|derechos morales|revisi[oó]n de los poemas|adaptaci[oó]n de los mapas|revisi[oó]n a cargo|divisi[oó]n de|coordinad[oó] por|editore?s colaboradores|traductor\b|publicado por|distribuci[oó]n gratuita|ilustraciones de|portada realizada|vis[íi]tenos y disfrute|ediciones del sur|t[íi]tulo original|traducci[oó]n|dise[ñn]o de portada|editor digital|epub\b|perseo\b|isbn\b|copyright\b|dep[oó]sito legal\b|c[oó]digo penal\b|no se permite la reproducci[oó]n|printed in\b|impreso en\b|primera edici[oó]n\b|adaptaci[oó]n del dise[ñn]o|ilustraci[oó]n de cubierta|avda\.\s|libro descargado de|podr[áa]s encontrar muchos m[áa]s|literatura universal en nuestra web|elejandria|argumento|rey de dinamarca|reina de dinamarca|pr[íi]ncipe de dinamarca|pr[íi]ncipe de noruega|sumiller de corps|criado de polonio|embajadores de inglaterra|sepultureros|c[óo]micos)\b/i.test(
      normalized
    ) ||
    /^¡?esperamos que lo disfrut[ée]is!?$/i.test(normalized) ||
    /^personajes$/i.test(normalized) ||
    /^por$/i.test(normalized) ||
    /©|®|\b\d{5}\s+madrid\b|\b080\d{2}\s+barcelona\b|www\.\S+|https?:\/\/\S+/i.test(
      normalized
    ) ||
    /\bunwin\s*\(publishers\)\s*ltd\b/i.test(normalized) ||
    /^(?:\d{4}[\s,]+){2,}\d{4}$/.test(normalized)
  ) {
    return true;
  }

  return false;
}

function isMetadataOrCreditLine(trimmed: string): boolean {
  if (!trimmed) return false;
  if (/^[-–—]{1,3}\s*\d+\s*(?:of|de)\s*\d+\s*[-–—]{1,3}$/i.test(trimmed)) {
    return true;
  }
  if (/^\d{1,3}$/.test(trimmed)) {
    return true;
  }
  if (/\.{3,}\s*\d*\s*$/.test(trimmed)) {
    return true;
  }
  if (isCreditOrLegalText(trimmed) || isCorruptedPdfLine(trimmed)) {
    return true;
  }
  return false;
}

function isChapterHeadingLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 110) return false;
  if (isMetadataOrCreditLine(trimmed)) return false;

  if (
    /^(?:cap[íi]tulo|canto|chapter|parte|libro|acto|escena)\s+(?:\d+|[ivxlcdm]+|primero|segundo|tercero|cuarto|quinto|sexto|s[ée]ptimo|octavo|noveno|d[ée]cimo)\b/i.test(
      trimmed
    )
  ) {
    return true;
  }

  if (
    /^(?:I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV)\s*[.):-]\s*\S+/i.test(
      trimmed
    )
  ) {
    return true;
  }

  if (/^\d{1,2}\s*[.):-]\s+[A-ZÁÉÍÓÚÑa-záéíóúñ]{2,}/.test(trimmed)) {
    return true;
  }

  if (trimmed.includes(',')) {
    return false;
  }

  const words = trimmed.split(/\s+/);
  const isAllCapsHeading =
    words.length >= 2 &&
    words.length <= 6 &&
    trimmed.length <= 48 &&
    !/[.!?;:]$/.test(trimmed) &&
    trimmed === trimmed.toUpperCase() &&
    /[A-ZÁÉÍÓÚÑ]/.test(trimmed) &&
    !/^(?:POR |DE |EN |EL |LA |LOS |LAS )/.test(trimmed);

  return isAllCapsHeading;
}

function stripLeadingTitleAndAuthorLines(
  lines: string[],
  bookTitle: string
): string[] {
  const cleanedBookTitle = bookTitle.toLowerCase().trim();
  const knownAuthors = [
    'j.r.r. tolkien',
    'tolkien',
    'charles dickens',
    'frank herbert',
    'oscar wilde',
    'william shakespeare',
    'lewis carroll',
    'emily brontë',
    'emily bronte',
    'mark twain',
    'michael ende',
    'h. g. wells',
    'h.g. wells',
  ];

  let startIdx = 0;
  for (let i = 0; i < Math.min(lines.length, 8); i++) {
    const t = lines[i]?.trim() ?? '';
    if (!t) {
      if (startIdx === i) startIdx = i + 1;
      continue;
    }
    const low = t.toLowerCase();
    const matchesBook =
      low === cleanedBookTitle ||
      (cleanedBookTitle.length > 4 &&
        low.includes(cleanedBookTitle) &&
        t.length < 70);
    const matchesAuthor = knownAuthors.some(
      (a) => low === a || (low.startsWith(a) && t.length < 55)
    );
    const matchesPor = /^por$/i.test(t);

    if (matchesBook || matchesAuthor || matchesPor) {
      startIdx = i + 1;
    } else {
      break;
    }
  }

  return lines.slice(startIdx);
}

function sanitizeTxtContent(rawText: string, bookTitle: string): string {
  const joinedHyphens = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\f/g, '\n\n')
    .replace(
      /([A-Za-zÁÉÍÓÚáéíóúñÑ]{2,})-\s*\n\s*([a-záéíóúñü]{2,})/g,
      '$1$2'
    );

  const lines = joinedHyphens
    .split('\n')
    .map((l) => l.trim())
    .filter((trimmed) => !isMetadataOrCreditLine(trimmed));

  const expandedLines: string[] = [];
  for (const line of lines) {
    if (!line) {
      expandedLines.push('');
      continue;
    }
    const inlineMatch = line.match(
      /^(.*[.!?…»”])\s+((?:cap[íi]tulo|canto|chapter|parte|libro|acto|escena)\s+(?:\d+|[ivxlcdm]+|primero|segundo|tercero)\b.*)$/i
    );
    if (inlineMatch) {
      expandedLines.push(inlineMatch[1].trim());
      expandedLines.push(inlineMatch[2].trim());
    } else {
      expandedLines.push(line);
    }
  }

  let cleanText = expandedLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();

  const blocks = cleanText
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0 && !isCreditOrLegalText(b));

  cleanText = blocks.join('\n\n').trim();

  const allLines = cleanText.split('\n');
  const headingIndices: number[] = [];

  for (let i = 0; i < Math.min(allLines.length, 60); i++) {
    const candidate = allLines[i]?.trim() ?? '';
    if (isChapterHeadingLine(candidate)) {
      const nextNonEmpty = allLines
        .slice(i + 1)
        .map((x) => x.trim())
        .find((x) => x.length > 0);
      if (nextNonEmpty && !isChapterHeadingLine(nextNonEmpty)) {
        headingIndices.push(i);
      }
    }
  }

  if (headingIndices.length >= 2 && headingIndices[1] < 50) {
    cleanText = allLines.slice(headingIndices[1]).join('\n').trim();
  }

  const finalLines = stripLeadingTitleAndAuthorLines(
    cleanText.split('\n'),
    bookTitle
  );

  const sceneStartIdx = finalLines.findIndex((l) =>
    /^(?:ACTO|ESCENA)\s+(?:I|1\b)|^(?:BERNARDO|FRANCISCO)\s*[.:-]/i.test(
      l.trim()
    )
  );
  const bodyLines =
    sceneStartIdx > 0 && sceneStartIdx < 60
      ? finalLines.slice(sceneStartIdx)
      : finalLines;

  return bodyLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function splitTxtIntoChapters(
  rawText: string,
  bookTitle: string
): ReaderApiChapter[] {
  const normalized = sanitizeTxtContent(rawText, bookTitle);
  if (!normalized) {
    return [
      {
        number: 1,
        title: `${bookTitle} · Capítulo 1`,
        body: `No se encontró contenido de capítulo legible en "${bookTitle}".`,
      },
    ];
  }

  const lines = normalized.split('\n');
  const sections: Array<{ heading: string; lines: string[] }> = [];
  let currentHeading = '';
  let currentLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (isChapterHeadingLine(trimmed)) {
      const hasBodyContent = currentLines.some((l) => l.trim().length > 0);
      if (hasBodyContent || currentHeading) {
        sections.push({
          heading: currentHeading,
          lines: currentLines,
        });
      }
      currentHeading = trimmed.replace(/\s+[.):-]\s+/, '. ');
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }

  if (currentLines.some((l) => l.trim().length > 0) || currentHeading) {
    sections.push({
      heading: currentHeading,
      lines: currentLines,
    });
  }

  const validSections = sections.filter((sec) => {
    const stripped = stripLeadingTitleAndAuthorLines(sec.lines, bookTitle);
    const paragraphs = stripped
      .join('\n')
      .split(/\n\s*\n|\n/)
      .map((p) => cleanParagraphSpacing(p))
      .filter(
        (p) =>
          p.length > 0 &&
          !/^índice$/i.test(p) &&
          !isCreditOrLegalText(p)
      );
    const joined = paragraphs.join(' ').trim();
    return joined.length > 45;
  });

  if (validSections.length >= 2) {
    return validSections.map((sec, idx) => {
      const strippedSectionLines = stripLeadingTitleAndAuthorLines(
        sec.lines,
        bookTitle
      );
      const paragraphs = strippedSectionLines
        .join('\n')
        .split(/\n\s*\n|\n/)
        .map((p) => cleanParagraphSpacing(p))
        .filter(
          (p) =>
            p.length > 0 &&
            !/^índice$/i.test(p) &&
            !isCreditOrLegalText(p)
        );

      const expectedNumber = idx + 1;
      const cleanHeading = sec.heading
        ? sec.heading.replace(/\s+[.):-]\s+/, '. ').trim()
        : '';

      const isWrongFirstHeading =
        idx === 0 &&
        cleanHeading.length > 0 &&
        !/^(?:cap[íi]tulo|chapter|acto|escena)\s+(?:1|i|primero)\b/i.test(
          cleanHeading
        );

      const resolvedTitle =
        !cleanHeading || isWrongFirstHeading
          ? `${bookTitle} · Capítulo ${expectedNumber}`
          : cleanHeading;

      return {
        number: expectedNumber,
        title: resolvedTitle,
        body:
          paragraphs.join('\n\n') ||
          `Contenido de "${resolvedTitle}".`,
      };
    });
  }

  const paragraphs = normalized
    .split(/\n\s*\n|\n/)
    .map((p) => cleanParagraphSpacing(p))
    .filter((p) => p.length > 0 && !isCreditOrLegalText(p));

  const chapterCount = Math.min(6, Math.max(1, paragraphs.length));
  const chunkSize = Math.ceil(paragraphs.length / chapterCount);
  const chapters: ReaderApiChapter[] = [];

  for (let i = 0; i < chapterCount; i++) {
    const slice = paragraphs.slice(i * chunkSize, (i + 1) * chunkSize);
    if (slice.length > 0) {
      chapters.push({
        number: chapters.length + 1,
        title: `${bookTitle} · Capítulo ${chapters.length + 1}`,
        body: slice.join('\n\n'),
      });
    }
  }

  return chapters;
}

export async function GET() {
  try {
    await fs.mkdir(TXT_DIR, { recursive: true });
    const entries = await fs.readdir(TXT_DIR, { withFileTypes: true });
    const txtFiles = entries
      .filter(
        (entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.txt')
      )
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, 'es'));

    const books: ReaderApiBook[] = [];

    for (const fileName of txtFiles) {
      const fullPath = path.join(TXT_DIR, fileName);
      const content = await fs.readFile(fullPath, 'utf8');
      const baseName = path.basename(fileName, path.extname(fileName));
      const title = cleanReadableTitle(baseName);

      books.push({
        id: `txt-${baseName.toLowerCase().replace(/[^a-z0-9_-]+/g, '-')}`,
        title,
        author: 'Edición de lectura',
        category: 'Clásicos',
        price: 48000,
        digitalPrice: 24000,
        chapters: splitTxtIntoChapters(content, title),
      });
    }

    return NextResponse.json(
      { books },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch {
    return NextResponse.json({ books: [] }, { status: 200 });
  }
}