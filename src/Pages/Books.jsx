import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

import BookCard from '@/Components/books/BookCard';
import PageHeader from '@/Components/PageHeader';
import { useCart } from '@/context/CartContext';
import { useBooks } from '@/context/useBooks';
import { getBookCategories } from '@/data/books';
import { FiBookOpen } from 'react-icons/fi';

export default function BooksPage() {
  const { books, categories: availableCategories, loading, error } = useBooks();
  const categories = getBookCategories(books, availableCategories);
  const { addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || '';
  const requestedPage = Number(searchParams.get('page') || '1');
  const filteredBooks = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    return books.filter((book) => {
      const matchesSearch = !searchTerm
        || [book.title, book.author, book.description, book.category]
          .some((value) => String(value || '').toLowerCase().includes(searchTerm));
      const matchesCategory = !selectedCategory
        || String(book.category || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [books, search, selectedCategory]);
  const booksPerPage = 12;
  const pageCount = Math.max(1, Math.ceil(filteredBooks.length / booksPerPage));
  const currentPage = Number.isInteger(requestedPage)
    ? Math.min(Math.max(requestedPage, 1), pageCount)
    : 1;
  const firstBookIndex = (currentPage - 1) * booksPerPage;
  const paginatedBooks = filteredBooks.slice(firstBookIndex, firstBookIndex + booksPerPage);
  const firstPageNumber = Math.max(1, Math.min(currentPage - 2, pageCount - 4));
  const pageNumbers = Array.from(
    { length: Math.min(pageCount, 5) },
    (_, index) => firstPageNumber + index,
  );

  const updateQuery = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) nextParams.set(key, value);
    else nextParams.delete(key);
    if (key !== 'page') nextParams.delete('page');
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
            <>
              <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                {paginatedBooks.map((book) => (
                  <BookCard key={book.id} book={book} onAddToCart={addToCart} />
                ))}
              </div>
              <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row">
                <p className="text-sm text-slate-600" aria-live="polite">
                  Showing {firstBookIndex + 1}–{Math.min(firstBookIndex + booksPerPage, filteredBooks.length)} of {filteredBooks.length} books
                </p>
                {pageCount > 1 ? (
                  <nav aria-label="Book pages" className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateQuery('page', String(currentPage - 1))}
                      disabled={currentPage === 1}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>
                    {pageNumbers.map((pageNumber) => (
                      <button
                        key={pageNumber}
                        type="button"
                        onClick={() => updateQuery('page', String(pageNumber))}
                        aria-label={`Go to page ${pageNumber}`}
                        aria-current={currentPage === pageNumber ? 'page' : undefined}
                        className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold transition ${
                          currentPage === pageNumber
                            ? 'bg-[oklch(76.9%_0.188_70.08)] text-white shadow-sm'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => updateQuery('page', String(currentPage + 1))}
                      disabled={currentPage === pageCount}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </nav>
                ) : null}
              </div>
            </>
          ) : <p className="py-12 text-center text-slate-600">No books match your search.</p>
        )}
      </div>
    </main>
  );
}
