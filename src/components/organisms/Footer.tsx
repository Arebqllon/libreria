import React from 'react';
import Link from 'next/link';
import { BookMarked } from 'lucide-react';

const FOOTER_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/categorias', label: 'Categorías' },
  { href: '/lectura-online', label: 'Lectura Online' },
  { href: '/redactar', label: 'Redactar' },
  { href: '/mi-lista', label: 'Mi Lista' },
  { href: '/sobre-nosotros', label: 'Sobre Nosotros' },
  { href: '/contacto', label: 'Contacto' },
];

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#e6dccb] bg-[#f4ede0]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#b4532a] text-[#fffdf9]">
            <BookMarked className="h-4 w-4" />
          </div>
          <div>
            <span className="font-heading text-base font-bold text-[#1f1d1b]">
              Casa Lectora
            </span>
            <p className="text-xs text-[#6e6457]">
              Librería editorial, lectura en línea y taller de escritura
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4 text-xs font-semibold text-[#5c5349]">
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-[#9a3412]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
};