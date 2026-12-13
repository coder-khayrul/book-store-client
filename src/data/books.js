import { apiBaseUrl } from '@/data/api';

function parseGalleryImages(value) {
  if (Array.isArray(value)) return value.filter((image) => typeof image === 'string');
  if (typeof value !== 'string' || value.length === 0) return [];

  const parsed = JSON.parse(value);
  if (!Array.isArray(parsed)) {
    throw new Error('A book has an invalid gallery_images value.');
  }
  return parsed.filter((image) => typeof image === 'string');
}

export function normalizeBook(row) {
  const galleryImages = parseGalleryImages(row.gallery_images);
  const loveCount = Number(row.love_count ?? 0);
  if (!Number.isSafeInteger(loveCount) || loveCount < 0) {
    throw new Error('A book has an invalid love count.');
  }
  const images = [...new Set([row.image, ...galleryImages]
    .filter((image) => typeof image === 'string' && image.length > 0))];
  const image = images[0] || '';

  return {
    id: row.book_id,
    title: row.title,
    author: row.author,
    description: row.description || '',
    category: row.category,
    price: Number(row.price),
    isStock: Number(row.is_stock) === 1,
    quantity: Number(row.quantity),
    image,
    galleryImages: images,
    loveCount,
  };
}

export async function fetchBooks() {
  const response = await fetch(`${apiBaseUrl}/books`);
  if (!response.ok) {
    throw new Error(`Could not load books (HTTP ${response.status}).`);
  }

  const rows = await response.json();
  if (!Array.isArray(rows)) {
    throw new Error('The books API returned an invalid response.');
  }

  return rows.map(normalizeBook);
}

function slugifyCategory(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export async function fetchCategories() {
  const response = await fetch(`${apiBaseUrl}/categories`);
  if (!response.ok) {
    throw new Error(`Could not load categories (HTTP ${response.status}).`);
  }

  const rows = await response.json();
  if (!Array.isArray(rows)) {
    throw new Error('The categories API returned an invalid response.');
  }

  return rows.map((row) => {
    const id = Number(row.categoryId);
    const count = Number(row.bookCount);
    if (
      !Number.isSafeInteger(id)
      || id < 1
      || typeof row.name !== 'string'
      || !Number.isSafeInteger(count)
      || count < 0
    ) {
      throw new Error('The categories API returned an invalid category.');
    }

    return {
      id,
      name: row.name,
      slug: slugifyCategory(row.name),
      count,
      description: `Browse books in ${row.name}.`,
    };
  });
}

export function getBookCategories(books, availableCategories = []) {
  if (availableCategories.length > 0) {
    return availableCategories.map((category) => ({
      ...category,
      count: books.filter(
        (book) => book.category?.toLowerCase() === category.name.toLowerCase(),
      ).length,
    }));
  }

  const counts = new Map();
  books.forEach(({ category }) => {
    if (category) counts.set(category, (counts.get(category) || 0) + 1);
  });

  return Array.from(counts, ([name, count]) => ({
    name,
    slug: slugifyCategory(name),
    count,
    description: `Browse books in ${name}.`,
  }));
}
