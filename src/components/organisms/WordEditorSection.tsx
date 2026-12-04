'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  Bold,
  Check,
  Clock,
  Copy,
  Download,
  FilePlus2,
  Heading2,
  Italic,
  List,
  Quote,
  Save,
  Trash2,
  Underline,
} from 'lucide-react';
import { STORE_MEDIA } from '@/data/booksData';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';
import { GifMedia } from '@/components/atoms/GifMedia';
import { Button } from '@/components/atoms/Button';
import { Badge } from '@/components/atoms/Badge';

interface EditorDraft {
  id: string;
  title: string;
  author: string;
  category: string;
  fontFamily: string;
  htmlContent: string;
  savedAt: string;
}

const INITIAL_EDITOR_HTML =
  '<p><span class="dropcap">E</span>l taller permanecía en calma cuando la primera luz atravesaba los cristales esmerilados. Sobre la mesa, las páginas aguardaban el ritmo de una nueva historia.</p><blockquote>«Escribir es ordenar la memoria y darle forma en el papel.»</blockquote><p>Usa la barra superior para cambiar tipografía, tamaño de letra, citas, subtítulos o listas.</p>';

export const WordEditorSection: React.FC = () => {
  const editorRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef<boolean>(false);

  const [title, setTitle] = useState<string>('El Encuentro de Medianoche');
  const [author, setAuthor] = useState<string>('');
  const [category, setCategory] = useState<string>('Ficción');
  const [fontFamily, setFontFamily] = useState<string>('font-body');
  const [fontSizePx, setFontSizePx] = useState<number>(17);
  const [drafts, setDrafts] = useState<EditorDraft[]>([]);
  const [wordCount, setWordCount] = useState<number>(0);
  const [charCount, setCharCount] = useState<number>(0);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);

  const recalculateStats = () => {
    const el = editorRef.current;
    if (!el) return;
    const raw = (el.innerText || '').trim();
    setCharCount(raw.length);
    setWordCount(raw === '' ? 0 : raw.split(/\s+/).length);
  };

  useEffect(() => {
    if (!initializedRef.current && editorRef.current) {
      editorRef.current.innerHTML = INITIAL_EDITOR_HTML;
      initializedRef.current = true;
      const raw = (editorRef.current.innerText || '').trim();
      setCharCount(raw.length);
      setWordCount(raw === '' ? 0 : raw.split(/\s+/).length);
    }
  }, []);

  const applyFormat = (command: string, value?: string) => {
    if (!editorRef.current || typeof document === 'undefined') return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    recalculateStats();
  };

  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const handleSaveDraft = () => {
    if (!editorRef.current) return;
    const draft: EditorDraft = {
      id: `draft-${Date.now()}`,
      title: title.trim() || 'Manuscrito sin título',
      author: author.trim() || 'Autor/a',
      category,
      fontFamily,
      htmlContent: editorRef.current.innerHTML,
      savedAt: new Date().toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setDrafts((prev) => [draft, ...prev]);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleCopyText = async () => {
    if (!editorRef.current || typeof navigator === 'undefined') return;
    const plain = editorRef.current.innerText || '';
    try {
      await navigator.clipboard.writeText(`${title}\n\n${plain}`);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // Fallback silencioso si el navegador bloquea el portapapeles
    }
  };

  const handleDownloadTxt = () => {
    if (!editorRef.current || typeof document === 'undefined') return;
    const plain = `${title}\nAutor: ${author || 'Autor/a'}\nCategoría: ${category}\n\n${editorRef.current.innerText || ''}`;
    const blob = new Blob([plain], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(title || 'borrador').toLowerCase().replace(/\s+/g, '-')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadDraft = (draft: EditorDraft) => {
    setTitle(draft.title);
    setAuthor(draft.author);
    setCategory(draft.category);
    setFontFamily(draft.fontFamily);
    if (editorRef.current) {
      editorRef.current.innerHTML = draft.htmlContent;
      recalculateStats();
    }
  };

  const handleDeleteDraft = (id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
  };

  const handleNewDoc = () => {
    setTitle('Nuevo manuscrito');
    if (editorRef.current) {
      editorRef.current.innerHTML = '<p><br></p>';
      recalculateStats();
      editorRef.current.focus();
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <RevealOnScroll>
        <div className="overflow-hidden rounded-3xl border border-[#dfd5c3] bg-[#f4ede0] shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dfd5c3] bg-[#fffdf9] px-5 py-3">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => applyFormat('bold')}
                aria-label="Negrita"
                className="cursor-pointer rounded-lg p-2 text-[#36322e] hover:bg-[#f4ede0]"
              >
                <Bold className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyFormat('italic')}
                aria-label="Cursiva"
                className="cursor-pointer rounded-lg p-2 text-[#36322e] hover:bg-[#f4ede0]"
              >
                <Italic className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyFormat('underline')}
                aria-label="Subrayado"
                className="cursor-pointer rounded-lg p-2 text-[#36322e] hover:bg-[#f4ede0]"
              >
                <Underline className="h-4 w-4" />
              </button>
              <span className="mx-1 h-5 w-px bg-[#e6dccb]" />
              <button
                type="button"
                onClick={() => applyFormat('formatBlock', 'h3')}
                aria-label="Subtítulo"
                className="cursor-pointer rounded-lg p-2 text-[#36322e] hover:bg-[#f4ede0]"
              >
                <Heading2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyFormat('formatBlock', 'blockquote')}
                aria-label="Cita"
                className="cursor-pointer rounded-lg p-2 text-[#36322e] hover:bg-[#f4ede0]"
              >
                <Quote className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyFormat('insertUnorderedList')}
                aria-label="Lista"
                className="cursor-pointer rounded-lg p-2 text-[#36322e] hover:bg-[#f4ede0]"
              >
                <List className="h-4 w-4" />
              </button>
              <span className="mx-1 h-5 w-px bg-[#e6dccb]" />
              <button
                type="button"
                onClick={() => applyFormat('justifyLeft')}
                aria-label="Alinear izquierda"
                className="cursor-pointer rounded-lg p-2 text-[#36322e] hover:bg-[#f4ede0]"
              >
                <AlignLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyFormat('justifyCenter')}
                aria-label="Centrar"
                className="cursor-pointer rounded-lg p-2 text-[#36322e] hover:bg-[#f4ede0]"
              >
                <AlignCenter className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={handleCopyText}>
                {copiedNotice ? (
                  <Check className="h-3.5 w-3.5 text-[#4d7c6f]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedNotice ? 'Copiado' : 'Copiar'}
              </Button>
              <Button variant="secondary" size="sm" onClick={handleDownloadTxt}>
                <Download className="h-3.5 w-3.5" />
                TXT
              </Button>
              <Button variant="secondary" size="sm" onClick={handleNewDoc}>
                <FilePlus2 className="h-3.5 w-3.5" />
                Nuevo
              </Button>
              <Button variant="terracotta" size="sm" onClick={handleSaveDraft}>
                <Save className="h-3.5 w-3.5" />
                {savedNotice ? 'Guardado' : 'Guardar borrador'}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <aside className="space-y-5 border-b border-[#dfd5c3] bg-[#f7f2e7] p-5 lg:col-span-4 lg:border-b-0 lg:border-r">
              <div className="rounded-2xl border border-[#e6dccb] bg-[#fffdf9] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#b4532a]">
                  Métricas del Texto
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-[#fbf8f2] p-2.5 text-center">
                    <p className="font-heading text-lg font-bold text-[#1f1d1b]">
                      {wordCount}
                    </p>
                    <p className="text-[11px] text-[#6e6457]">Palabras</p>
                  </div>
                  <div className="rounded-xl bg-[#fbf8f2] p-2.5 text-center">
                    <p className="font-heading text-lg font-bold text-[#1f1d1b]">
                      {charCount}
                    </p>
                    <p className="text-[11px] text-[#6e6457]">Caracteres</p>
                  </div>
                  <div className="rounded-xl bg-[#fbf8f2] p-2.5 text-center">
                    <p className="inline-flex items-center justify-center gap-1 font-heading text-lg font-bold text-[#4d7c6f]">
                      <Clock className="h-3.5 w-3.5" />
                      {readingMinutes}m
                    </p>
                    <p className="text-[11px] text-[#6e6457]">Lectura</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-[#e6dccb] bg-[#fffdf9] p-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6e6457]">
                    Título de la obra
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dfd5c3] bg-[#fbf8f2] px-3 py-1.5 text-sm font-semibold text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6e6457]">
                      Autor/a
                    </label>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="Tu nombre"
                      className="mt-1 w-full rounded-xl border border-[#dfd5c3] bg-[#fbf8f2] px-3 py-1.5 text-xs text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6e6457]">
                      Género
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dfd5c3] bg-[#fbf8f2] px-3 py-1.5 text-xs text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                    >
                      <option value="Ficción">Ficción</option>
                      <option value="Fantasía">Fantasía</option>
                      <option value="Ciencia Ficción">Ciencia Ficción</option>
                      <option value="Ensayo">Ensayo</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6e6457]">
                      Fuente
                    </label>
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dfd5c3] bg-[#fbf8f2] px-3 py-1.5 text-xs text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                    >
                      <option value="font-body">Plus Jakarta Sans</option>
                      <option value="font-heading">Space Grotesk</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6e6457]">
                      Tamaño ({fontSizePx}px)
                    </label>
                    <input
                      type="range"
                      min={15}
                      max={24}
                      value={fontSizePx}
                      onChange={(e) => setFontSizePx(Number(e.target.value))}
                      className="mt-2.5 w-full cursor-pointer accent-[#b4532a]"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#e6dccb] bg-[#fffdf9] p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-sm font-bold text-[#1f1d1b]">
                    Borradores Guardados
                  </h2>
                  <Badge variant="sage">{drafts.length}</Badge>
                </div>
                {drafts.length === 0 ? (
                  <p className="mt-2 text-xs text-[#6e6457]">
                    Guarda borradores para recuperarlos en esta sesión.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {drafts.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#e6dccb] bg-[#fbf8f2] p-2.5 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => handleLoadDraft(d)}
                          className="cursor-pointer truncate text-left font-semibold text-[#1f1d1b] hover:text-[#b4532a]"
                        >
                          {d.title} ({d.savedAt})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDraft(d.id)}
                          aria-label="Borrar borrador"
                          className="cursor-pointer text-[#9a3412] hover:opacity-80"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <GifMedia
                src={STORE_MEDIA.heroReadingGif}
                alt="Animación de lectura y escritura"
                width={380}
                height={200}
                className="h-36 w-full"
              />
            </aside>

            <div className="p-5 sm:p-8 lg:col-span-8">
              <div className="mx-auto max-w-3xl rounded-2xl border border-[#e6dccb] bg-[#fffdf9] px-6 py-8 shadow-2xs sm:px-12">
                <div className="mb-6 text-center">
                  <Badge variant="terracotta" className="mb-2">
                    {category}
                  </Badge>
                  <h1 className="font-heading text-3xl font-bold text-[#1f1d1b] sm:text-4xl">
                    {title || 'Manuscrito sin título'}
                  </h1>
                  <p className="mt-1 text-sm text-[#6e6457]">
                    por {author.trim() || 'Autor/a invitado/a'}
                  </p>
                </div>

                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={recalculateStats}
                  style={{ fontSize: `${fontSizePx}px` }}
                  aria-label="Hoja de redacción de texto"
                  className={`min-h-[380px] leading-8 text-[#1f1d1b] focus:outline-none ${fontFamily} [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-[#b4532a] [&_blockquote]:bg-[#fbf8f2] [&_blockquote]:px-4 [&_blockquote]:py-2 [&_blockquote]:italic [&_blockquote]:text-[#4a4238] [&_h3]:mb-3 [&_h3]:mt-5 [&_h3]:font-heading [&_h3]:text-xl [&_h3]:font-bold [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_.dropcap]:float-left [&_.dropcap]:mr-3 [&_.dropcap]:font-heading [&_.dropcap]:text-5xl [&_.dropcap]:font-bold [&_.dropcap]:leading-none [&_.dropcap]:text-[#b4532a]`}
                />
              </div>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};