// src/components/organisms/CheckoutModal.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, CreditCard, Lock, X } from 'lucide-react';
import { useBookstore } from '@/context/BookstoreContext';
import { Button } from '@/components/atoms/Button';

interface CheckoutCartItem {
  book: {
    id: string | number;
    title?: string;
    price?: number;
  };
  quantity?: number;
  format?: string;
  unlocksReading?: boolean;
}

interface CheckoutBookstoreContext {
  isCheckoutOpen?: boolean;
  setIsCheckoutOpen?: (open: boolean) => void;
  cartItems?: CheckoutCartItem[];
  items?: CheckoutCartItem[];
  clearCart?: () => void;
}

export const CheckoutModal: React.FC = () => {
  const router = useRouter();
  const bookstore = useBookstore() as unknown as CheckoutBookstoreContext;

  const isOpen = Boolean(bookstore?.isCheckoutOpen);
  const candidateItems = Array.isArray(bookstore?.items)
    ? bookstore.items
    : bookstore?.cartItems;
  const items: CheckoutCartItem[] = Array.isArray(candidateItems)
    ? candidateItems
    : [];

  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [paid, setPaid] = useState<boolean>(false);

  const subtotal = items.reduce(
    (acc: number, entry: CheckoutCartItem) =>
      acc + (entry?.book?.price ?? 0) * (entry?.quantity ?? 1),
    0
  );

  const formattedSubtotal = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(subtotal);

  const unlockPurchasedBooks = () => {
    try {
      const existingRaw = window.localStorage.getItem(
        'casalectora_unlocked_books'
      );
      const existing: string[] = existingRaw ? JSON.parse(existingRaw) : [];
      const idsToUnlock = new Set<string>(
        Array.isArray(existing) ? existing.map(String) : []
      );

      const pendingId = window.localStorage.getItem(
        'casalectora_pending_unlock'
      );
      if (pendingId) {
        idsToUnlock.add(String(pendingId));
        window.localStorage.removeItem('casalectora_pending_unlock');
      }

      for (const entry of items) {
        if (
          entry?.book?.id !== undefined &&
          (entry.format === 'online' || entry.unlocksReading)
        ) {
          idsToUnlock.add(String(entry.book.id));
        }
      }

      window.localStorage.setItem(
        'casalectora_unlocked_books',
        JSON.stringify(Array.from(idsToUnlock))
      );
    } catch {
      // Sin acceso a localStorage
    }
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    unlockPurchasedBooks();

    if (typeof bookstore?.clearCart === 'function') {
      bookstore.clearCart();
    }

    setPaid(true);
    setTimeout(() => {
      setPaid(false);
      bookstore?.setIsCheckoutOpen?.(false);
      router.push('/lectura-online');
    }, 900);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => bookstore?.setIsCheckoutOpen?.(false)}
            className="fixed inset-0 bg-[#1f1d1b]/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#e6dccb] bg-[#fcf9f2] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#e6dccb] bg-[#fffdf9] px-6 py-4">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#b4532a]" />
                <h3 className="font-heading text-base font-bold text-[#1f1d1b]">
                  Pasarela de Pago · CasaLectora
                </h3>
              </div>
              <button
                type="button"
                onClick={() => bookstore?.setIsCheckoutOpen?.(false)}
                aria-label="Cerrar pasarela"
                className="rounded-full p-1.5 text-[#5c5349] hover:bg-[#f4ede0] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {paid ? (
              <div className="p-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#2f5e52]" />
                <h4 className="mt-3 font-heading text-lg font-bold text-[#1f1d1b]">
                  Pago confirmado
                </h4>
                <p className="mt-1 text-xs text-[#6e6457]">
                  Desbloqueando tu lectura online y redirigiéndote...
                </p>
              </div>
            ) : (
              <form onSubmit={handleConfirmPayment} className="space-y-4 p-6">
                <div>
                  <label className="block text-xs font-semibold text-[#5c5349]">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Tu nombre"
                    className="mt-1 w-full rounded-2xl border border-[#dfd5c3] bg-[#fffdf9] px-4 py-2.5 text-sm text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5c5349]">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    className="mt-1 w-full rounded-2xl border border-[#dfd5c3] bg-[#fffdf9] px-4 py-2.5 text-sm text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-[#e6dccb] bg-[#fffdf9] px-4 py-3">
                  <span className="text-xs font-medium text-[#5c5349]">
                    Total a pagar ({items.length}{' '}
                    {items.length === 1 ? 'ítem' : 'ítems'})
                  </span>
                  <span className="font-heading text-lg font-bold text-[#1f1d1b]">
                    {formattedSubtotal}
                  </span>
                </div>

                <Button
                  type="submit"
                  variant="terracotta"
                  size="lg"
                  className="w-full"
                >
                  <CreditCard className="h-4 w-4" />
                  Confirmar Pago
                </Button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};