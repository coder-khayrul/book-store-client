import { apiBaseUrl } from '@/data/api';
import { normalizeBook } from '@/data/books';

function normalizeWeeklyBooks(result) {
  if (!result || !Array.isArray(result.books) || result.books.length > 4) {
    throw new Error('The weekly featured books API returned an invalid response.');
  }

  return result.books.map((row) => {
    const loveCount = Number(row.love_count);
    if (!Number.isSafeInteger(loveCount) || loveCount < 0) {
      throw new Error('The weekly featured books API returned an invalid love count.');
    }

    return {
      ...normalizeBook(row),
      loveCount,
    };
  });
}

async function requestWeeklyBooks(url, options = {}) {
  const response = await fetch(url, options);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || `Could not load weekly featured books (HTTP ${response.status}).`);
  }

  return normalizeWeeklyBooks(result);
}

export function fetchWeeklyFeaturedBooks() {
  return requestWeeklyBooks(`${apiBaseUrl}/books/weekly-featured`);
}

export async function updateBookLove(bookId, liked, idToken) {
  const response = await fetch(`${apiBaseUrl}/books/${bookId}/love`, {
    method: liked ? 'POST' : 'DELETE',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || `Could not update your love (HTTP ${response.status}).`);
  }

  const loveCount = Number(result.loveCount);
  if (!Number.isSafeInteger(loveCount) || loveCount < 0 || !Array.isArray(result.books)) {
    throw new Error('The book love API returned an invalid response.');
  }

  return {
    loveCount,
    books: normalizeWeeklyBooks({ books: result.books }),
  };
}
