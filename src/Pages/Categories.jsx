import CategoriesSection from '@/Components/home/CategoriesSection';
import { useBooks } from '@/context/useBooks';
import { getBookCategories } from '@/data/books';

export default function CategoriesPage() {
  const { books, loading, error } = useBooks();

  return (
    <main>
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-slate-900">Categories</h1>
        {loading && <p className="mt-3 text-slate-600">Loading categories…</p>}
        {error && <p className="mt-3 text-red-700" role="alert">{error}</p>}
      </div>
      {!loading && !error && <CategoriesSection categories={getBookCategories(books)} />}
    </main>
  );
}
