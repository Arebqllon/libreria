// src/app/sobre-nosotros/page.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Feather,
  Heart,
  Layers,
  PenTool,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BookstoreTemplate } from '@/components/templates/BookstoreTemplate';
import { EditorialImageFrame } from '@/components/molecules/EditorialImageFrame';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';
import { TiltCard3D } from '@/components/atoms/TiltCard3D';
import { FloatingPetalsBackground } from '@/components/atoms/FloatingPetalsBackground';
import { Button } from '@/components/atoms/Button';

const PILLARS = [
  {
    icon: BookOpen,
    title: 'Selección con criterio editorial',
    desc: 'Priorizamos obras memorables, traducciones cuidadas y ediciones físicas pensadas para perdurar en tu biblioteca personal.',
  },
  {
    icon: Feather,
    title: 'Comunidad que lee y escribe',
    desc: 'Integramos lectura en línea, favoritos en Mi Lista y redacción en un mismo espacio para acompañar a lectores y escritores.',
  },
  {
    icon: ShieldCheck,
    title: 'Atención cercana y envío ágil',
    desc: 'Empaque protector, acompañamiento en tus pedidos y opciones de pago claras desde el primer clic hasta tu puerta.',
  },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    href: '/categorias',
    icon: Layers,
    title: 'Explora por géneros',
    desc: 'Recorre categorías, descubre portadas y filtra títulos según tu estado de ánimo.',
    cta: 'Ir a Categorías',
  },
  {
    step: '02',
    href: '/lectura-online',
    icon: BookOpen,
    title: 'Lee con calma',
    desc: 'Sumérgete en capítulos con ambientación cuidada y una lectura cómoda sin distracciones.',
    cta: 'Abrir Lectura Online',
  },
  {
    step: '03',
    href: '/mi-lista',
    icon: Heart,
    title: 'Guarda y reseña',
    desc: 'Marca tus favoritos con el corazón rojo, organiza tu lista y escribe reseñas con calificaciones.',
    cta: 'Ver Mi Lista',
  },
  {
    step: '04',
    href: '/redactar',
    icon: PenTool,
    title: 'Escribe tus propias páginas',
    desc: 'Usa el taller de redacción con metas de palabras, múltiples páginas, notas y exportación.',
    cta: 'Ir a Redactar',
  },
];

const FAQS = [
  {
    q: '¿Cómo guardo libros en Mi Lista y escribo reseñas?',
    a: 'En Inicio o Categorías haz clic en el corazón de cualquier libro para marcarlo en rojo. Luego entra a Mi Lista para ver tu colección, filtrar, añadir a la bolsa y publicar reseñas con estrellas y criterios.',
  },
  {
    q: '¿Mis borradores en Redactar se conservan al recargar?',
    a: 'Sí. Todo lo que escribas en Redactar —títulos, páginas, notas de escena y metas de palabras— se guarda automáticamente en el almacenamiento local de tu navegador.',
  },
  {
    q: '¿Cómo funciona la compra de libros físicos y digitales?',
    a: 'Desde cualquier tarjeta o vista de libro puedes añadir ediciones a tu Bolsa, ajustar cantidades y revisar el resumen antes de confirmar tu pedido.',
  },
];

export default function SobreNosotrosPage() {
  const prefersReducedMotion = useReducedMotion();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <BookstoreTemplate>
      <FloatingPetalsBackground count={12} />

      <section className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Hero editorial: Historia + Marco de imagen */}
        <RevealOnScroll>
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-6 shadow-xs backdrop-blur-xs lg:grid-cols-12 lg:p-10"
          >
            <div className="space-y-4 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Página Sobre Nosotros</span>
              </span>
              <h1 className="font-heading text-3xl font-bold leading-tight text-[#1f1d1b] sm:text-4xl">
                Nuestra historia y vocación librera
              </h1>
              <p className="text-sm leading-relaxed text-[#5c5349] sm:text-base">
                <strong className="font-semibold text-[#1f1d1b]">
                  CasaLectora
                </strong>{' '}
                nació con la idea de unir la calidez de una librería de mesa de
                madera con herramientas digitales útiles: explorar categorías,
                leer capítulos en línea, guardar favoritos, redactar borradores y
                comprar sin complicaciones.
              </p>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-2xl border border-[#ece2d0] bg-[#fcf9f2] p-3.5">
                  <p className="font-heading text-xl font-extrabold text-[#b4532a]">
                    4 en 1
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6e6457]">
                    Catálogo, lectura, lista y taller
                  </p>
                </div>
                <div className="rounded-2xl border border-[#ece2d0] bg-[#fcf9f2] p-3.5">
                  <p className="font-heading text-xl font-extrabold text-[#1f1d1b]">
                    100%
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6e6457]">
                    Borradores y notas guardados
                  </p>
                </div>
                <div className="rounded-2xl border border-[#ece2d0] bg-[#fcf9f2] p-3.5">
                  <p className="font-heading text-xl font-extrabold text-[#4d7c6f]">
                    Editorial
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6e6457]">
                    Ritmo pausado y cálido
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <EditorialImageFrame
                src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80"
                alt="Estanterías de madera y espacio acogedor de lectura en CasaLectora"
                fallbackBg="#ead6c3"
                caption="Espacio de lectura, consulta y encuentro literario"
                className="h-72 sm:h-80"
              />
            </div>
          </motion.div>
        </RevealOnScroll>

        {/* Tres pilares principales */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <RevealOnScroll key={pillar.title} delay={idx * 0.06}>
                <TiltCard3D>
                  <div className="flex h-full flex-col justify-between rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-6 shadow-xs transition-all duration-300 hover:border-[#b4532a] hover:shadow-md">
                    <div>
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7e6de] text-[#b4532a]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="mt-4 font-heading text-lg font-bold text-[#1f1d1b]">
                        {pillar.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#5c5349]">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                </TiltCard3D>
              </RevealOnScroll>
            );
          })}
        </div>

        {/* Cómo vivir CasaLectora en 4 pasos */}
        <div className="mt-12 rounded-3xl border border-[#e6dccb] bg-[#f6f0e4]/85 p-6 sm:p-8">
          <RevealOnScroll>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#4d7c6f]">
                  Recorrido de la Casa
                </span>
                <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
                  Cómo aprovechar cada rincón
                </h2>
              </div>
              <p className="text-xs text-[#5c5349] sm:text-sm">
                Pasa de descubrir un libro a leerlo, guardarlo o escribir tu
                propia historia.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealOnScroll key={item.href} delay={idx * 0.05}>
                  <div className="flex h-full flex-col justify-between rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-5 shadow-xs transition-colors hover:border-[#b4532a]">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-heading text-xs font-extrabold tracking-widest text-[#b4532a]">
                          PASO {item.step}
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fcf9f2] text-[#9a3412] border border-[#ece2d0]">
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <h3 className="mt-4 font-heading text-base font-bold text-[#1f1d1b]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5c5349]">
                        {item.desc}
                      </p>
                    </div>

                    <Link
                      href={item.href}
                      className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#9a3412] hover:underline"
                    >
                      <span>{item.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>

        {/* Preguntas frecuentes + Llamado a la acción */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#e6dccb] bg-[#fffdf9]/95 p-6 shadow-xs lg:col-span-7 sm:p-8">
            <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
              Resolviendo Dudas
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b]">
              Preguntas frecuentes
            </h2>

            <div className="mt-5 space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={faq.q}
                    className="rounded-2xl border border-[#ece2d0] bg-[#fcf9f2] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqIndex(isOpen ? null : idx)
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left font-heading text-sm font-bold text-[#1f1d1b] cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#b4532a] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#ece2d0] px-4 py-3 text-xs leading-relaxed text-[#5c5349] sm:text-sm">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#e6dccb] bg-linear-to-br from-[#fffdf9] via-[#fcf7ee] to-[#f4e5d6] p-6 shadow-xs lg:col-span-5 sm:p-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#9a3412]">
                Empieza Hoy
              </span>
              <h2 className="mt-2 font-heading text-2xl font-bold text-[#1f1d1b]">
                Tu próxima lectura o historia te espera
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5c5349]">
                Explora el catálogo completo para encontrar nuevos títulos o abre
                el taller de redacción para darle forma a tus ideas.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/categorias">
                <Button variant="primary" size="md">
                  Explorar catálogo
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/redactar">
                <Button variant="secondary" size="md">
                  Abrir Redactar
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </BookstoreTemplate>
  );
}