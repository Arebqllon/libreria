// src/app/redactar/page.tsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  BookOpen,
  CaseUpper,
  Check,
  Clock,
  Copy,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  FolderOpen,
  LayoutGrid,
  NotebookPen,
  PenTool,
  Pin,
  Plus,
  Quote,
  Replace,
  Search,
  Sparkles,
  Target,
  Trash2,
  Type,
} from 'lucide-react';
import { BookstoreTemplate } from '@/components/templates/BookstoreTemplate';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';
import { FloatingPetalsBackground } from '@/components/atoms/FloatingPetalsBackground';

type DraftStatus = 'Borrador' | 'En revisión' | 'Listo';
type FontStyleKey = 'serif' | 'sans' | 'italic';
type FontSizeKey = 'sm' | 'md' | 'lg';
type TextAlignKey = 'left' | 'center' | 'justify';
type RibbonTab = 'formato' | 'insertar' | 'herramientas';

interface DraftDoc {
  id: string;
  title: string;
  genre: string;
  status: DraftStatus;
  pinned: boolean;
  fontStyle: FontStyleKey;
  fontSize?: FontSizeKey;
  textAlign?: TextAlignKey;
  dropCap: boolean;
  wordGoal: number;
  sceneNotes: string;
  pages: string[];
  updatedAt: string;
}

const DRAFTS_STORAGE_KEY = 'casalectora_redactar_drafts_v3';

const INITIAL_DRAFTS: DraftDoc[] = [
  {
    id: 'draft-1',
    title: 'La biblioteca de las tardes tranquilas',
    genre: 'Ficción',
    status: 'En revisión',
    pinned: true,
    fontStyle: 'serif',
    fontSize: 'md',
    textAlign: 'left',
    dropCap: true,
    wordGoal: 800,
    sceneNotes:
      'Recordar describir la luz ámbar de la ventana y el olor a papel viejo antes de que entre el personaje principal.',
    pages: [
      'Cuando cae la tarde sobre la ciudad, las estanterías de madera guardan un silencio distinto. Cada lomo conserva el paso de quien abrió sus páginas con calma, buscando una respuesta o simplemente un respiro después de una jornada larga.\n\nEn la mesa junto a la ventana, el cuaderno abierto espera una primera frase que no suene a prisa. Escribir aquí es ordenar lo que se siente antes de que se disperse.',
      'Segunda escena: el diálogo entre el cronista y la guardiana del archivo.\n\nNo todas las historias necesitan un final grandioso; algunas solo piden ser contadas con honestidad y un ritmo que invite a volver a ellas.',
    ],
    updatedAt: 'Hoy',
  },
  {
    id: 'draft-2',
    title: 'Notas sobre mundos y viajes lentos',
    genre: 'Fantasía',
    status: 'Borrador',
    pinned: false,
    fontStyle: 'sans',
    fontSize: 'md',
    textAlign: 'left',
    dropCap: false,
    wordGoal: 500,
    sceneNotes: 'Explorar cómo cambia el paisaje cuando se viaja sin mapa fijo.',
    pages: [
      'Idea central: un mapa donde los caminos cambian según la hora en que decides cruzarlos.\n\n- Clima: bruma suave y luz dorada.\n- Tono: contemplativo y cercano.',
    ],
    updatedAt: 'Ayer',
  },
  {
    id: 'draft-3',
    title: 'Breve elogio de la lectura pausada',
    genre: 'Ensayo',
    status: 'Listo',
    pinned: false,
    fontStyle: 'italic',
    fontSize: 'md',
    textAlign: 'left',
    dropCap: true,
    wordGoal: 600,
    sceneNotes: 'Cerrar con una reflexión sobre releer libros subrayados años atrás.',
    pages: [
      'Leer despacio no es perder tiempo: es devolverle textura a cada idea y escuchar lo que una frase dice cuando no la apuramos.',
    ],
    updatedAt: 'Hace 2 días',
  },
];

const GENRES = ['Todos', 'Ficción', 'Fantasía', 'Clásicos', 'Ensayo'];
const STATUSES: DraftStatus[] = ['Borrador', 'En revisión', 'Listo'];
const STATUS_FILTERS: Array<'Todos' | DraftStatus> = [
  'Todos',
  'Borrador',
  'En revisión',
  'Listo',
];

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

function countParagraphs(text: string): number {
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0).length;
}

function formatNowLabel(): string {
  return new Date().toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
  });
}

export default function RedactarPage() {
  const prefersReducedMotion = useReducedMotion();

  const [drafts, setDrafts] = useState<DraftDoc[]>(INITIAL_DRAFTS);
  const [activeDraftId, setActiveDraftId] = useState<string>(
    INITIAL_DRAFTS[0].id
  );
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [selectedGenre, setSelectedGenre] = useState<string>('Todos');
  const [selectedStatus, setSelectedStatus] = useState<'Todos' | DraftStatus>(
    'Todos'
  );
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [viewMode, setViewMode] = useState<'editor' | 'cards'>('editor');
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [showNotesPanel, setShowNotesPanel] = useState<boolean>(false);
  const [ribbonTab, setRibbonTab] = useState<RibbonTab>('formato');
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);
  const [findText, setFindText] = useState<string>('');
  const [replaceText, setReplaceText] = useState<string>('');

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFTS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        setDrafts(parsed);
        setActiveDraftId(parsed[0].id);
        setActivePageIndex(0);
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [drafts]);

  const activeDraft = useMemo(() => {
    return drafts.find((d) => d.id === activeDraftId) ?? drafts[0] ?? null;
  }, [drafts, activeDraftId]);

  useEffect(() => {
    if (!activeDraft) return;
    if (activePageIndex >= activeDraft.pages.length) {
      setActivePageIndex(Math.max(0, activeDraft.pages.length - 1));
    }
  }, [activeDraft, activePageIndex]);

  const filteredDrafts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return drafts.filter((d) => {
      const matchGenre = selectedGenre === 'Todos' || d.genre === selectedGenre;
      const matchStatus =
        selectedStatus === 'Todos' || d.status === selectedStatus;
      const matchQuery =
        !query ||
        d.title.toLowerCase().includes(query) ||
        d.genre.toLowerCase().includes(query) ||
        d.pages.some((pg) => pg.toLowerCase().includes(query));
      return matchGenre && matchStatus && matchQuery;
    });
  }, [drafts, selectedGenre, selectedStatus, searchTerm]);

  const totalWords = useMemo(() => {
    if (!activeDraft) return 0;
    return activeDraft.pages.reduce((sum, pg) => sum + countWords(pg), 0);
  }, [activeDraft]);

  const allDraftsWords = useMemo(() => {
    return drafts.reduce(
      (sum, doc) => sum + doc.pages.reduce((s, pg) => s + countWords(pg), 0),
      0
    );
  }, [drafts]);

  const totalCharacters = useMemo(() => {
    if (!activeDraft) return 0;
    return activeDraft.pages.reduce((sum, pg) => sum + pg.length, 0);
  }, [activeDraft]);

  const totalParagraphs = useMemo(() => {
    if (!activeDraft) return 0;
    return activeDraft.pages.reduce(
      (sum, pg) => sum + countParagraphs(pg),
      0
    );
  }, [activeDraft]);

  const readingMinutes = Math.max(1, Math.ceil(totalWords / 200));
  const goalProgress = activeDraft
    ? Math.min(
        100,
        Math.round((totalWords / Math.max(50, activeDraft.wordGoal)) * 100)
      )
    : 0;

  const updateActiveDraft = (updater: (doc: DraftDoc) => DraftDoc) => {
    if (!activeDraft) return;
    setDrafts((prev) =>
      prev.map((item) =>
        item.id === activeDraft.id
          ? { ...updater(item), updatedAt: formatNowLabel() }
          : item
      )
    );
  };

  const handleCreateDraft = () => {
    const newDoc: DraftDoc = {
      id: `draft-${Date.now()}`,
      title: 'Nuevo manuscrito sin título',
      genre: selectedGenre === 'Todos' ? 'Ficción' : selectedGenre,
      status: 'Borrador',
      pinned: false,
      fontStyle: 'serif',
      fontSize: 'md',
      textAlign: 'left',
      dropCap: true,
      wordGoal: 600,
      sceneNotes: '',
      pages: [''],
      updatedAt: formatNowLabel(),
    };
    setDrafts((prev) => [newDoc, ...prev]);
    setActiveDraftId(newDoc.id);
    setActivePageIndex(0);
    setViewMode('editor');
  };

  const handleDeleteDraft = (id: string) => {
    setDrafts((prev) => {
      const remaining = prev.filter((item) => item.id !== id);
      if (remaining.length === 0) {
        const fallback: DraftDoc = {
          id: `draft-${Date.now()}`,
          title: 'Nuevo borrador',
          genre: 'Ficción',
          status: 'Borrador',
          pinned: false,
          fontStyle: 'serif',
          fontSize: 'md',
          textAlign: 'left',
          dropCap: false,
          wordGoal: 500,
          sceneNotes: '',
          pages: [''],
          updatedAt: formatNowLabel(),
        };
        setActiveDraftId(fallback.id);
        setActivePageIndex(0);
        return [fallback];
      }
      if (activeDraftId === id) {
        setActiveDraftId(remaining[0].id);
        setActivePageIndex(0);
      }
      return remaining;
    });
  };

  const handlePageContentChange = (value: string) => {
    updateActiveDraft((doc) => {
      const nextPages = [...doc.pages];
      nextPages[activePageIndex] = value;
      return { ...doc, pages: nextPages };
    });
  };

  const handleAddPage = () => {
    updateActiveDraft((doc) => {
      const nextPages = [...doc.pages, ''];
      setActivePageIndex(nextPages.length - 1);
      return { ...doc, pages: nextPages };
    });
  };

  const handleRemoveCurrentPage = () => {
    if (!activeDraft || activeDraft.pages.length <= 1) return;
    updateActiveDraft((doc) => {
      const nextPages = doc.pages.filter((_, idx) => idx !== activePageIndex);
      setActivePageIndex((prev) =>
        Math.max(0, Math.min(prev, nextPages.length - 1))
      );
      return { ...doc, pages: nextPages };
    });
  };

  const handleInsertSnippet = (snippet: string) => {
    const spacer =
      currentPageText.endsWith('\n') || currentPageText === '' ? '' : '\n\n';
    handlePageContentChange(`${currentPageText}${spacer}${snippet}`);
  };

  const handleReplaceInPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!findText) return;
    const updated = currentPageText.split(findText).join(replaceText);
    handlePageContentChange(updated);
  };

  const handleCleanExtraSpaces = () => {
    const cleaned = currentPageText
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n');
    handlePageContentChange(cleaned);
  };

  const handleToggleCase = () => {
    if (!currentPageText) return;
    const isUpper = currentPageText === currentPageText.toUpperCase();
    handlePageContentChange(
      isUpper ? currentPageText.toLowerCase() : currentPageText.toUpperCase()
    );
  };

  const handleCopyFullText = async () => {
    if (!activeDraft) return;
    const fullContent = `${activeDraft.title}\n\n${activeDraft.pages.join('\n\n---\n\n')}`;
    try {
      await navigator.clipboard.writeText(fullContent);
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 2000);
    } catch {
      // Ignorar si el portapapeles no está disponible
    }
  };

  const handleDownloadTxt = () => {
    if (!activeDraft) return;
    const fullContent = `${activeDraft.title}\nAutoría: CasaLectora\nGénero: ${activeDraft.genre}\n\n${activeDraft.pages.join('\n\n---\n\n')}`;
    const blob = new Blob([fullContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeFileName =
      (activeDraft.title || 'borrador')
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '') || 'borrador';
    link.href = url;
    link.download = `${safeFileName}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const currentPageText = activeDraft?.pages[activePageIndex] ?? '';
  const currentFontSize = activeDraft?.fontSize ?? 'md';
  const currentAlign = activeDraft?.textAlign ?? 'left';

  const fontFamilyClass =
    activeDraft?.fontStyle === 'sans'
      ? 'font-sans'
      : activeDraft?.fontStyle === 'italic'
        ? 'font-serif italic'
        : 'font-serif';

  const fontSizeClass =
    currentFontSize === 'sm'
      ? 'text-sm leading-7'
      : currentFontSize === 'lg'
        ? 'text-lg leading-9'
        : 'text-base leading-8';

  const alignClass =
    currentAlign === 'center'
      ? 'text-center'
      : currentAlign === 'justify'
        ? 'text-justify'
        : 'text-left';

  return (
    <BookstoreTemplate>
      <FloatingPetalsBackground count={16} />
      <section className="relative z-10 mx-auto min-h-[78vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Cabecera principal y barra de meta */}
        <RevealOnScroll>
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mb-6 rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-5 shadow-xs backdrop-blur-xs sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                  <PenTool className="h-3.5 w-3.5" />
                  <span>Taller de Escritura CasaLectora</span>
                </span>
                <h1 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
                  Redactar
                </h1>
                <p className="mt-0.5 text-sm text-[#5c5349]">
                  Escribe en una hoja amplia con herramientas de formato,
                  inserción de escenas, búsqueda y notas de apoyo.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-full border border-[#e2d7c3] bg-[#fcf9f2] p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('editor')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === 'editor'
                        ? 'bg-[#b4532a] text-[#fffdf9]'
                        : 'text-[#5c5349] hover:text-[#1f1d1b]'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Editor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('cards')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === 'cards'
                        ? 'bg-[#b4532a] text-[#fffdf9]'
                        : 'text-[#5c5349] hover:text-[#1f1d1b]'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>Borradores ({drafts.length})</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setFocusMode((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d7c3] bg-[#fcf9f2] px-3.5 py-2 text-xs font-semibold text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#9a3412] cursor-pointer"
                >
                  {focusMode ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Mostrar panel</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Pantalla amplia</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCreateDraft}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#b4532a] px-4 py-2 text-xs font-bold text-[#fffdf9] shadow-xs transition-colors hover:bg-[#9a3412] cursor-pointer"
                >
                  <FilePlus2 className="h-4 w-4" />
                  <span>Nuevo texto</span>
                </button>
              </div>
            </div>

            {activeDraft && (
              <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#f0e8da] pt-4 md:grid-cols-12 md:items-center">
                <div className="md:col-span-7">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#5c5349]">
                      <Target className="h-3.5 w-3.5 text-[#b4532a]" />
                      Meta del manuscrito: <strong>{totalWords}</strong> /{' '}
                      {activeDraft.wordGoal} palabras
                    </span>
                    <span className="font-bold text-[#9a3412]">
                      {goalProgress}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#efe5d5]">
                    <div
                      style={{ width: `${goalProgress}%` }}
                      className="h-full rounded-full bg-linear-to-r from-[#d97706] via-[#b4532a] to-[#4d7c6f] transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6e6457] md:col-span-5 md:justify-end">
                  <span>
                    Caracteres:{' '}
                    <strong className="text-[#1f1d1b]">{totalCharacters}</strong>
                  </span>
                  <span>
                    Párrafos:{' '}
                    <strong className="text-[#1f1d1b]">{totalParagraphs}</strong>
                  </span>
                  <span>
                    Total taller:{' '}
                    <strong className="text-[#9a3412]">
                      {allDraftsWords} pal.
                    </strong>
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Barra lateral compacta (2 cols en desktop para dar máximo ancho a la hoja) */}
          {!focusMode && (
            <aside className="space-y-4 lg:col-span-3 xl:col-span-2">
              <div className="rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-3.5 shadow-xs backdrop-blur-xs">
                <div className="relative mb-3">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8c8172]" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar..."
                    className="w-full rounded-2xl border border-[#e2d7c3] bg-[#fcf9f2] py-1.5 pl-8 pr-2.5 text-xs text-[#1f1d1b] placeholder:text-[#8c8172] focus:border-[#b4532a] focus:outline-none"
                  />
                </div>

                <div className="mb-2.5 flex items-center justify-between px-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#8c8172]">
                    Métricas
                  </span>
                  <Sparkles className="h-3 w-3 text-[#b4532a]" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl border border-[#ece2d0] bg-[#fcf9f2] p-2.5">
                    <p className="text-[10px] text-[#6e6457]">Palabras</p>
                    <p className="mt-0.5 font-heading text-base font-extrabold text-[#1f1d1b]">
                      {totalWords}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#ece2d0] bg-[#fcf9f2] p-2.5">
                    <p className="inline-flex items-center gap-1 text-[10px] text-[#6e6457]">
                      <Clock className="h-2.5 w-2.5 text-[#b4532a]" />
                      Lectura
                    </p>
                    <p className="mt-0.5 font-heading text-base font-extrabold text-[#1f1d1b]">
                      {readingMinutes}m
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 border-t border-[#f0e8da] pt-3">
                  <span className="mb-1.5 block px-1 text-[10px] font-bold uppercase tracking-widest text-[#8c8172]">
                    Géneros
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {GENRES.map((genre) => {
                      const active = selectedGenre === genre;
                      return (
                        <button
                          key={genre}
                          type="button"
                          onClick={() => setSelectedGenre(genre)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#b4532a] text-[#fffdf9]'
                              : 'border border-[#e6dccb] bg-[#fcf9f2] text-[#5c5349] hover:border-[#b4532a]'
                          }`}
                        >
                          {genre}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3.5 border-t border-[#f0e8da] pt-3">
                  <span className="mb-1.5 block px-1 text-[10px] font-bold uppercase tracking-widest text-[#8c8172]">
                    Estado
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {STATUS_FILTERS.map((st) => {
                      const active = selectedStatus === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setSelectedStatus(st)}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1f1d1b] text-[#fffdf9]'
                              : 'border border-[#e6dccb] bg-[#fcf9f2] text-[#5c5349] hover:border-[#b4532a]'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-3.5 shadow-xs backdrop-blur-xs">
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#8c8172]">
                    <FolderOpen className="h-3 w-3 text-[#b4532a]" />
                    <span>Mis textos</span>
                  </span>
                  <span className="text-[10px] font-semibold text-[#6e6457]">
                    {filteredDrafts.length}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {filteredDrafts.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-[#e2d7c3] bg-[#fcf9f2] p-2.5 text-center text-[11px] text-[#6e6457]">
                      Sin resultados.
                    </p>
                  ) : (
                    filteredDrafts.map((doc) => {
                      const isCurrent = activeDraft?.id === doc.id;
                      const words = doc.pages.reduce(
                        (s, pg) => s + countWords(pg),
                        0
                      );
                      return (
                        <div
                          key={doc.id}
                          className={`group flex items-center justify-between gap-1.5 rounded-2xl border p-2.5 transition-colors ${
                            isCurrent
                              ? 'border-[#b4532a] bg-[#fdf6ec]'
                              : 'border-[#ece2d0] bg-[#fcf9f2] hover:border-[#d6c7ae]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setActiveDraftId(doc.id);
                              setActivePageIndex(0);
                              setViewMode('editor');
                            }}
                            className="min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-1">
                              {doc.pinned && (
                                <Pin className="h-2.5 w-2.5 shrink-0 fill-[#b4532a] text-[#b4532a]" />
                              )}
                              <p className="truncate font-heading text-xs font-bold text-[#1f1d1b]">
                                {doc.title || 'Sin título'}
                              </p>
                            </div>
                            <p className="mt-0.5 text-[10px] text-[#6e6457]">
                              {words} pal. · {doc.updatedAt}
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteDraft(doc.id)}
                            aria-label={`Eliminar ${doc.title}`}
                            className="rounded-full p-1 text-[#8c8172] hover:bg-[#fffdf9] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </aside>
          )}

          {/* Hoja de redacción amplia (9-12 cols) */}
          <div
            className={
              focusMode
                ? 'lg:col-span-12'
                : 'lg:col-span-9 xl:col-span-10'
            }
          >
            {viewMode === 'cards' ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredDrafts.map((doc) => {
                  const words = doc.pages.reduce(
                    (acc, p) => acc + countWords(p),
                    0
                  );
                  const preview =
                    doc.pages[0]?.trim() ||
                    'Página en blanco lista para comenzar a escribir...';
                  return (
                    <article
                      key={doc.id}
                      className="flex flex-col justify-between rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-5 shadow-xs transition-all hover:border-[#b4532a] hover:shadow-md"
                    >
                      <div>
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="rounded-full border border-[#e6dccb] bg-[#fcf9f2] px-3 py-0.5 text-[11px] font-semibold text-[#9a3412]">
                            {doc.genre}
                          </span>
                          <span className="rounded-full bg-[#f6f0e4] px-2.5 py-0.5 text-[11px] font-medium text-[#5c5349]">
                            {doc.status}
                          </span>
                        </div>

                        <h2 className="font-heading text-base font-bold text-[#1f1d1b] line-clamp-1">
                          {doc.title || 'Sin título'}
                        </h2>
                        <p className="mt-2 text-xs leading-relaxed text-[#5c5349] line-clamp-4">
                          {preview}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[#f0e8da] pt-3.5 text-xs">
                        <span className="text-[#6e6457]">
                          {words} palabras · {doc.pages.length}{' '}
                          {doc.pages.length === 1 ? 'página' : 'páginas'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveDraftId(doc.id);
                            setActivePageIndex(0);
                            setViewMode('editor');
                          }}
                          className="font-bold text-[#9a3412] hover:underline cursor-pointer"
                        >
                          Abrir
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              activeDraft && (
                <div className="rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-6 shadow-xs backdrop-blur-xs sm:p-8">
                  {/* Barra superior tipo cinta de herramientas */}
                  <div className="mb-5 rounded-2xl border border-[#e6dccb] bg-[#fcf9f2] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece2d0] pb-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(
                          [
                            { id: 'formato', label: 'Formato' },
                            { id: 'insertar', label: 'Insertar' },
                            { id: 'herramientas', label: 'Herramientas' },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setRibbonTab(tab.id)}
                            className={`rounded-full px-3.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                              ribbonTab === tab.id
                                ? 'bg-[#b4532a] text-[#fffdf9]'
                                : 'text-[#5c5349] hover:bg-[#f2eadc] hover:text-[#1f1d1b]'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Género del texto"
                          value={activeDraft.genre}
                          onChange={(e) =>
                            updateActiveDraft((doc) => ({
                              ...doc,
                              genre: e.target.value,
                            }))
                          }
                          className="rounded-full border border-[#dfd3be] bg-[#fffdf9] px-3 py-1 text-xs font-semibold text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                        >
                          {GENRES.filter((g) => g !== 'Todos').map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>

                        <select
                          aria-label="Estado del borrador"
                          value={activeDraft.status}
                          onChange={(e) =>
                            updateActiveDraft((doc) => ({
                              ...doc,
                              status: e.target.value as DraftStatus,
                            }))
                          }
                          className="rounded-full border border-[#dfd3be] bg-[#fffdf9] px-3 py-1 text-xs font-semibold text-[#5c5349] focus:border-[#b4532a] focus:outline-none"
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => setShowNotesPanel((prev) => !prev)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            showNotesPanel
                              ? 'border-[#b4532a] bg-[#fdf6ec] text-[#9a3412]'
                              : 'border-[#dfd3be] bg-[#fffdf9] text-[#5c5349] hover:border-[#b4532a]'
                          }`}
                        >
                          <NotebookPen className="h-3.5 w-3.5 text-[#b4532a]" />
                          <span>Notas y meta</span>
                        </button>
                      </div>
                    </div>

                    {/* Contenido de la pestaña activa de herramientas */}
                    <div className="pt-3">
                      {ribbonTab === 'formato' && (
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="inline-flex items-center gap-1 rounded-full border border-[#e2d7c3] bg-[#fffdf9] p-1">
                            <Type className="ml-2 h-3.5 w-3.5 text-[#6e6457]" />
                            {(
                              [
                                { key: 'serif', label: 'Serif' },
                                { key: 'sans', label: 'Sans' },
                                { key: 'italic', label: 'Cursiva' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() =>
                                  updateActiveDraft((doc) => ({
                                    ...doc,
                                    fontStyle: opt.key,
                                  }))
                                }
                                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                  activeDraft.fontStyle === opt.key
                                    ? 'bg-[#1f1d1b] text-[#fffdf9]'
                                    : 'text-[#5c5349] hover:text-[#1f1d1b]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          <div className="inline-flex items-center gap-1 rounded-full border border-[#e2d7c3] bg-[#fffdf9] p-1">
                            {(
                              [
                                { key: 'sm', label: 'A-' },
                                { key: 'md', label: 'A' },
                                { key: 'lg', label: 'A+' },
                              ] as const
                            ).map((sz) => (
                              <button
                                key={sz.key}
                                type="button"
                                onClick={() =>
                                  updateActiveDraft((doc) => ({
                                    ...doc,
                                    fontSize: sz.key,
                                  }))
                                }
                                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                                  currentFontSize === sz.key
                                    ? 'bg-[#b4532a] text-[#fffdf9]'
                                    : 'text-[#5c5349] hover:text-[#1f1d1b]'
                                }`}
                              >
                                {sz.label}
                              </button>
                            ))}
                          </div>

                          <div className="inline-flex items-center gap-1 rounded-full border border-[#e2d7c3] bg-[#fffdf9] p-1">
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveDraft((doc) => ({
                                  ...doc,
                                  textAlign: 'left',
                                }))
                              }
                              aria-label="Alinear a la izquierda"
                              className={`rounded-full p-1.5 cursor-pointer ${
                                currentAlign === 'left'
                                  ? 'bg-[#1f1d1b] text-[#fffdf9]'
                                  : 'text-[#5c5349]'
                              }`}
                            >
                              <AlignLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveDraft((doc) => ({
                                  ...doc,
                                  textAlign: 'center',
                                }))
                              }
                              aria-label="Centrar texto"
                              className={`rounded-full p-1.5 cursor-pointer ${
                                currentAlign === 'center'
                                  ? 'bg-[#1f1d1b] text-[#fffdf9]'
                                  : 'text-[#5c5349]'
                              }`}
                            >
                              <AlignCenter className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveDraft((doc) => ({
                                  ...doc,
                                  textAlign: 'justify',
                                }))
                              }
                              aria-label="Justificar texto"
                              className={`rounded-full p-1.5 cursor-pointer ${
                                currentAlign === 'justify'
                                  ? 'bg-[#1f1d1b] text-[#fffdf9]'
                                  : 'text-[#5c5349]'
                              }`}
                            >
                              <AlignJustify className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              updateActiveDraft((doc) => ({
                                ...doc,
                                dropCap: !doc.dropCap,
                              }))
                            }
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              activeDraft.dropCap
                                ? 'border-[#b4532a] bg-[#fdf6ec] text-[#9a3412]'
                                : 'border-[#e2d7c3] bg-[#fffdf9] text-[#5c5349]'
                            }`}
                          >
                            Capitular
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateActiveDraft((doc) => ({
                                ...doc,
                                pinned: !doc.pinned,
                              }))
                            }
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              activeDraft.pinned
                                ? 'border-[#b4532a] bg-[#fdf6ec] text-[#9a3412]'
                                : 'border-[#e2d7c3] bg-[#fffdf9] text-[#5c5349]'
                            }`}
                          >
                            <Pin className="h-3.5 w-3.5" />
                            <span>Fijar</span>
                          </button>
                        </div>
                      )}

                      {ribbonTab === 'insertar' && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleInsertSnippet(
                                '“Escribe aquí una cita o diálogo...”'
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-3.5 py-1.5 text-xs font-semibold text-[#5c5349] hover:border-[#b4532a] hover:text-[#9a3412] cursor-pointer"
                          >
                            <Quote className="h-3.5 w-3.5 text-[#b4532a]" />
                            <span>Insertar cita</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInsertSnippet('• • •')}
                            className="rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-3.5 py-1.5 text-xs font-semibold text-[#5c5349] hover:border-[#b4532a] hover:text-[#9a3412] cursor-pointer"
                          >
                            Separador de escena
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleInsertSnippet(
                                'Escena — Lugar y momento del día:\n'
                              )
                            }
                            className="rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-3.5 py-1.5 text-xs font-semibold text-[#5c5349] hover:border-[#b4532a] hover:text-[#9a3412] cursor-pointer"
                          >
                            Encabezado de escena
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleInsertSnippet(
                                `Fecha: ${new Date().toLocaleDateString('es-CO', { dateStyle: 'long' })}`
                              )
                            }
                            className="rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-3.5 py-1.5 text-xs font-semibold text-[#5c5349] hover:border-[#b4532a] hover:text-[#9a3412] cursor-pointer"
                          >
                            Insertar fecha
                          </button>
                        </div>
                      )}

                      {ribbonTab === 'herramientas' && (
                        <div className="space-y-3">
                          <form
                            onSubmit={handleReplaceInPage}
                            className="flex flex-wrap items-center gap-2"
                          >
                            <input
                              type="text"
                              value={findText}
                              onChange={(e) => setFindText(e.target.value)}
                              placeholder="Buscar en la página..."
                              className="rounded-full border border-[#dfd3be] bg-[#fffdf9] px-3.5 py-1 text-xs text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                            />
                            <input
                              type="text"
                              value={replaceText}
                              onChange={(e) => setReplaceText(e.target.value)}
                              placeholder="Reemplazar por..."
                              className="rounded-full border border-[#dfd3be] bg-[#fffdf9] px-3.5 py-1 text-xs text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1 rounded-full bg-[#b4532a] px-3.5 py-1 text-xs font-bold text-[#fffdf9] hover:bg-[#9a3412] cursor-pointer"
                            >
                              <Replace className="h-3.5 w-3.5" />
                              <span>Reemplazar</span>
                            </button>
                          </form>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={handleCleanExtraSpaces}
                              className="rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-3 py-1 text-xs font-semibold text-[#5c5349] hover:border-[#b4532a] cursor-pointer"
                            >
                              Limpiar espacios dobles
                            </button>
                            <button
                              type="button"
                              onClick={handleToggleCase}
                              className="inline-flex items-center gap-1 rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-3 py-1 text-xs font-semibold text-[#5c5349] hover:border-[#b4532a] cursor-pointer"
                            >
                              <CaseUpper className="h-3.5 w-3.5" />
                              <span>MAYÚS / minús</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleCopyFullText}
                              className="inline-flex items-center gap-1 rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-3 py-1 text-xs font-semibold text-[#5c5349] hover:border-[#b4532a] cursor-pointer"
                            >
                              {copiedSuccess ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                                  <span className="text-emerald-700">
                                    Copiado
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Copiar texto</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={handleDownloadTxt}
                              className="inline-flex items-center gap-1 rounded-full border border-[#e2d7c3] bg-[#fffdf9] px-3 py-1 text-xs font-semibold text-[#5c5349] hover:border-[#b4532a] cursor-pointer"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Descargar .TXT</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Panel plegable de notas y meta */}
                  {showNotesPanel && (
                    <div className="mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-[#e6dccb] bg-[#fcf9f2] p-4 md:grid-cols-3">
                      <div className="md:col-span-2">
                        <label
                          htmlFor="scene-notes-inline"
                          className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5c5349]"
                        >
                          Notas de escena y recordatorios
                        </label>
                        <textarea
                          id="scene-notes-inline"
                          rows={3}
                          value={activeDraft.sceneNotes}
                          onChange={(e) =>
                            updateActiveDraft((doc) => ({
                              ...doc,
                              sceneNotes: e.target.value,
                            }))
                          }
                          placeholder="Anota ideas de personajes, detalles visuales o puntos clave..."
                          className="w-full rounded-2xl border border-[#dfd3be] bg-[#fffdf9] p-3 text-xs leading-relaxed text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="word-goal-inline"
                          className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5c5349]"
                        >
                          Objetivo de palabras
                        </label>
                        <input
                          id="word-goal-inline"
                          type="number"
                          min={100}
                          max={50000}
                          step={50}
                          value={activeDraft.wordGoal}
                          onChange={(e) =>
                            updateActiveDraft((doc) => ({
                              ...doc,
                              wordGoal: Math.max(
                                100,
                                Number(e.target.value) || 500
                              ),
                            }))
                          }
                          className="w-full rounded-2xl border border-[#dfd3be] bg-[#fffdf9] px-3.5 py-2 text-sm font-semibold text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                        />
                        <p className="mt-2 text-[11px] text-[#6e6457]">
                          Actualiza la barra superior de progreso.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Título editable */}
                  <input
                    type="text"
                    aria-label="Título del manuscrito"
                    value={activeDraft.title}
                    onChange={(e) =>
                      updateActiveDraft((doc) => ({
                        ...doc,
                        title: e.target.value,
                      }))
                    }
                    placeholder="Escribe el título de tu obra o capítulo..."
                    className="w-full bg-transparent font-heading text-2xl font-bold text-[#1f1d1b] placeholder:text-[#a89c8c] focus:outline-none sm:text-3xl"
                  />

                  {/* Hoja amplia de redacción */}
                  <div className="mt-5 rounded-3xl border border-[#ece2d0] bg-[#fcf9f2] p-6 sm:p-9">
                    {activeDraft.dropCap &&
                      currentPageText.trim().length > 0 && (
                        <div className="mb-5 flex items-start gap-3 border-b border-[#e6dccb] pb-4">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f3e5d8] font-serif text-2xl font-bold text-[#9a3412]">
                            {currentPageText.trim().charAt(0).toUpperCase()}
                          </span>
                          <p className="text-xs leading-relaxed text-[#6e6457]">
                            Vista previa editorial activa · Página{' '}
                            {activePageIndex + 1} de {activeDraft.pages.length}{' '}
                            ({countWords(currentPageText)} palabras en esta
                            página).
                          </p>
                        </div>
                      )}

                    <textarea
                      aria-label="Contenido de la página"
                      rows={16}
                      value={currentPageText}
                      onChange={(e) => handlePageContentChange(e.target.value)}
                      placeholder="Empieza a redactar aquí tu historia, ensayo o capítulo..."
                      className={`w-full resize-y bg-transparent text-[#1f1d1b] placeholder:text-[#9c9080] focus:outline-none ${fontFamilyClass} ${fontSizeClass} ${alignClass}`}
                    />
                  </div>

                  {/* Tira inferior de páginas */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e8da] pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6e6457]">
                        <BookOpen className="h-3.5 w-3.5 text-[#b4532a]" />
                        Páginas:
                      </span>

                      {activeDraft.pages.map((_, index) => {
                        const isSelected = index === activePageIndex;
                        return (
                          <button
                            key={`${activeDraft.id}-page-${index}`}
                            type="button"
                            onClick={() => setActivePageIndex(index)}
                            className={`h-8 min-w-8 rounded-xl px-2.5 text-xs font-bold transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#b4532a] text-[#fffdf9]'
                                : 'border border-[#e2d7c3] bg-[#fcf9f2] text-[#5c5349] hover:border-[#b4532a]'
                            }`}
                          >
                            {index + 1}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={handleAddPage}
                        className="inline-flex h-8 items-center gap-1 rounded-xl border border-dashed border-[#cbbba2] bg-[#fffdf9] px-3 text-xs font-semibold text-[#9a3412] hover:border-[#b4532a] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Nueva página</span>
                      </button>

                      {activeDraft.pages.length > 1 && (
                        <button
                          type="button"
                          onClick={handleRemoveCurrentPage}
                          className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#e6dccb] bg-[#fcf9f2] px-2.5 text-xs font-medium text-[#6e6457] hover:border-red-300 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Quitar pág.</span>
                        </button>
                      )}
                    </div>

                    <span className="text-xs text-[#6e6457]">
                      Guardado automático en este navegador
                    </span>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </section>
    </BookstoreTemplate>
  );
}