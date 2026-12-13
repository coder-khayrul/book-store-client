import CategoriesSection from '@/Components/home/CategoriesSection';
import PageHeader from '@/Components/PageHeader';
import { useBooks } from '@/context/useBooks';
import { getBookCategories } from '@/data/books';
import { FiGrid } from 'react-icons/fi';

export default function CategoriesPage() {
  const { books, categories: availableCategories, loading, error } = useBooks();
  const categories = getBookCategories(books, availableCategories);

  return (
    <main>
      <PageHeader
        title="Categories"
        description="Explore our collection by category and find the perfect book for your interests."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Categories' },
        ]}
        icon={FiGrid}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {loading && <p className="mt-3 text-slate-600">Loading categories…</p>}
        {error && <p className="mt-3 text-red-700" role="alert">{error}</p>}
      </div>
      {!loading && !error && (
        <CategoriesSection categories={categories} showViewAll={false} />
      )}
    </main>
  );
}
