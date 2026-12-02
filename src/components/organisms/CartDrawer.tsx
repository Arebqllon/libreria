// src/components/organisms/CartDrawer.tsx
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, ShoppingBag, X } from 'lucide-react';
import { useBookstore } from '@/context/BookstoreContext';
import { CartItemRow } from '@/components/molecules/CartItemRow';
import { Button } from '@/components/atoms/Button';
import { Book } from '@/types/book';

interface CartEntry {
  book: Book & { price?: number };
  quantity?: number;
}

interface BookstoreContextExt {
  cartItems?: CartEntry[];
  isCartOpen?: boolean;
  setIsCartOpen?: (open: boolean) => void;
  setIsCheckoutOpen?: (open: boolean) => void;
  updateQuantity?: (bookId: string, quantity: number) => void;
  removeFromCart?: (bookId: string) => void;
}

export const CartDrawer: React.FC = () => {
  const bookstore = useBookstore() as unknown as BookstoreContextExt;

  const items: CartEntry[] = Array.isArray(bookstore.cartItems)
    ? bookstore.cartItems
    : [];
  const isOpen = Boolean(bookstore.isCartOpen);

  const subtotal = items.reduce(
    (sum: number, entry: CartEntry) =>
      sum + (entry.book.price ?? 0) * (entry.quantity ?? 1),
    0
  );

  const formattedSubtotal = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(subtotal);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => bookstore.setIsCartOpen?.(false)}
            className="fixed inset-0 bg-[#1f1d1b]/35 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#dfd5c3] bg-[#fbf8f2] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#e6dccb] bg-[#fffdf9] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#b4532a]" />
                <h3 className="font-heading text-lg font-bold text-[#1f1d1b]">
                  Bolsa de Compra
                </h3>
              </div>
              <button
                type="button"
                onClick={() => bookstore.setIsCartOpen?.(false)}
                aria-label="Cerrar bolsa"
                className="rounded-full p-2 text-[#5c5349] hover:bg-[#f4ede0] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-heading text-base font-bold text-[#1f1d1b]">
                    Tu bolsa está vacía
                  </p>
                  <p className="mt-1 text-xs text-[#6e6457]">
                    Añade títulos desde Categorías o Mi Lista para abrir la pasarela de
                    pago.
                  </p>
                </div>
              ) : (
                items.map((item: CartEntry, idx: number) => (
                  <CartItemRow
                    key={`${item.book.id}-${idx}`}
                    item={item as never}
                    onUpdateQuantity={bookstore.updateQuantity as never}
                    onRemove={bookstore.removeFromCart as never}
                  />
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#e6dccb] bg-[#fffdf9] p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-[#5c5349]">Subtotal</span>
                  <span className="font-heading text-2xl font-bold text-[#1f1d1b]">
                    {formattedSubtotal}
                  </span>
                </div>
                <Button
                  variant="terracotta"
                  size="lg"
                  onClick={() => {
                    bookstore.setIsCartOpen?.(false);
                    bookstore.setIsCheckoutOpen?.(true);
                  }}
                  className="w-full"
                >
                  <CreditCard className="h-4 w-4" />
                  Pasarela de Pago
                </Button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};