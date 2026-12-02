// src/components/organisms/Navbar.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, ShoppingBag } from 'lucide-react';
import { SearchBar } from '@/components/molecules/SearchBar';
import { useBookstore } from '@/context/BookstoreContext';

interface NavLinkItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavLinkItem[] = [
  { label: 'Inicio', href: '/' },
  { label: 'Categorías', href: '/categorias' },
  { label: 'Lectura Online', href: '/lectura-online' },
  { label: 'Mi Lista', href: '/mi-lista' },
  { label: 'Redactar', href: '/redactar' },
  { label: 'Sobre Nosotros', href: '/sobre-nosotros' },
];

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { cart, openCart } = useBookstore();

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#e6dccb] bg-[#fffdf9]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-heading text-lg font-bold tracking-tight text-[#1f1d1b] transition-colors hover:text-[#b4532a]"
          >
            <BookOpen className="h-5 w-5 text-[#b4532a]" />
            <span>CasaLectora</span>
          </Link>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#b4532a] text-[#fffdf9]'
                      : 'text-[#5c5349] hover:bg-[#f5efe4] hover:text-[#1f1d1b]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="order-3 w-full md:order-2 md:w-64 xl:w-72">
          <SearchBar />
        </div>

        <div className="order-2 flex items-center gap-2 md:order-3">
          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir bolsa de compras"
            className="inline-flex items-center gap-2 rounded-full border border-[#e2d7c3] bg-[#fcf9f2] px-4 py-2 text-xs font-semibold text-[#1f1d1b] transition-colors hover:border-[#b4532a] hover:bg-[#fffdf9] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#b4532a]" />
            <span>Bolsa</span>
            {totalItems > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#b4532a] px-1.5 text-[11px] font-bold text-[#fffdf9]">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;