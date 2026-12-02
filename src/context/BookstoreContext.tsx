// src/context/BookstoreContext.tsx
'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Book, CartItem, PurchaseFormat } from '@/types/bookstore';
import {
  CatalogBook,
  FALLBACK_SUBJECT_BOOKS,
  fetchOpenLibrarySubjectCatalog,
} from '@/services/openLibraryCatalog';
import { CartCheckoutDrawer } from '@/components/organisms/CartCheckoutDrawer';
import { PaymentGatewayModal } from '@/components/organisms/PaymentGatewayModal';

const CART_STORAGE_KEY = 'casalectora_cart_items';

interface BookstoreContextValue {
  books: CatalogBook[];
  isLoadingBooks: boolean;
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  openCart: () => void;
  closeCart: () => void;
  isPaymentModalOpen: boolean;
  openPaymentModal: () => void;
  closePaymentModal: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeReadingBook: Book | null;
  setActiveReadingBook: (book: Book | null) => void;
  savedBookIds: string[];
  isBookSaved: (bookId: string) => boolean;
  toggleSavedBook: (bookId: string) => void;
  unlockedBookIds: string[];
  isBookUnlocked: (bookId: string) => boolean;
  unlockBook: (bookId: string) => void;
  pendingReturnBookId: string | null;
  setPendingReturnBookId: (bookId: string | null) => void;
  addToCart: (
    book: Book,
    options?: {
      format?: PurchaseFormat;
      unlocksReading?: boolean;
      openDrawer?: boolean;
    }
  ) => void;
  buyOnlineAndGoToCart: (book: Book) => void;
  completeCheckout: () => { unlockedBook: Book | null };
  removeFromCart: (bookId: string, format?: PurchaseFormat) => void;
  updateQuantity: (
    bookId: string,
    quantity: number,
    format?: PurchaseFormat
  ) => void;
  clearCart: () => void;
}

const BookstoreContext = createContext<BookstoreContextValue | undefined>(
  undefined
);

function isExcludedBook(book?: Partial<Book> | null): boolean {
  if (!book) return false;
  const title = (book.title ?? '').trim().toLowerCase();
  const author = (book.author ?? '').trim().toLowerCase();
  return title === 'meditations' && author.includes('marcus aurelius');
}

function sanitizeBooks<T extends Book>(items: T[]): T[] {
  return items.filter((book) => !isExcludedBook(book));
}

function readCartFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        Boolean(entry.book) &&
        typeof entry.book.title === 'string' &&
        !isExcludedBook(entry.book)
    );
  } catch {
    return [];
  }
}

function writeCartToStorage(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(items.filter((item) => !isExcludedBook(item.book)))
    );
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export const BookstoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const initialBooks = useMemo(
    () => sanitizeBooks(FALLBACK_SUBJECT_BOOKS),
    []
  );

  const [books, setBooks] = useState<CatalogBook[]>(initialBooks);
  const [isLoadingBooks, setIsLoadingBooks] = useState<boolean>(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeReadingBook, setActiveReadingBook] = useState<Book | null>(
    initialBooks[0] ?? null
  );
  const [savedBookIds, setSavedBookIds] = useState<string[]>([]);
  const [unlockedBookIds, setUnlockedBookIds] = useState<string[]>([]);
  const [pendingReturnBookId, setPendingReturnBookId] = useState<string | null>(
    null
  );

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const openPaymentModal = useCallback(() => {
    setIsCartOpen(false);
    setIsPaymentModalOpen(true);
  }, []);
  const closePaymentModal = useCallback(() => setIsPaymentModalOpen(false), []);

  useEffect(() => {
    const storedCart = readCartFromStorage();
    writeCartToStorage(storedCart);
    if (storedCart.length > 0) {
      setCart(storedCart);
    }
  }, []);

  useEffect(() => {
    writeCartToStorage(cart);
  }, [cart]);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoadingBooks(true);

    fetchOpenLibrarySubjectCatalog(controller.signal)
      .then((catalog) => {
        if (controller.signal.aborted) return;
        const cleanedCatalog = sanitizeBooks(catalog);
        setBooks(cleanedCatalog);
        setActiveReadingBook((prev) =>
          prev && !isExcludedBook(prev) ? prev : cleanedCatalog[0] ?? null
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setBooks(initialBooks);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingBooks(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [initialBooks]);

  useEffect(() => {
    try {
      const savedList = window.localStorage.getItem('casalectora_saved_books');
      if (savedList) {
        const parsed = JSON.parse(savedList);
        if (Array.isArray(parsed)) {
          const excludedIds = new Set(
            FALLBACK_SUBJECT_BOOKS.filter((b) => isExcludedBook(b)).map(
              (b) => b.id
            )
          );
          setSavedBookIds(
            parsed.filter(
              (id): id is string =>
                typeof id === 'string' && !excludedIds.has(id)
            )
          );
        }
      }
      const unlocked = window.localStorage.getItem(
        'casalectora_unlocked_books'
      );
      if (unlocked) {
        const parsed = JSON.parse(unlocked);
        if (Array.isArray(parsed)) {
          const excludedIds = new Set(
            FALLBACK_SUBJECT_BOOKS.filter((b) => isExcludedBook(b)).map(
              (b) => b.id
            )
          );
          setUnlockedBookIds(
            parsed.filter(
              (id): id is string =>
                typeof id === 'string' && !excludedIds.has(id)
            )
          );
        }
      }
    } catch {
      // Ignorar errores de almacenamiento en modo privado
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'casalectora_saved_books',
        JSON.stringify(savedBookIds)
      );
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [savedBookIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'casalectora_unlocked_books',
        JSON.stringify(unlockedBookIds)
      );
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [unlockedBookIds]);

  const isBookSaved = useCallback(
    (bookId: string) => savedBookIds.includes(bookId),
    [savedBookIds]
  );

  const toggleSavedBook = useCallback((bookId: string) => {
    setSavedBookIds((prev) =>
      prev.includes(bookId)
        ? prev.filter((id) => id !== bookId)
        : [...prev, bookId]
    );
  }, []);

  const isBookUnlocked = useCallback(
    (bookId: string) => unlockedBookIds.includes(bookId),
    [unlockedBookIds]
  );

  const unlockBook = useCallback((bookId: string) => {
    setUnlockedBookIds((prev) =>
      prev.includes(bookId) ? prev : [...prev, bookId]
    );
  }, []);

  const addToCart = useCallback(
    (
      book: Book,
      options?: {
        format?: PurchaseFormat;
        unlocksReading?: boolean;
        openDrawer?: boolean;
      }
    ) => {
      if (isExcludedBook(book)) return;

      const format: PurchaseFormat = options?.format ?? 'physical';
      const unlocksReading = options?.unlocksReading ?? format === 'online';
      const safeId = book.id || `${book.title}-${book.author}`;
      const safePrice =
        typeof book.price === 'number' && !Number.isNaN(book.price)
          ? book.price
          : 48000;

      const normalizedBook: Book = {
        ...book,
        id: safeId,
        title: book.title || 'Título sin nombre',
        author: book.author || 'Autoría Clásica',
        category: book.category || 'Ficción',
        price: safePrice,
        gifUrl: book.gifUrl || '/gifs/espacio-lectura.gif',
        synopsis:
          book.synopsis ||
          `Edición de ${book.title || 'este título'} disponible en CasaLectora.`,
        chapters: Array.isArray(book.chapters) ? book.chapters : [],
      };

      setCart((prev) => {
        const base = readCartFromStorage().length > 0 ? readCartFromStorage() : prev;
        const idx = base.findIndex(
          (item) =>
            item.book.id === normalizedBook.id &&
            (item.format ?? 'physical') === format
        );
        const nextCart =
          idx > -1
            ? base.map((item, i) =>
                i === idx
                  ? {
                      ...item,
                      quantity: item.quantity + 1,
                      unlocksReading: item.unlocksReading || unlocksReading,
                    }
                  : item
              )
            : [
                ...base,
                {
                  book: normalizedBook,
                  quantity: 1,
                  format,
                  unlocksReading,
                },
              ];

        const filteredNext = nextCart.filter(
          (entry) => !isExcludedBook(entry.book)
        );
        writeCartToStorage(filteredNext);
        return filteredNext;
      });

      if (options?.openDrawer === true) {
        setIsCartOpen(true);
      }
    },
    []
  );

  useEffect(() => {
    const onExternalAdd = (event: Event) => {
      const custom = event as CustomEvent<{
        book?: Book;
        openDrawer?: boolean;
      }>;
      if (custom.detail?.book && !isExcludedBook(custom.detail.book)) {
        addToCart(custom.detail.book, {
          openDrawer: Boolean(custom.detail.openDrawer),
        });
      }
    };
    const onExternalOpen = () => setIsCartOpen(true);

    window.addEventListener('casalectora:add-to-cart', onExternalAdd);
    window.addEventListener('casalectora:open-cart', onExternalOpen);
    return () => {
      window.removeEventListener('casalectora:add-to-cart', onExternalAdd);
      window.removeEventListener('casalectora:open-cart', onExternalOpen);
    };
  }, [addToCart]);

  const buyOnlineAndGoToCart = useCallback(
    (book: Book) => {
      if (isExcludedBook(book)) return;
      const onlinePrice = book.digitalPrice ?? Math.round(book.price * 0.5);
      const digitalBook: Book = {
        ...book,
        price: onlinePrice,
      };
      setPendingReturnBookId(book.id);
      addToCart(digitalBook, {
        format: 'online',
        unlocksReading: true,
        openDrawer: true,
      });
    },
    [addToCart]
  );

  const completeCheckout = useCallback(() => {
    let unlockedBook: Book | null = null;

    setCart((prev) => {
      const source =
        readCartFromStorage().length > 0 ? readCartFromStorage() : prev;
      const idsToUnlock = new Set<string>();
      source.forEach((item) => {
        if (isExcludedBook(item.book)) return;
        if (item.unlocksReading || item.format === 'online') {
          idsToUnlock.add(item.book.id);
          if (!unlockedBook) {
            unlockedBook =
              books.find((b) => b.id === item.book.id) ?? item.book;
          }
        }
      });

      if (pendingReturnBookId) {
        const pendingBook = books.find((b) => b.id === pendingReturnBookId);
        if (pendingBook && !isExcludedBook(pendingBook)) {
          idsToUnlock.add(pendingReturnBookId);
          if (!unlockedBook) {
            unlockedBook = pendingBook;
          }
        }
      }

      if (idsToUnlock.size > 0) {
        setUnlockedBookIds((existing) =>
          Array.from(new Set([...existing, ...Array.from(idsToUnlock)]))
        );
      }

      writeCartToStorage([]);
      return [];
    });

    setPendingReturnBookId(null);
    return { unlockedBook };
  }, [books, pendingReturnBookId]);

  const removeFromCart = useCallback(
    (bookId: string, format?: PurchaseFormat) => {
      setCart((prev) => {
        const source =
          readCartFromStorage().length > 0 ? readCartFromStorage() : prev;
        const filtered = source.filter((item) =>
          format
            ? !(item.book.id === bookId && (item.format ?? 'physical') === format)
            : item.book.id !== bookId
        );
        writeCartToStorage(filtered);
        return filtered;
      });
    },
    []
  );

  const updateQuantity = useCallback(
    (bookId: string, quantity: number, format?: PurchaseFormat) => {
      if (quantity <= 0) {
        removeFromCart(bookId, format);
        return;
      }
      setCart((prev) => {
        const source =
          readCartFromStorage().length > 0 ? readCartFromStorage() : prev;
        const updated = source.map((item) =>
          format
            ? item.book.id === bookId && (item.format ?? 'physical') === format
              ? { ...item, quantity }
              : item
            : item.book.id === bookId
              ? { ...item, quantity }
              : item
        );
        writeCartToStorage(updated);
        return updated;
      });
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => {
    writeCartToStorage([]);
    setCart([]);
  }, []);

  const value = useMemo<BookstoreContextValue>(
    () => ({
      books,
      isLoadingBooks,
      cart,
      isCartOpen,
      setIsCartOpen,
      openCart,
      closeCart,
      isPaymentModalOpen,
      openPaymentModal,
      closePaymentModal,
      searchQuery,
      setSearchQuery,
      activeReadingBook,
      setActiveReadingBook,
      savedBookIds,
      isBookSaved,
      toggleSavedBook,
      unlockedBookIds,
      isBookUnlocked,
      unlockBook,
      pendingReturnBookId,
      setPendingReturnBookId,
      addToCart,
      buyOnlineAndGoToCart,
      completeCheckout,
      removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [
      books,
      isLoadingBooks,
      cart,
      isCartOpen,
      openCart,
      closeCart,
      isPaymentModalOpen,
      openPaymentModal,
      closePaymentModal,
      searchQuery,
      activeReadingBook,
      savedBookIds,
      isBookSaved,
      toggleSavedBook,
      unlockedBookIds,
      isBookUnlocked,
      unlockBook,
      pendingReturnBookId,
      addToCart,
      buyOnlineAndGoToCart,
      completeCheckout,
      removeFromCart,
      updateQuantity,
      clearCart,
    ]
  );

  return (
    <BookstoreContext.Provider value={value}>
      {children}
      <CartCheckoutDrawer />
      <PaymentGatewayModal />
    </BookstoreContext.Provider>
  );
};

export const useBookstore = (): BookstoreContextValue => {
  const ctx = useContext(BookstoreContext);
  if (!ctx) {
    throw new Error('useBookstore debe usarse dentro de BookstoreProvider');
  }
  return ctx;
};