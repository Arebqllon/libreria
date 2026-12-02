'use client';

import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';
import { PageShellTemplate } from '@/components/templates/PageShellTemplate';
import { RevealOnScroll } from '@/components/atoms/RevealOnScroll';
import { Button } from '@/components/atoms/Button';

export default function ContactoPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <PageShellTemplate>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="grid grid-cols-1 gap-10 rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#b4532a]">
                Página Contacto
              </span>
              <h1 className="mt-1 font-heading text-3xl font-bold text-[#1f1d1b] sm:text-4xl">
                Escríbenos
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#5c5349]">
                Consultas sobre disponibilidad de títulos, envíos, pedidos o
                comentarios sobre el taller de escritura.
              </p>

              <div className="mt-6 space-y-3 text-sm text-[#4a4238]">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#b4532a]" />
                  <span>hola@casalectora.ejemplo</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#4d7c6f]" />
                  <span>Medellín &amp; Bello, Antioquia, Colombia</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              {sent ? (
                <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-[#c1dad0] bg-[#e3efe9]/60 p-8 text-center">
                  <CheckCircle2 className="h-10 w-10 text-[#2f594d]" />
                  <h2 className="mt-3 font-heading text-lg font-bold text-[#1f1d1b]">
                    Mensaje enviado
                  </h2>
                  <p className="mt-1 text-sm text-[#4a4238]">
                    Gracias por comunicarte con nosotros.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-4"
                    onClick={() => setSent(false)}
                  >
                    Enviar otro mensaje
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4238]">
                        Nombre
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Tu nombre"
                        className="mt-1 w-full rounded-2xl border border-[#dfd5c3] bg-[#fbf8f2] px-4 py-2.5 text-sm text-[#1f1d1b] focus:border-[#b4532a] focus:bg-[#fffdf9] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4238]">
                        Correo electrónico
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="correo@ejemplo.com"
                        className="mt-1 w-full rounded-2xl border border-[#dfd5c3] bg-[#fbf8f2] px-4 py-2.5 text-sm text-[#1f1d1b] focus:border-[#b4532a] focus:bg-[#fffdf9] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4a4238]">
                      Mensaje
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Escribe tu mensaje aquí..."
                      className="mt-1 w-full rounded-2xl border border-[#dfd5c3] bg-[#fbf8f2] px-4 py-2.5 text-sm text-[#1f1d1b] focus:border-[#b4532a] focus:bg-[#fffdf9] focus:outline-none"
                    />
                  </div>

                  <Button type="submit" variant="terracotta" size="md">
                    <Send className="h-4 w-4" />
                    Enviar mensaje
                  </Button>
                </form>
              )}
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </PageShellTemplate>
  );
}