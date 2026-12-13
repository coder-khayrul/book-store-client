import { apiBaseUrl } from '@/data/api';

export async function fetchAuthors() {
  const response = await fetch(`${apiBaseUrl}/authors`);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || `Could not load authors (HTTP ${response.status}).`);
  }
  if (!Array.isArray(result)) {
    throw new Error('The authors API returned an invalid response.');
  }

  return result.map((author) => {
    const id = Number(author.authorId);
    const bookCount = Number(author.bookCount);
    if (
      !Number.isSafeInteger(id)
      || id < 1
      || typeof author.authorName !== 'string'
      || !Number.isSafeInteger(bookCount)
      || bookCount < 0
    ) {
      throw new Error('The authors API returned an invalid author.');
    }

    return {
      id,
      name: author.authorName,
      biography: typeof author.biography === 'string' ? author.biography : '',
      imageUrl: typeof author.imageUrl === 'string' ? author.imageUrl : '',
      bookCount,
    };
  });
}
