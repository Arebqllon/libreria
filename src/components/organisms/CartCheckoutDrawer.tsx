// src/components/organisms/CartCheckoutDrawer.tsx
'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem } from '@/types/bookstore';
import { useBookstore } from '@/context/BookstoreContext';

function formatCop(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

function readStoredCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem('casalectora_cart_items');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        Boolean(item.book) &&
        typeof item.book.title === 'string'
    );
  } catch {
    return [];
  }
}

export const CartCheckoutDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    closeCart,
    openPaymentModal,
    updateQuantity,
    removeFromCart,
  } = useBookstore();

  const [fallbackItems, setFallbackItems] = useState<CartItem[]>([]);

  useEffect(() => {
    if (isCartOpen) {
      setFallbackItems(readStoredCart());
    }
  }, [isCartOpen, cart]);

  if (!isCartOpen) return null;

  const sourceItems = cart.length > 0 ? cart : fallbackItems;
  const validItems = sourceItems.filter(
    (item) => item && item.book && typeof item.book.title === 'string'
  );

  const subtotal = validItems.reduce(
    (sum, item) => sum + (item.book.price || 0) * (item.quantity || 1),
    0
  );

  const totalUnits = validItems.reduce(
    (sum, item) => sum + (item.quantity || 1),
    0
  );

  return (
    <div
      data-casalectora-drawer="main"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeCart();
        }
      }}
      className="fixed inset-0 z-998 flex justify-end bg-[#1f1d1b]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de Compra"
    >
      <div className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#e6dccb] bg-[#fffdf9] p-6 text-[#1f1d1b] shadow-2xl">
        <div>
          <div className="flex items-center justify-between border-b border-[#f0e8da] pb-4">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5 text-[#b4532a]" />
              <h2 className="font-heading text-lg font-bold text-[#1f1d1b]">
                Bolsa de Compra ({totalUnits})
              </h2>
            </div>
            <button
              type="button"
              onClick={closeCart}
              aria-label="Cerrar bolsa"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e2d7c3] bg-[#fcf9f2] text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#1f1d1b] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {validItems.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-[#e2d7c3] bg-[#fcf9f2] p-6 text-center">
              <p className="font-heading text-sm font-bold text-[#1f1d1b]">
                Tu bolsa está vacía
              </p>
              <p className="mt-1 text-xs text-[#6e6457]">
                Añade títulos desde Categorías o Mi Lista para abrir la pasarela de pago.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {validItems.map((item, idx) => {
                const format = item.format ?? 'physical';
                const qty = item.quantity || 1;
                const unitPrice = item.book.price || 0;
                const itemKey = `${item.book.id}-${format}-${idx}`;
                return (
                  <li
                    key={itemKey}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#e6dccb] bg-[#fcf9f2] p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-heading text-sm font-bold text-[#1f1d1b]">
                        {item.book.title}
                      </p>
                      <p className="truncate text-xs text-[#6e6457]">
                        {item.book.author} ·{' '}
                        {format === 'online' ? 'Digital' : 'Físico'}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#9a3412]">
                        {formatCop(unitPrice * qty)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.book.id, qty - 1, format)
                        }
                        aria-label="Disminuir cantidad"
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e2d7c3] bg-[#fffdf9] text-[#5c5349] hover:border-[#b4532a] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold text-[#1f1d1b]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.book.id, qty + 1, format)
                        }
                        aria-label="Aumentar cantidad"
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e2d7c3] bg-[#fffdf9] text-[#5c5349] hover:border-[#b4532a] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.book.id, format)}
                        aria-label="Eliminar libro"
                        className="ml-1 flex h-7 w-7 items-center justify-center rounded-full text-[#8a7d6b] hover:bg-[#f0e8da] hover:text-[#9a3412] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {validItems.length > 0 && (
          <div className="mt-6 space-y-4 border-t border-[#f0e8da] pt-4">
            <div className="flex items-center justify-between text-sm font-bold text-[#1f1d1b]">
              <span>Subtotal</span>
              <span>{formatCop(subtotal)}</span>
            </div>

            <button
              type="button"
              onClick={openPaymentModal}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#b4532a] px-4 py-2.5 text-xs font-semibold text-[#fffdf9] transition-colors hover:bg-[#9a3412] cursor-pointer"
            >
              <span>Continuar al pago</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartCheckoutDrawer;