// src/lib/gutenbergReader.ts
export interface ParsedChapter {
  number: number;
  title: string;
  body: string;
}

export interface GutendexBookItem {
  id: number;
  title: string;
  authors?: Array<{ name?: string }>;
  subjects?: string[];
  languages?: string[];
  formats?: Record<string, string>;
}

export function pickPlainTextUrl(book: {
  id: number | string;
  gutenbergId?: number;
  formats?: Record<string, string>;
}): string {
  const numericId =
    book.gutenbergId ?? Number(String(book.id).replace(/\D+/g, ''));
  const formats = book.formats ?? {};

  const plainEntry = Object.entries(formats).find(
    ([mime, link]) =>
      mime.startsWith('text/plain') &&
      typeof link === 'string' &&
      !link.endsWith('.zip')
  );

  if (plainEntry?.[1]) return plainEntry[1];
  return `https://www.gutenberg.org/cache/epub/${numericId}/pg${numericId}.txt`;
}

function cleanBodyText(section: string): string {
  return section
    .split(/\n\s*\n+/)
    .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
    .filter((paragraph) => paragraph.length > 0)
    .join('\n\n');
}

export function splitTextIntoChapters(
  rawText: string,
  fallbackTitle: string
): ParsedChapter[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();

  const startMatch = normalized.match(/\*\*\*\s*START OF .*\*\*\*/i);
  let body = normalized;
  if (startMatch?.index !== undefined) {
    body = body.slice(startMatch.index + startMatch[0].length);
  }

  const endIdx = body.search(/\*\*\*\s*END OF .*\*\*\*/i);
  if (endIdx > 0) {
    body = body.slice(0, endIdx);
  }

  // Busca encabezados de capítulo / canto / libro / parte
  const headingRegex =
    /(?:^|\n)\s*((?:CHAPTER|CAPÍTULO|CAPITULO|CANTO|BOOK|LIBRO|PART|PARTE)\s+(?:[IVXLCDM]+|\d+)(?:[:.\-–—\s]+[^\n]*)?)\s*(?:\n|$)/gim;

  const rawMatches = [...body.matchAll(headingRegex)].filter((m) => {
    const afterHeading = body.slice(
      (m.index ?? 0) + m[0].length,
      (m.index ?? 0) + m[0].length + 250
    );
    // Evita tomar líneas sueltas de un índice (TOC) donde siguen muchos números de página o títulos cortos seguidos
    const nonEmptyLines = afterHeading
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    return nonEmptyLines.length >= 1;
  });

  if (rawMatches.length >= 2) {
    const chapters: ParsedChapter[] = [];
    for (let i = 0; i < rawMatches.length; i++) {
      const current = rawMatches[i];
      const next = rawMatches[i + 1];
      const start = (current.index ?? 0) + current[0].length;
      const end = next?.index ?? body.length;
      const parsedBody = cleanBodyText(body.slice(start, end));

      if (parsedBody.length > 0) {
        chapters.push({
          number: chapters.length + 1,
          title: current[1].trim(),
          body: parsedBody,
        });
      }
    }
    if (chapters.length >= 2) {
      return chapters;
    }
  }

  // Respaldo: divide el texto íntegro en bloques completos sin perder contenido
  const paragraphs = body
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 0);

  const paragraphsPerChapter = 12;
  const fallbackChapters: ParsedChapter[] = [];

  for (let i = 0; i < paragraphs.length; i += paragraphsPerChapter) {
    const slice = paragraphs.slice(i, i + paragraphsPerChapter);
    if (slice.length === 0) break;
    const capNumber = fallbackChapters.length + 1;
    fallbackChapters.push({
      number: capNumber,
      title: `${fallbackTitle} · Capítulo ${capNumber}`,
      body: slice.join('\n\n'),
    });
  }

  return fallbackChapters;
}