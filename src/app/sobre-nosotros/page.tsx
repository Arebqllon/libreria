'use client';

import React from 'react';
import { BookOpen, Feather, Sparkles } from 'lucide-react';
import { STORE_MEDIA } from '@/data/booksData';
import { PageShellTemplate } from '@/components/templates/PageShellTemplate';
import { EditorialImageFrame } from '@/components/molecules/EditorialImageFrame';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';

export default function SobreNosotrosPage() {
  const values = [
    {
      icon: BookOpen,
      title: 'Selección con criterio editorial',
      text: 'Priorizamos obras memorables, traducciones cuidadas y ediciones físicas pensadas para perdurar.',
    },
    {
      icon: Feather,
      title: 'Comunidad que lee y escribe',
      text: 'Integramos lectura en línea y redacción en un mismo espacio para acompañar a lectores y escritores.',
    },
    {
      icon: Sparkles,
      title: 'Atención cercana y envío ágil',
      text: 'Empaque protector, acompañamiento en tus pedidos y opciones de pago claras.',
    },
  ];

  return (
    <PageShellTemplate>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                Página Sobre Nosotros
              </span>
              <h1 className="mt-1 font-heading text-3xl font-bold text-[#1f1d1b] sm:text-4xl">
                Nuestra historia y vocación librera
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#5c5349]">
                <strong className="text-[#1f1d1b]">Casa Lectora</strong> nació con la
                idea de unir la calidez de una librería de mesa de madera con
                herramientas digitales útiles: explorar categorías, leer capítulos en
                línea, redactar borradores y comprar sin complicaciones.
              </p>
            </div>
            <div className="lg:col-span-6">
              <EditorialImageFrame
                src={STORE_MEDIA.aboutLibraryImage}
                alt="Interior de la librería Casa Lectora"
                fallbackBg="#ead6c3"
                caption="Espacio de lectura, consulta y encuentro literario"
                className="h-72 w-full"
              />
            </div>
          </div>
        </RevealOnScroll>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {values.map((item, idx) => {
            const Icon = item.icon;
            return (
              <RevealOnScroll key={item.title} delay={idx * 0.08}>
                <div className="h-full rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7e6de] text-[#b4532a]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-heading text-lg font-bold text-[#1f1d1b]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#5c5349]">
                    {item.text}
                  </p>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </section>
    </PageShellTemplate>
  );
}