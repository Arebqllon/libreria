// src/components/organisms/PaymentGatewayModal.tsx
'use client';

import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  Smartphone,
  X,
} from 'lucide-react';
import { CartItem } from '@/types/bookstore';
import { useBookstore } from '@/context/BookstoreContext';

type PaymentMethod = 'card' | 'pse' | 'nequi';

interface OrderReceipt {
  reference: string;
  totalPaid: number;
  methodLabel: string;
  unlockedTitle: string | null;
}

const COLOMBIAN_BANKS = [
  'Bancolombia',
  'Davivienda',
  'BBVA Colombia',
  'Banco de Bogotá',
  'Banco de Occidente',
  'Scotiabank Colpatria',
] as const;

function formatCop(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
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

export const PaymentGatewayModal: React.FC = () => {
  const {
    cart,
    isPaymentModalOpen,
    closePaymentModal,
    completeCheckout,
    setActiveReadingBook,
  } = useBookstore();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');

  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardExpiry, setCardExpiry] = useState<string>('');
  const [cardCvv, setCardCvv] = useState<string>('');

  const [bankName, setBankName] = useState<string>(COLOMBIAN_BANKS[0]);
  const [documentType, setDocumentType] = useState<'CC' | 'CE' | 'NIT'>('CC');
  const [documentNumber, setDocumentNumber] = useState<string>('');

  const [nequiPhone, setNequiPhone] = useState<string>('');

  const [errorMessage, setErrorMessage] = useState<string>('');
  const [snapshotItems, setSnapshotItems] = useState<CartItem[]>([]);
  const [orderReceipt, setOrderReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (isPaymentModalOpen && !orderReceipt) {
      const current = cart.length > 0 ? cart : readStoredCart();
      setSnapshotItems(current);
    }
  }, [isPaymentModalOpen, cart, orderReceipt]);

  useEffect(() => {
    if (!isPaymentModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setErrorMessage('');
        setOrderReceipt(null);
        closePaymentModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaymentModalOpen, closePaymentModal]);

  if (!isPaymentModalOpen) return null;

  const activeItems = (cart.length > 0 ? cart : snapshotItems).filter(
    (item) => item && item.book && typeof item.book.title === 'string'
  );

  const subtotal = activeItems.reduce(
    (sum, item) => sum + (item.book.price || 0) * (item.quantity || 1),
    0
  );

  const validatePaymentFields = (): string | null => {
    if (!orderReceipt && activeItems.length === 0) {
      return 'No hay libros para procesar en la pasarela de pago.';
    }
    if (!customerName.trim()) {
      return 'Ingresa tu nombre completo.';
    }
    if (!customerEmail.includes('@') || !customerEmail.includes('.')) {
      return 'Ingresa un correo electrónico válido.';
    }

    if (paymentMethod === 'card') {
      const cleanCard = cardNumber.replace(/\D/g, '');
      const cleanCvv = cardCvv.replace(/\D/g, '');
      if (cleanCard.length < 15) {
        return 'Ingresa un número de tarjeta válido (15 o 16 dígitos).';
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
        return 'Ingresa una fecha de vencimiento válida en formato MM/AA.';
      }
      if (cleanCvv.length < 3) {
        return 'Ingresa el código CVV de 3 o 4 dígitos.';
      }
    }

    if (paymentMethod === 'pse') {
      if (!bankName) {
        return 'Selecciona una entidad bancaria para PSE.';
      }
      if (documentNumber.replace(/\D/g, '').length < 6) {
        return 'Ingresa tu número de documento para la transferencia PSE.';
      }
    }

    if (paymentMethod === 'nequi') {
      const cleanPhone = nequiPhone.replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        return 'Ingresa tu número celular Nequi de 10 dígitos.';
      }
    }

    return null;
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validatePaymentFields();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage('');
    const paidAmount = subtotal;
    const { unlockedBook } = completeCheckout();
    setSnapshotItems([]);

    if (unlockedBook) {
      setActiveReadingBook(unlockedBook);
    }

    const methodLabels: Record<PaymentMethod, string> = {
      card: `Tarjeta (${cardNumber.slice(-4) || '••••'})`,
      pse: `PSE · ${bankName}`,
      nequi: `Nequi · ${nequiPhone.trim()}`,
    };

    const generatedRef = `CL-${Math.floor(100000 + Math.random() * 900000)}`;

    setOrderReceipt({
      reference: generatedRef,
      totalPaid: paidAmount,
      methodLabel: methodLabels[paymentMethod],
      unlockedTitle: unlockedBook ? unlockedBook.title : null,
    });
  };

  const handleClose = () => {
    setErrorMessage('');
    setOrderReceipt(null);
    closePaymentModal();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
      className="fixed inset-0 z-999 flex items-center justify-center bg-[#1f1d1b]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Pasarela de Pago"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-6 text-[#1f1d1b] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#f0e8da] pb-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#b4532a]" />
            <h2 className="font-heading text-lg font-bold text-[#1f1d1b]">
              Pasarela de Pago
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar pasarela de pago"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e2d7c3] bg-[#fcf9f2] text-[#5c5349] transition-colors hover:border-[#b4532a] hover:text-[#1f1d1b] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {orderReceipt ? (
          <div className="mt-6 rounded-2xl border border-[#e6dccb] bg-[#fcf9f2] p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#2f5e52]" />
            <h3 className="mt-3 font-heading text-base font-bold text-[#1f1d1b]">
              Pago confirmado
            </h3>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-[#8a7d6b]">
              Referencia: {orderReceipt.reference}
            </p>
            <p className="mt-2 text-xs text-[#6e6457]">
              Método: <strong>{orderReceipt.methodLabel}</strong>
            </p>
            <p className="mt-1 text-xs text-[#6e6457]">
              Total procesado: <strong>{formatCop(orderReceipt.totalPaid)}</strong>
            </p>
            {orderReceipt.unlockedTitle && (
              <p className="mt-3 rounded-xl border border-[#f0e8da] bg-[#fffdf9] p-2.5 text-xs font-medium text-[#9a3412]">
                Lectura digital habilitada para: {orderReceipt.unlockedTitle}
              </p>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="mt-5 w-full rounded-full bg-[#b4532a] px-4 py-2.5 text-xs font-semibold text-[#fffdf9] transition-colors hover:bg-[#9a3412] cursor-pointer"
            >
              Volver a la librería
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckoutSubmit} className="mt-5 space-y-4">
            <div>
              <span className="block text-xs font-semibold text-[#5c5349]">
                Método de pago
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'card', label: 'Tarjeta' },
                    { id: 'pse', label: 'PSE' },
                    { id: 'nequi', label: 'Nequi' },
                  ] as const
                ).map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(method.id);
                      setErrorMessage('');
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      paymentMethod === method.id
                        ? 'border-[#b4532a] bg-[#b4532a] text-[#fffdf9]'
                        : 'border-[#e2d7c3] bg-[#fcf9f2] text-[#5c5349] hover:border-[#b4532a]'
                    }`}
                  >
                    {method.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nombre completo"
                className="h-9 w-full rounded-xl border border-[#e2d7c3] bg-[#fcf9f2] px-3 text-xs text-[#1f1d1b] placeholder-[#8a7d6b] focus:border-[#b4532a] focus:bg-[#fffdf9] focus:outline-none"
              />
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="Correo electrónico"
                className="h-9 w-full rounded-xl border border-[#e2d7c3] bg-[#fcf9f2] px-3 text-xs text-[#1f1d1b] placeholder-[#8a7d6b] focus:border-[#b4532a] focus:bg-[#fffdf9] focus:outline-none"
              />
            </div>

            {paymentMethod === 'card' && (
              <div className="space-y-2.5 rounded-2xl border border-[#ece2d0] bg-[#fcf9f2] p-3">
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) =>
                      setCardNumber(formatCardNumber(e.target.value))
                    }
                    placeholder="Número de tarjeta (0000 0000 0000 0000)"
                    className="h-9 w-full rounded-xl border border-[#e2d7c3] bg-[#fffdf9] px-3 pr-8 text-xs text-[#1f1d1b] placeholder-[#8a7d6b] focus:border-[#b4532a] focus:outline-none"
                  />
                  <CreditCard className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-[#8a7d6b]" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardExpiry}
                    onChange={(e) =>
                      setCardExpiry(formatExpiry(e.target.value))
                    }
                    placeholder="MM/AA"
                    className="h-9 w-full rounded-xl border border-[#e2d7c3] bg-[#fffdf9] px-3 text-xs text-[#1f1d1b] placeholder-[#8a7d6b] focus:border-[#b4532a] focus:outline-none"
                  />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) =>
                      setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                    }
                    placeholder="CVV"
                    className="h-9 w-full rounded-xl border border-[#e2d7c3] bg-[#fffdf9] px-3 text-xs text-[#1f1d1b] placeholder-[#8a7d6b] focus:border-[#b4532a] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'pse' && (
              <div className="space-y-2.5 rounded-2xl border border-[#ece2d0] bg-[#fcf9f2] p-3">
                <div className="relative">
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    aria-label="Seleccionar banco PSE"
                    className="h-9 w-full rounded-xl border border-[#e2d7c3] bg-[#fffdf9] px-3 pr-8 text-xs text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                  >
                    {COLOMBIAN_BANKS.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                  <Building2 className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-[#8a7d6b]" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={documentType}
                    onChange={(e) =>
                      setDocumentType(
                        e.target.value as 'CC' | 'CE' | 'NIT'
                      )
                    }
                    aria-label="Tipo de documento"
                    className="h-9 rounded-xl border border-[#e2d7c3] bg-[#fffdf9] px-2.5 text-xs text-[#1f1d1b] focus:border-[#b4532a] focus:outline-none"
                  >
                    <option value="CC">CC</option>
                    <option value="CE">CE</option>
                    <option value="NIT">NIT</option>
                  </select>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={documentNumber}
                    onChange={(e) =>
                      setDocumentNumber(e.target.value.replace(/\D/g, ''))
                    }
                    placeholder="Número de documento"
                    className="col-span-2 h-9 w-full rounded-xl border border-[#e2d7c3] bg-[#fffdf9] px-3 text-xs text-[#1f1d1b] placeholder-[#8a7d6b] focus:border-[#b4532a] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'nequi' && (
              <div className="space-y-2 rounded-2xl border border-[#ece2d0] bg-[#fcf9f2] p-3">
                <div className="relative">
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={nequiPhone}
                    onChange={(e) =>
                      setNequiPhone(
                        e.target.value.replace(/\D/g, '').slice(0, 10)
                      )
                    }
                    placeholder="Celular Nequi (ej. 3001234567)"
                    className="h-9 w-full rounded-xl border border-[#e2d7c3] bg-[#fffdf9] px-3 pr-8 text-xs text-[#1f1d1b] placeholder-[#8a7d6b] focus:border-[#b4532a] focus:outline-none"
                  />
                  <Smartphone className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-[#8a7d6b]" />
                </div>
                <p className="text-[11px] text-[#6e6457]">
                  Recibirás una notificación de aprobación en tu app Nequi.
                </p>
              </div>
            )}

            {errorMessage && (
              <p className="text-xs font-semibold text-[#9a3412]">
                {errorMessage}
              </p>
            )}

            <div className="space-y-1.5 border-t border-[#f0e8da] pt-3 text-xs text-[#5c5349]">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span>{formatCop(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Envío / Activación</span>
                <span className="font-semibold text-[#2f5e52]">Gratis</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#f0e8da] pt-2 text-sm font-bold text-[#1f1d1b]">
                <span>Total a pagar</span>
                <span>{formatCop(subtotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#b4532a] px-4 py-2.5 text-xs font-semibold text-[#fffdf9] transition-colors hover:bg-[#9a3412] cursor-pointer"
            >
              <CreditCard className="h-4 w-4" />
              <span>Pagar ahora</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default PaymentGatewayModal;