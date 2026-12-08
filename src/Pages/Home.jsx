import CategoriesSection from '@/Components/home/CategoriesSection';
import FeaturedBooks from '@/Components/home/FeaturedBooks';
import HeroSection from '@/Components/home/HeroSection';
import { useCart } from '@/context/CartContext';
import { useBooks } from '@/context/useBooks';
import { getBookCategories } from '@/data/books';

export default function Home() {
  const { addToCart, toastMessage } = useCart();
  const { books, loading, error } = useBooks();
  const categories = getBookCategories(books);

  return (
    <main className="min-h-screen bg-background">
      <HeroSection />
      {loading && <p className="py-8 text-center text-slate-600">Loading books…</p>}
      {error && <p className="py-8 text-center text-red-700" role="alert">{error}</p>}
      {!loading && !error && <FeaturedBooks books={books.slice(0, 4)} onAddToCart={addToCart} />}
      <CategoriesSection categories={categories} />

      {toastMessage ? (
        <div className="fixed bottom-6 right-6 z-50 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg">
          {toastMessage}
        </div>
      ) : null}
    </main>
  );
}
