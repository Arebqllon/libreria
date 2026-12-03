// src/lib/chapterAtmosphere.ts
export interface ChapterAtmosphere {
  key: string;
  label: string;
  query: string;
  fallbackGif: string;
  remoteFallbackGif: string;
}

interface AtmosphereRule {
  key: string;
  label: string;
  query: string;
  fallbackGif: string;
  remoteFallbackGif: string;
  keywords: RegExp;
}

const STRICT_FUNNY_OR_PERSON_TERMS =
  /\b(?:reaction|meme|memes|funny|lol|lmao|rofl|hilarious|joke|jokes|prank|fail|cringe|face|faces|smile|smiling|laugh|laughing|cry|crying|dance|dancing|kiss|hug|wink|awkward|sarcastic|angry face|guy|girl|man|woman|kid|baby|person|people|actor|celebrity|cartoon|anime|spongebob|office|cat|cats|dog|dogs|puppy|kitten)\b/i;

const POSITIVE_SCENERY_TERMS =
  /\b(?:landscape|scenery|nature|sky|clouds|cloud|rain|raining|storm|thunderstorm|lightning|snow|snowfall|winter|forest|woods|fog|mist|misty|ocean|sea|waves|wave|water|river|desert|dunes|sand|starry|stars|night sky|moon|galaxy|sunset|sunrise|autumn|fall|leaves|wind|horizon|mountain|mountains)\b/i;

const ATMOSPHERE_RULES: AtmosphereRule[] = [
  {
    key: 'lluvia-tormenta',
    label: 'Lluvia y Tormenta',
    query: 'rain storm sky clouds landscape nature',
    fallbackGif: '/gifs/espacio-lectura.gif',
    remoteFallbackGif:
      'https://media.giphy.com/media/PbngEqUYjHTzpiRNHb/giphy.gif',
    keywords:
      /\b(?:lluvia|lloviendo|llovía|gotas|charcos|tormenta|trueno|truenos|rayo|rayos|relámpago|relámpagos|nubes negras|diluvio)\b/i,
  },
  {
    key: 'agua-mar-rio',
    label: 'Mar, Río y Agua',
    query: 'ocean waves sea water river landscape nature',
    fallbackGif: '/gifs/espacio-lectura.gif',
    remoteFallbackGif:
      'https://media.giphy.com/media/26AHONQ79FdWTeFym/giphy.gif',
    keywords:
      /\b(?:charco|lágrima|lágrimas|agua|estanque|lago|río|mar|océano|olas|playa|costa|marea|acantilado|corriente)\b/i,
  },
  {
    key: 'nieve-invierno',
    label: 'Nieve e Invierno',
    query: 'snow falling winter forest landscape nature',
    fallbackGif: '/gifs/categoria-fantasia.gif',
    remoteFallbackGif:
      'https://media.giphy.com/media/3o6Zt481isNVuQI1l6/giphy.gif',
    keywords:
      /\b(?:nieve|nevar|nevando|nevada|invierno|helada|hielo|escarcha|frío|ventisca|copos)\b/i,
  },
  {
    key: 'bosque-niebla',
    label: 'Bosque y Niebla',
    query: 'misty forest fog woods trees nature landscape',
    fallbackGif: '/gifs/categoria-fantasia.gif',
    remoteFallbackGif:
      'https://media.giphy.com/media/xT9IgG50Fb7Mi0prBC/giphy.gif',
    keywords:
      /\b(?:bosque|selva|árboles|hojas|niebla|bruma|neblina|sendero|senderos|fronda|arboleda)\b/i,
  },
  {
    key: 'desierto-sol-verano',
    label: 'Desierto, Sol y Verano',
    query: 'desert sand dunes sun heat sky landscape',
    fallbackGif: '/gifs/categoria-ciencia-ficcion.gif',
    remoteFallbackGif:
      'https://media.giphy.com/media/l0ExbnGIX9sMFS7PG/giphy.gif',
    keywords:
      /\b(?:desierto|arena|dunas|sol|calor|verano|sequía|horizonte|sol abrasador|solsticio)\b/i,
  },
  {
    key: 'noche-estrellas-cosmos',
    label: 'Noche y Cielo Estrellado',
    query: 'starry night sky stars moon galaxy landscape',
    fallbackGif: '/gifs/categoria-ciencia-ficcion.gif',
    remoteFallbackGif:
      'https://media.giphy.com/media/26uf2YTgF5upri4nS/giphy.gif',
    keywords:
      /\b(?:estrellas|estrella|cielo nocturno|luna|galaxia|cosmos|universo|planeta|espacio|cometa|noche|medianoche|oscuro|oscuridad)\b/i,
  },
  {
    key: 'atardecer-otono-tarde',
    label: 'Atardecer y Otoño',
    query: 'sunset sky clouds autumn leaves nature landscape',
    fallbackGif: '/gifs/espacio-redaccion.gif',
    remoteFallbackGif:
      'https://media.giphy.com/media/3o7abldb0oEOt2AgGk/giphy.gif',
    keywords:
      /\b(?:atardecer|crepúsculo|tarde|otoño|dorado|amanecer|alba|viento|hojas secas)\b/i,
  },
];

export function detectChapterAtmosphere(params: {
  chapterTitle?: string;
  chapterText?: string;
  bookTitle?: string;
  bookCategory?: string;
}): ChapterAtmosphere {
  const sampleText = `${params.chapterTitle ?? ''} ${params.chapterText ?? ''}`
    .slice(0, 8000)
    .toLowerCase();

  let bestRule: AtmosphereRule | null = null;
  let bestScore = 0;

  for (const rule of ATMOSPHERE_RULES) {
    const matches = sampleText.match(new RegExp(rule.keywords.source, 'gi'));
    const score = matches ? matches.length : 0;
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore >= 1) {
    return {
      key: bestRule.key,
      label: bestRule.label,
      query: bestRule.query,
      fallbackGif: bestRule.fallbackGif,
      remoteFallbackGif: bestRule.remoteFallbackGif,
    };
  }

  const bookHint = `${params.bookCategory ?? ''} ${params.bookTitle ?? ''}`.toLowerCase();
  if (
    bookHint.includes('ciencia') ||
    bookHint.includes('ficción') ||
    bookHint.includes('guerra') ||
    bookHint.includes('mundos') ||
    bookHint.includes('dune')
  ) {
    return {
      key: 'desierto-sol-verano',
      label: 'Desierto y Horizonte Cósmico',
      query: 'desert sand dunes starry night sky landscape',
      fallbackGif: '/gifs/categoria-ciencia-ficcion.gif',
      remoteFallbackGif:
        'https://media.giphy.com/media/l0ExbnGIX9sMFS7PG/giphy.gif',
    };
  }
  if (
    bookHint.includes('fantas') ||
    bookHint.includes('alicia') ||
    bookHint.includes('cumbres')
  ) {
    return {
      key: 'bosque-niebla',
      label: 'Bosque y Niebla',
      query: 'misty forest fog woods trees nature landscape',
      fallbackGif: '/gifs/categoria-fantasia.gif',
      remoteFallbackGif:
        'https://media.giphy.com/media/xT9IgG50Fb7Mi0prBC/giphy.gif',
    };
  }
  if (
    bookHint.includes('diseño') ||
    bookHint.includes('arte') ||
    bookHint.includes('ilustración') ||
    bookHint.includes('taller')
  ) {
    return {
      key: 'atardecer-otono-tarde',
      label: 'Atardecer y Cielo Cálido',
      query: 'sunset sky clouds autumn leaves nature landscape',
      fallbackGif: '/gifs/espacio-redaccion.gif',
      remoteFallbackGif:
        'https://media.giphy.com/media/3o7abldb0oEOt2AgGk/giphy.gif',
    };
  }
  if (
    bookHint.includes('clásic') ||
    bookHint.includes('ilíada') ||
    bookHint.includes('hamlet') ||
    bookHint.includes('dorian')
  ) {
    return {
      key: 'lluvia-tormenta',
      label: 'Tormenta y Cielo Épico',
      query: 'rain storm sky clouds landscape nature',
      fallbackGif: '/gifs/categoria-clasicos.gif',
      remoteFallbackGif:
        'https://media.giphy.com/media/PbngEqUYjHTzpiRNHb/giphy.gif',
    };
  }

  return {
    key: 'atardecer-otono-tarde',
    label: 'Atardecer y Cielo Cálido',
    query: 'sunset sky clouds autumn leaves nature landscape',
    fallbackGif: '/gifs/espacio-lectura.gif',
    remoteFallbackGif:
      'https://media.giphy.com/media/3o7abldb0oEOt2AgGk/giphy.gif',
  };
}

export async function fetchGiphyBackgroundGif(
  query: string,
  apiKey: string
): Promise<string | null> {
  const url = `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(
    apiKey
  )}&q=${encodeURIComponent(query)}&limit=20&rating=g`;

  const res = await fetch(url);
  if (!res.ok) return null;

  const data = await res.json();
  const list: Array<{
    title?: string;
    slug?: string;
    images?: {
      downsized?: { url?: string };
      original?: { url?: string };
    };
  }> = Array.isArray(data?.data) ? data.data : [];

  // Condición estricta: excluir memes/personas/chistes y exigir términos de paisaje/clima/escenario
  const validSceneryItems = list
    .map((item) => {
      const descriptor = `${item?.title ?? ''} ${item?.slug ?? ''}`.trim();
      const hasForbidden = STRICT_FUNNY_OR_PERSON_TERMS.test(descriptor);
      const sceneryMatches = descriptor.match(
        new RegExp(POSITIVE_SCENERY_TERMS.source, 'gi')
      );
      const sceneryScore = sceneryMatches ? sceneryMatches.length : 0;
      const gifUrl =
        item?.images?.downsized?.url || item?.images?.original?.url || null;

      return { hasForbidden, sceneryScore, gifUrl };
    })
    .filter(
      (entry) =>
        Boolean(entry.gifUrl) && !entry.hasForbidden && entry.sceneryScore >= 1
    )
    .sort((a, b) => b.sceneryScore - a.sceneryScore);

  return validSceneryItems[0]?.gifUrl ?? null;
}