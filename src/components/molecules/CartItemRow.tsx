// src/components/molecules/CartItemRow.tsx
'use client';

import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem, PurchaseFormat } from '@/types/bookstore';

export interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (
    bookId: string,
    quantity: number,
    format?: PurchaseFormat
  ) => void;
  onRemove: (bookId: string, format?: PurchaseFormat) => void;
}

function formatCop(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const CartItemRow: React.FC<CartItemRowProps> = ({
  item,
  onUpdateQuantity,
  onRemove,
}) => {
  const format: PurchaseFormat = item.format ?? 'physical';
  const coverTone = item.book.coverTone ?? '#b4532a';
  const spineTone = item.book.spineTone ?? '#6e2f14';
  const lineTotal = item.book.price * item.quantity;

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#e6dccb] bg-[#fcf9f2] p-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div
          className="h-12 w-9 shrink-0 rounded-md border border-[#e2d7c3] shadow-xs"
          style={{
            background: `linear-gradient(90deg, ${spineTone} 0%, ${spineTone} 22%, ${coverTone} 22%, ${coverTone} 100%)`,
          }}
          aria-hidden="true"
        />

        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-sm font-bold text-[#1f1d1b]">
            {item.book.title}
          </p>
          <p className="truncate text-xs text-[#6e6457]">
            {item.book.author} · {format === 'online' ? 'Digital' : 'Físico'}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[#9a3412]">
            {formatCop(lineTotal)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() =>
            onUpdateQuantity(item.book.id, item.quantity - 1, format)
          }
          aria-label="Disminuir cantidad"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e2d7c3] bg-[#fffdf9] text-[#5c5349] transition-colors hover:border-[#b4532a] cursor-pointer"
        >
          <Minus className="h-3 w-3" />
        </button>
        <span className="w-5 text-center text-xs font-bold text-[#1f1d1b]">
          {item.quantity}
        </span>
        <button
          type="button"
          onClick={() =>
            onUpdateQuantity(item.book.id, item.quantity + 1, format)
          }
          aria-label="Aumentar cantidad"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e2d7c3] bg-[#fffdf9] text-[#5c5349] transition-colors hover:border-[#b4532a] cursor-pointer"
        >
          <Plus className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={() => onRemove(item.book.id, format)}
          aria-label="Eliminar libro"
          className="ml-1 flex h-7 w-7 items-center justify-center rounded-full text-[#8a7d6b] transition-colors hover:bg-[#f0e8da] hover:text-[#9a3412] cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default CartItemRow;