import { useContext, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { FiArrowUpRight, FiShoppingBag } from 'react-icons/fi';

import { Button } from '@/Components/ui/button';
import { AuthContext } from '@/context/AuthContext';

function NewArrivalCard({ book, onAddToCart, inert = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext) ?? {};
  const [imageIndex, setImageIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const image = book.galleryImages[imageIndex];
  const inStock = book.isStock && book.quantity > 0;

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
    <article className="flex h-[226px] w-[310px] shrink-0 overflow-hidden rounded-3xl border border-amber-900/10 bg-white shadow-[0_12px_35px_rgba(87,58,24,0.09)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(87,58,24,0.16)] sm:w-[350px]">
      <div className="relative m-3 w-[112px] shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-amber-100 via-orange-100 to-amber-200 sm:w-[128px]">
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
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-3 text-center text-5xl font-bold text-amber-800/70">
            {book.title.slice(0, 1)}
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 shadow-sm">
          New
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-4 pr-4">
        <div>
          <p className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700">
            {book.category}
          </p>
          <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-slate-900">
            {book.title}
          </h3>
          <p className="mt-1 truncate text-sm text-slate-500">by {book.author}</p>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-lg font-bold text-slate-900">৳{book.price.toFixed(2)}</span>
            <span className={`text-xs font-medium ${inStock ? 'text-emerald-700' : 'text-slate-500'}`}>
              {inStock ? 'In stock' : 'Unavailable'}
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              className="min-w-0 flex-1 gap-1.5 px-2 text-xs"
              onClick={handleAddToCart}
              disabled={!inStock}
              tabIndex={inert ? -1 : undefined}
            >
              <FiShoppingBag aria-hidden="true" />
              Add to cart
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`View ${book.title}`}
              onClick={() => navigate(`/books/${book.id}`)}
              tabIndex={inert ? -1 : undefined}
            >
              <FiArrowUpRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function NewArrivalsSection({ books, onAddToCart }) {
  return (
    <section className="new-arrivals-section overflow-hidden py-16 sm:py-20" aria-label="New arrivals">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">Fresh off the shelf</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              New arrivals
            </h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">
              Take a look at the latest books added to our collection.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" aria-hidden="true" />
            On the move
          </span>
        </div>
      </div>

      <div className="new-arrivals-marquee">
        <div className="new-arrivals-track" aria-live="off">
          {[false, true].map((isDuplicate) => (
            <div
              key={isDuplicate ? 'duplicate' : 'original'}
              className="new-arrivals-group"
              aria-hidden={isDuplicate}
              inert={isDuplicate}
            >
              {books.map((book) => (
                <NewArrivalCard
                  key={`${isDuplicate ? 'duplicate-' : ''}${book.id}`}
                  book={book}
                  onAddToCart={onAddToCart}
                  inert={isDuplicate}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
