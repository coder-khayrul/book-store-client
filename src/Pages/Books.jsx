import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

import BookCard from '@/Components/books/BookCard';
import PageHeader from '@/Components/PageHeader';
import { useCart } from '@/context/CartContext';
import { useBooks } from '@/context/useBooks';
import { getBookCategories } from '@/data/books';
import { FiBookOpen } from 'react-icons/fi';

export default function BooksPage() {
  const { books, loading, error } = useBooks();
  const { addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || '';
  const categories = getBookCategories(books);
  const filteredBooks = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    return books.filter((book) => {
      const matchesSearch = !searchTerm
        || [book.title, book.author, book.description, book.category]
          .some((value) => value.toLowerCase().includes(searchTerm));
      const matchesCategory = !selectedCategory
        || book.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [books, search, selectedCategory]);

  const updateQuery = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) nextParams.set(key, value);
    else nextParams.delete(key);
    setSearchParams(nextParams);
  };

  return (
    <main>
      <PageHeader
        title="Books"
        description="Browse the books available in our store and discover your next great read."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Books' },
        ]}
        icon={FiBookOpen}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sr-only" htmlFor="book-search">Search books</label>
        <input
          id="book-search"
          value={search}
          onChange={(event) => updateQuery('search', event.target.value)}
          placeholder="Search title, author, or description"
          className="h-11 rounded-lg border border-slate-300 px-4"
        />
        <label className="sr-only" htmlFor="book-category">Filter by category</label>
        <select
          id="book-category"
          value={selectedCategory}
          onChange={(event) => updateQuery('category', event.target.value)}
          className="h-11 rounded-lg border border-slate-300 bg-white px-4"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>{category.name}</option>
          ))}
        </select>
      </div>
      {loading && <p className="py-12 text-center text-slate-600">Loading books…</p>}
      {error && <p className="py-12 text-center text-red-700" role="alert">{error}</p>}
      {!loading && !error && (
        filteredBooks.length ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} onAddToCart={addToCart} />
            ))}
          </div>
        ) : <p className="py-12 text-center text-slate-600">No books match your search.</p>
      )}
      </div>
    </main>
  );
}
