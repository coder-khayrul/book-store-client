import BookCard from '@/Components/books/BookCard';

export default function FeaturedBooks({ books, onAddToCart }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">Our Collection</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Books from our collection
        </h2>
        <p className="mt-4 text-lg text-slate-600">
          Explore books available in our store.
        </p>
      </div>

      {books.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {books.map((book) => (
            <BookCard key={book.id} book={book} onAddToCart={onAddToCart} />
          ))}
        </div>
      ) : <p className="text-center text-slate-600">No books are available yet.</p>}
    </section>
  );
}
