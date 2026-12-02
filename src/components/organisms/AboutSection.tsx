import React from 'react';
import { BookOpen, Feather, Sparkles } from 'lucide-react';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';

export const AboutSection: React.FC = () => {
  const pillars = [
    {
      icon: BookOpen,
      title: 'Curaduría editorial cuidada',
      description:
        'Seleccionamos novelas, clásicos anotados, ciencia ficción y libros de diseño con énfasis en la calidad de la edición.',
    },
    {
      icon: Feather,
      title: 'Espacio para nuevos autores',
      description:
        'Creemos en el diálogo entre lectura y escritura: cada lector puede redactar, dar formato y guardar sus propios borradores.',
    },
    {
      icon: Sparkles,
      title: 'Lectura cómoda y sin distracciones',
      description:
        'Tonos cálidos inspirados en el papel, tipografía legible y compra sencilla con envío directo a domicilio.',
    },
  ];

  return (
    <section
      id="sobre-nosotros"
      className="border-b border-[#e6dccb] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
              Sección Sobre Nosotros
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#1f1d1b] sm:text-3xl">
              Una librería pensada como refugio de lectura y creación
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5c5349]">
              En <strong className="text-[#1f1d1b]">Casa Lectora</strong> reunimos el
              encanto de las librerías de siempre con herramientas digitales
              prácticas: descubrir títulos por categoría, probar capítulos en línea,
              armar tu lista personal y escribir tus propias páginas.
            </p>
          </div>
        </RevealOnScroll>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <RevealOnScroll key={pillar.title} delay={idx * 0.08}>
                <div className="h-full rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7e6de] text-[#b4532a]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-[#1f1d1b]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5c5349]">
                    {pillar.description}
                  </p>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
};