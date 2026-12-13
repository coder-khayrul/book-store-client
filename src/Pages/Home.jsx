import CategoriesSection from '@/Components/home/CategoriesSection';
import FeaturedBooks from '@/Components/home/FeaturedBooks';
import HeroSection from '@/Components/home/HeroSection';
import NewArrivalsSection from '@/Components/home/NewArrivalsSection';
import StoreStatsSection from '@/Components/home/StoreStatsSection';
import { useCart } from '@/context/CartContext';
import { useBooks } from '@/context/useBooks';
import { getBookCategories } from '@/data/books';

export default function Home() {
  const { addToCart } = useCart();
  const { books, categories: availableCategories, loading, error } = useBooks();
  const categories = getBookCategories(books, availableCategories)
    .sort((first, second) => second.count - first.count || first.name.localeCompare(second.name))
    .slice(0, 6);
  const newArrivalBooks = books.slice(0, 8);

  return (
    <main className="min-h-screen bg-background">
      <HeroSection />
      <CategoriesSection categories={categories} loading={loading} error={error} />
      <FeaturedBooks onAddToCart={addToCart} />
      {!loading && !error && newArrivalBooks.length > 0 && (
        <NewArrivalsSection books={newArrivalBooks} onAddToCart={addToCart} />
      )}
      <StoreStatsSection />
    </main>
  );
}
