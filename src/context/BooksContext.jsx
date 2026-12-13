import { useEffect, useRef, useState } from 'react';

import { fetchBooks, fetchCategories } from '@/data/books';
import { updateBookLove } from '@/data/weeklyFeaturedBooks';
import BooksContext from '@/context/bookStoreContext';

const likedBooksStorageKey = 'book-store-liked-book-ids';

function parseLikedBookIds(value) {
  const bookIds = value ? JSON.parse(value) : [];
  if (!Array.isArray(bookIds) || bookIds.some((bookId) => !Number.isSafeInteger(bookId) || bookId < 1)) {
    throw new Error('Saved liked books have an invalid format.');
  }

  return { bookIds: [...new Set(bookIds)], error: '' };
}

function loadLikedBookIds() {
  try {
    return parseLikedBookIds(window.localStorage.getItem(likedBooksStorageKey));
  } catch {
    return { bookIds: [], error: 'Liked books could not be loaded from this browser.' };
  }
}

export function BooksProvider({ children }) {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [likedBooks, setLikedBooks] = useState(loadLikedBookIds);
  const [pendingBookIds, setPendingBookIds] = useState([]);
  const likedBookIdsRef = useRef(likedBooks.bookIds);
  const pendingBookIdsRef = useRef(new Set());

  useEffect(() => {
    let active = true;

    Promise.all([fetchBooks(), fetchCategories()])
      .then(([loadedBooks, loadedCategories]) => {
        if (active) {
          setBooks(loadedBooks);
          setCategories(loadedCategories);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== likedBooksStorageKey && event.key !== null) return;

      let nextState;
      try {
        nextState = parseLikedBookIds(event.newValue);
      } catch {
        nextState = { bookIds: [], error: 'Liked books could not be loaded from this browser.' };
      }

      likedBookIdsRef.current = nextState.bookIds;
      setLikedBooks(nextState);
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const isBookLiked = (bookId) => likedBooks.bookIds.includes(bookId);
  const isBookLovePending = (bookId) => pendingBookIds.includes(bookId);
  const upsertBook = (book) => {
    setBooks((currentBooks) => {
      const exists = currentBooks.some((currentBook) => currentBook.id === book.id);
      const nextBooks = exists
        ? currentBooks.map((currentBook) => (currentBook.id === book.id ? book : currentBook))
        : [...currentBooks, book];
      return nextBooks.sort((first, second) => second.id - first.id);
    });
  };
  const removeBook = (bookId) => {
    setBooks((currentBooks) => currentBooks.filter((book) => book.id !== bookId));
  };
  const upsertCategory = (category) => {
    setCategories((currentCategories) => [
      ...currentCategories.filter((item) => item.id !== category.id),
      category,
    ].sort((first, second) => first.name.localeCompare(second.name)));
  };
  const removeCategory = (categoryId) => {
    setCategories((currentCategories) => currentCategories.filter((item) => item.id !== categoryId));
  };

  const toggleBookLove = async (book, idToken) => {
    if (likedBooks.error) throw new Error(likedBooks.error);
    if (!idToken) throw new Error('Sign in before loving a book.');

    const bookId = book.id;
    if (pendingBookIdsRef.current.has(bookId)) {
      throw new Error('This book love update is already in progress.');
    }

    const previousBookIds = likedBookIdsRef.current;
    const wasLiked = previousBookIds.includes(bookId);
    const nextBookIds = wasLiked
      ? previousBookIds.filter((id) => id !== bookId)
      : [...previousBookIds, bookId];

    pendingBookIdsRef.current.add(bookId);
    setPendingBookIds((current) => [...current, bookId]);

    try {
      try {
        window.localStorage.setItem(likedBooksStorageKey, JSON.stringify(nextBookIds));
      } catch {
        throw new Error('Liked books could not be saved in this browser.');
      }

      likedBookIdsRef.current = nextBookIds;
      setLikedBooks({ bookIds: nextBookIds, error: '' });

      try {
        const result = await updateBookLove(bookId, !wasLiked, idToken);
        setBooks((currentBooks) => currentBooks.map((currentBook) => (
          currentBook.id === bookId
            ? { ...currentBook, loveCount: result.loveCount }
            : currentBook
        )));
        return { ...result, liked: !wasLiked };
      } catch (requestError) {
        try {
          window.localStorage.setItem(likedBooksStorageKey, JSON.stringify(previousBookIds));
        } catch {
          const rollbackError = new Error(
            `${requestError.message} The liked-book list could not be restored. Reload before changing this like again.`
          );
          setLikedBooks({ bookIds: nextBookIds, error: rollbackError.message });
          likedBookIdsRef.current = nextBookIds;
          throw rollbackError;
        }

        likedBookIdsRef.current = previousBookIds;
        setLikedBooks({ bookIds: previousBookIds, error: '' });
        throw requestError;
      }
    } finally {
      pendingBookIdsRef.current.delete(bookId);
      setPendingBookIds((current) => current.filter((id) => id !== bookId));
    }
  };

  return (
    <BooksContext.Provider
      value={{
        books,
        categories,
        loading,
        error,
        isBookLiked,
        isBookLovePending,
        likeStorageError: likedBooks.error,
        toggleBookLove,
        upsertBook,
        removeBook,
        upsertCategory,
        removeCategory,
      }}
    >
      {children}
    </BooksContext.Provider>
  );
}
