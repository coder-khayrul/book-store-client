import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { AuthContext } from '@/context/AuthContext';

const CartContext = createContext(null);

function loadWishlist(uid) {
  try {
    const savedWishlist = window.localStorage.getItem(`book-store-wishlist-${uid}`);
    const bookIds = savedWishlist ? JSON.parse(savedWishlist) : [];
    if (!Array.isArray(bookIds) || bookIds.some((bookId) => !Number.isSafeInteger(bookId))) {
      throw new Error('Stored wishlist has an invalid format.');
    }

    return { bookIds, error: '' };
  } catch {
    return { bookIds: [], error: 'Your wishlist could not be loaded from this browser.' };
  }
}

export function CartProvider({ children }) {
  const { user } = useContext(AuthContext) ?? {};
  const [cartState, setCartState] = useState({ uid: null, items: [] });
  const [toastMessage, setToastMessage] = useState(null);
  const items = useMemo(
    () => (cartState.uid === user?.uid ? cartState.items : []),
    [cartState, user?.uid]
  );
  const wishlistState = user?.uid
    ? loadWishlist(user.uid)
    : { bookIds: [], error: '' };

  useEffect(() => {
    if (!toastMessage) return undefined;

    const timeoutId = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);

    return () => window.clearTimeout(timeoutId);
  }, [toastMessage]);

  const showToast = (message, book = null) => {
    setToastMessage({ message, book });
  };

  const addToCart = (book, quantity = 1) => {
    if (!user?.uid) return false;

    const existingItem = items.find((item) => item.id === book.id);
    const availableQuantity = existingItem?.availableQuantity ?? book.quantity;
    const requestedQuantity = (existingItem?.quantity || 0) + quantity;
    if (
      !Number.isSafeInteger(quantity)
      || quantity < 1
      || requestedQuantity > availableQuantity
    ) {
      showToast(`Only ${availableQuantity} copies of ${book.title} are available`);
      return false;
    }

    setCartState((current) => {
      const currentItems = current.uid === user.uid ? current.items : [];
      const currentItem = currentItems.find((item) => item.id === book.id);

      if (currentItem) {
        return {
          uid: user.uid,
          items: currentItems.map((item) =>
            item.id === book.id ? { ...item, quantity: item.quantity + quantity } : item
          ),
        };
      }

      return {
        uid: user.uid,
        items: [...currentItems, { ...book, availableQuantity: book.quantity, quantity }],
      };
    });

    showToast(
      quantity > 1 ? `${quantity} copies added to cart` : 'Added to cart',
      book,
    );
    return true;
  };

  const updateQuantity = (bookId, quantity) => {
    if (!user?.uid || !Number.isSafeInteger(quantity) || quantity < 1) return false;
    const item = items.find((cartItem) => cartItem.id === bookId);
    if (!item || quantity > item.availableQuantity) return false;

    setCartState((current) => (
      current.uid === user.uid
        ? {
          ...current,
          items: current.items.map((item) => (
            item.id === bookId ? { ...item, quantity } : item
          )),
        }
        : current
    ));
    return true;
  };

  const removeFromCart = (bookId) => {
    if (!user?.uid) return;
    setCartState((current) => (
      current.uid === user.uid
        ? { ...current, items: current.items.filter((item) => item.id !== bookId) }
        : current
    ));
  };

  const clearCart = () => {
    if (user?.uid) setCartState({ uid: user.uid, items: [] });
  };

  const isWishlisted = (bookId) => (
    wishlistState.bookIds.includes(bookId)
  );

  const toggleWishlist = (book) => {
    if (!user?.uid) return false;
    if (wishlistState.error) {
      showToast(wishlistState.error);
      return false;
    }

    const nextBookIds = wishlistState.bookIds.includes(book.id)
      ? wishlistState.bookIds.filter((bookId) => bookId !== book.id)
      : [...wishlistState.bookIds, book.id];

    try {
      window.localStorage.setItem(
        `book-store-wishlist-${user.uid}`,
        JSON.stringify(nextBookIds),
      );
    } catch {
      showToast('Your wishlist could not be saved. Check your browser storage and try again.');
      return false;
    }

    showToast(
      nextBookIds.includes(book.id)
        ? `${book.title} added to your wishlist`
        : `${book.title} removed from your wishlist`,
    );
    return true;
  };

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items]
  );

  const value = {
    items,
    itemCount,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toastMessage,
    isWishlisted,
    toggleWishlist,
    wishlistBookIds: wishlistState.bookIds,
    wishlistError: wishlistState.error,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }

  return context;
}
