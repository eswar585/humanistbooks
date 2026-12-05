import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../services/storageKeys';
import { useStore } from './StoreContext';

const CartContext = createContext(null);

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const readStoredCheckout = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHECKOUT_DRAFT);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function CartProvider({ children }) {
  const { publishedBooks, settings } = useStore();
  const [cartItems, setCartItems] = useState(readStoredCart);
  const [checkoutDetails, setCheckoutDetails] = useState(readStoredCheckout);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (checkoutDetails) {
      localStorage.setItem(STORAGE_KEYS.CHECKOUT_DRAFT, JSON.stringify(checkoutDetails));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CHECKOUT_DRAFT);
    }
  }, [checkoutDetails]);

  // Synchronize cart items with latest book details & stock from StoreContext
  const hydratedItems = useMemo(() => {
    return cartItems
      .map((item) => {
        const latestBook = publishedBooks.find((b) => b.id === item.id);
        if (!latestBook) return null;
        const maxStock = Math.max(0, Number(latestBook.stock) || 0);
        const clampedQty = maxStock > 0 ? Math.min(item.quantity, maxStock) : 0;
        return {
          ...latestBook,
          quantity: clampedQty,
        };
      })
      .filter((item) => item && item.quantity > 0 && item.available);
  }, [cartItems, publishedBooks]);

  const addToCart = useCallback(
    (book, quantity = 1) => {
      if (!book || !book.available || book.stock <= 0) {
        return { ok: false, message: 'This book is currently out of stock.' };
      }

      const qtyToAdd = Math.max(1, Number(quantity) || 1);
      let result = { ok: true, message: `"${book.title}" added to your cart.` };

      setCartItems((prev) => {
        const existing = prev.find((item) => item.id === book.id);
        if (existing) {
          const nextQty = existing.quantity + qtyToAdd;
          if (nextQty > book.stock) {
            result = {
              ok: false,
              message: `Only ${book.stock} copy/copies of "${book.title}" are available in stock.`,
            };
            return prev.map((item) =>
              item.id === book.id ? { ...item, quantity: book.stock } : item
            );
          }
          return prev.map((item) =>
            item.id === book.id ? { ...item, quantity: nextQty } : item
          );
        }

        const clamped = Math.min(qtyToAdd, book.stock);
        if (qtyToAdd > book.stock) {
          result = {
            ok: false,
            message: `Only ${book.stock} copy/copies available. Added maximum available stock.`,
          };
        }
        return [
          ...prev,
          {
            id: book.id,
            title: book.title,
            author: book.author,
            price: book.price,
            coverImage: book.coverImage,
            quantity: clamped,
          },
        ];
      });

      return result;
    },
    []
  );

  const updateQuantity = useCallback(
    (bookId, newQuantity) => {
      const targetBook = publishedBooks.find((b) => b.id === bookId);
      const maxStock = targetBook ? targetBook.stock : 0;
      const qty = Number(newQuantity);

      if (qty <= 0) {
        setCartItems((prev) => prev.filter((item) => item.id !== bookId));
        return { ok: true };
      }

      if (qty > maxStock) {
        setCartItems((prev) =>
          prev.map((item) =>
            item.id === bookId ? { ...item, quantity: maxStock } : item
          )
        );
        return {
          ok: false,
          message: `Maximum available stock (${maxStock}) reached.`,
        };
      }

      setCartItems((prev) =>
        prev.map((item) => (item.id === bookId ? { ...item, quantity: qty } : item))
      );
      return { ok: true };
    },
    [publishedBooks]
  );

  const removeFromCart = useCallback((bookId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== bookId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setCheckoutDetails(null);
  }, []);

  const cartCount = useMemo(
    () => hydratedItems.reduce((sum, item) => sum + item.quantity, 0),
    [hydratedItems]
  );

  const subtotal = useMemo(
    () => hydratedItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [hydratedItems]
  );

  const deliveryCharge = useMemo(() => {
    if (hydratedItems.length === 0) return 0;
    return Math.max(0, Number(settings?.deliveryCharge) || 0);
  }, [hydratedItems.length, settings?.deliveryCharge]);

  const totalAmount = subtotal + deliveryCharge;

  const value = {
    items: hydratedItems,
    cartCount,
    subtotal,
    deliveryCharge,
    totalAmount,
    checkoutDetails,
    setCheckoutDetails,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
