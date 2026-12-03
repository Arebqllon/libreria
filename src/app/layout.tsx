// src/app/layout.tsx
import type { Metadata } from 'next';
import { Space_Grotesk, Plus_Jakarta_Sans, Newsreader } from 'next/font/google';
import { BookstoreProvider } from '@/context/BookstoreContext';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-heading',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
});

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-reader-serif',
});

export const metadata: Metadata = {
  title: 'Librería Páginas — Biblioteca 3D',
  description: 'Catálogo, lectura online, redacción y lista personal.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${newsreader.variable}`}
    >
      <body className="font-body antialiased">
        <BookstoreProvider>{children}</BookstoreProvider>
      </body>
    </html>
  );
}