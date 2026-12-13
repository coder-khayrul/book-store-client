import { useContext, useEffect, useState } from 'react';
import { FiArrowRight, FiBookOpen, FiHeart } from 'react-icons/fi';
import { Link, useLocation, useNavigate } from 'react-router';

import { Button } from '@/Components/ui/button';
import { AuthContext } from '@/context/AuthContext';
import { useBooks } from '@/context/useBooks';
import { fetchWeeklyFeaturedBooks } from '@/data/weeklyFeaturedBooks';

function WeeklyBookCard({ book, index, onAddLove, onAddToCart }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext) ?? {};
  const { isBookLiked, isBookLovePending, likeStorageError } = useBooks();
  const [imageIndex, setImageIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const [loveAnimationKey, setLoveAnimationKey] = useState(0);
  const image = book.galleryImages[imageIndex];
  const inStock = book.isStock && book.quantity > 0;
  const isLiked = isBookLiked(book.id);

  const handleLove = async () => {
    if (!user) {
      navigate('/login', {
        state: { from: `${location.pathname}${location.search}${location.hash}` },
      });
      return;
    }

    const result = await onAddLove(book, user);
    if (result?.liked) {
      setLoveAnimationKey((current) => current + 1);
    }
  };

  const handleAddToCart = () => {
    if (!user) {
      navigate('/login', {
        state: { from: `${location.pathname}${location.search}${location.hash}` },
      });
      return;
    }
    onAddToCart(book);
  };

  return (
    <article className="group relative overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-[0_20px_40px_rgba(15,23,42,0.11)]">
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-amber-100 via-orange-100 to-amber-200">
        {image && !imageFailed ? (
          <img
            src={image}
            alt={book.title}
            onError={() => {
              if (imageIndex < book.galleryImages.length - 1) {
                setImageIndex((current) => current + 1);
              } else {
                setImageFailed(true);
              }
            }}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-6xl font-bold text-amber-800/70">
            {book.title.slice(0, 1)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-slate-950/10" />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/90 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-900 shadow-sm">
          <FiBookOpen aria-hidden="true" />
          Weekly #{String(index + 1).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={handleLove}
          disabled={isBookLovePending(book.id) || (Boolean(user) && Boolean(likeStorageError))}
          aria-label={`${isLiked ? 'Remove love for' : 'Love'} ${book.title}; ${book.loveCount} loves`}
          aria-pressed={isLiked}
          className={`absolute right-4 top-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/60 bg-white/95 px-3 text-sm font-bold shadow-md transition hover:scale-105 disabled:cursor-wait disabled:opacity-70 ${
            isLiked ? 'text-rose-600' : 'text-slate-700 hover:text-rose-600'
          }`}
        >
          <span
            key={loveAnimationKey}
            className={`book-love-icon-wrap ${loveAnimationKey > 0 ? 'is-animating' : ''}`}
          >
            <FiHeart
              className={`book-love-icon h-4 w-4 ${isLiked ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </span>
          {book.loveCount}
        </button>
      </div>

      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700">{book.category}</p>
        <h3 className="mt-2 line-clamp-2 min-h-14 text-lg font-bold leading-snug text-slate-900">
          {book.title}
        </h3>
        <p className="mt-1 truncate text-sm text-slate-500">by {book.author}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-lg font-bold text-slate-900">৳{book.price.toFixed(2)}</span>
          <span className={`text-xs font-medium ${inStock ? 'text-emerald-700' : 'text-slate-500'}`}>
            {inStock ? 'In stock' : 'Unavailable'}
          </span>
        </div>
        <div className="mt-4 flex gap-2">
          <Button type="button" className="flex-1" onClick={handleAddToCart} disabled={!inStock}>
            Add to cart
          </Button>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => navigate(`/books/${book.id}`)}
          >
            Details
          </Button>
        </div>
      </div>
    </article>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-[26px] border border-slate-100 bg-white">
      <div className="h-56 bg-amber-100" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 rounded bg-slate-100" />
        <div className="h-5 w-4/5 rounded bg-slate-100" />
        <div className="h-4 w-1/2 rounded bg-slate-100" />
        <div className="h-10 rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}

export default function FeaturedBooks({ onAddToCart }) {
  const { likeStorageError, toggleBookLove } = useBooks();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loveError, setLoveError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadWeeklyBooks() {
      setLoading(true);
      setError('');
      try {
        const weeklyBooks = await fetchWeeklyFeaturedBooks();
        if (active) setBooks(weeklyBooks);
      } catch (requestError) {
        if (active) setError(requestError.message || 'Could not load weekly featured books.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadWeeklyBooks();
    return () => {
      active = false;
    };
  }, []);

  const handleAddLove = async (book, user) => {
    setLoveError('');
    try {
      const idToken = await user.getIdToken();
      const result = await toggleBookLove(book, idToken);
      setBooks(result.books);
      return result;
    } catch (requestError) {
      setLoveError(requestError.message || 'Your love could not be saved. Please try again.');
    }
  };

  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#fffaf2_0%,#ffffff_55%,#fffdf9_100%)] py-16 sm:py-20">
      <div className="pointer-events-none absolute -left-28 top-16 h-72 w-72 rounded-full bg-amber-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-orange-100/60 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 text-center sm:mb-11">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-amber-800 shadow-sm">
            <FiHeart className="h-3.5 w-3.5" aria-hidden="true" />
            Reader favorites
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Weekly featured books
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-slate-600">
            The four books readers have loved most in our collection.
          </p>
        </div>

        {error ? (
          <p className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : (
          <>
            {(loveError || likeStorageError) && (
              <p className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
                {loveError || likeStorageError}
              </p>
            )}
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => <FeaturedSkeleton key={index} />)}
              </div>
            ) : books.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {books.map((book, index) => (
                  <WeeklyBookCard
                    key={book.id}
                    book={book}
                    index={index}
                    onAddLove={handleAddLove}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-600">
                Books will appear here when the collection is available.
              </p>
            )}
          </>
        )}

        <div className="mt-10 flex justify-center">
          <Link to="/books" className="shrink-0">
            <Button
              variant="outline"
              className="category-border-run h-11 gap-2 rounded-full px-5 text-amber-900 shadow-sm"
            >
              View all books
              <FiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
