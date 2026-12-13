import { useContext, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { FiBookmark, FiHeart, FiTag } from 'react-icons/fi';

import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { AuthContext } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useBooks } from '@/context/useBooks';

export default function BookCard({ book, onAddToCart }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext) ?? {};
  const { isWishlisted, toggleWishlist, wishlistError: storedWishlistError } = useCart();
  const { isBookLiked, isBookLovePending, likeStorageError, toggleBookLove } = useBooks();
  const [imageIndex, setImageIndex] = useState(0);
  const [wishlistError, setWishlistError] = useState('');
  const [loveError, setLoveError] = useState('');
  const [loveAnimationKey, setLoveAnimationKey] = useState(0);
  const image = book.galleryImages[imageIndex];
  const wishlisted = isWishlisted(book.id);
  const isLiked = isBookLiked(book.id);

  const redirectToLogin = () => {
    navigate('/login', {
      state: { from: `${location.pathname}${location.search}${location.hash}` },
    });
  };

  const handleAddToCart = () => {
    if (!user) {
      redirectToLogin();
      return;
    }
    onAddToCart(book);
  };

  const handleWishlist = () => {
    if (!user) {
      redirectToLogin();
      return;
    }
    setWishlistError(toggleWishlist(book) ? '' : 'Your wishlist could not be saved. Please try again.');
  };

  const handleLove = async () => {
    setLoveError('');
    if (!user) {
      redirectToLogin();
      return;
    }

    try {
      const idToken = await user.getIdToken();
      const result = await toggleBookLove(book, idToken);
      if (result.liked) setLoveAnimationKey((current) => current + 1);
    } catch (requestError) {
      setLoveError(requestError.message || 'Your love could not be saved. Please try again.');
    }
  };

  return (
    <article className="group overflow-hidden rounded-[28px] border border-border/80 bg-card shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
      <div className="relative h-60 overflow-hidden bg-gradient-to-br from-amber-100 to-orange-200">
        {image ? (
          <img
            src={image}
            alt={book.title}
            onError={() => setImageIndex((current) => current + 1)}
            className="h-full w-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:brightness-110"
          />
        ) : <div className="flex h-full items-center justify-center text-5xl font-semibold text-amber-800">{book.title.slice(0, 1)}</div>}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-slate-900/5 to-transparent" />

        <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[oklch(42%_0.11_55)] px-3 py-1.5 text-xs font-semibold tracking-wide text-white shadow-[0_4px_14px_rgba(15,23,42,0.3)] transition-all duration-300 group-hover:bg-[oklch(36%_0.12_55)]">
          <FiTag className="h-3.5 w-3.5 text-[oklch(85%_0.12_78)]" aria-hidden="true" />
          {book.category}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${book.title} from wishlist` : `Add ${book.title} to wishlist`}
          aria-pressed={wishlisted}
          className={`absolute right-4 top-4 z-10 rounded-full bg-white/95 text-slate-700 shadow-md hover:bg-white ${
            wishlisted ? 'text-rose-600 hover:text-rose-700' : ''
          }`}
        >
          <FiBookmark className={wishlisted ? 'fill-current' : ''} aria-hidden="true" />
        </Button>
      </div>

      <div className="space-y-4 p-5">
        {(wishlistError || storedWishlistError || loveError || likeStorageError) && (
          <p className="text-sm text-red-700" role="alert">
            {wishlistError || storedWishlistError || loveError || likeStorageError}
          </p>
        )}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="line-clamp-2 text-xl font-semibold text-foreground">{book.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">by {book.author}</p>
          </div>
          <Badge className="bg-amber-50 text-amber-700 ring-amber-200">৳{book.price.toFixed(2)}</Badge>
        </div>

        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>{book.category}</span>
          <button
            type="button"
            onClick={handleLove}
            disabled={isBookLovePending(book.id) || (Boolean(user) && Boolean(likeStorageError))}
            aria-label={`${isLiked ? 'Remove love for' : 'Love'} ${book.title}; ${book.loveCount} loves`}
            aria-pressed={isLiked}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-70 ${
              isLiked ? 'text-rose-600' : 'text-slate-500 hover:text-rose-600'
            }`}
          >
            <span
              key={loveAnimationKey}
              className={`book-love-icon-wrap ${loveAnimationKey > 0 ? 'is-animating' : ''}`}
            >
              <FiHeart
                className={`book-love-icon h-3.5 w-3.5 ${isLiked ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
            </span>
            {book.loveCount}
          </button>
        </div>
        <div className="text-sm text-muted-foreground">
          <span className={book.isStock && book.quantity > 0 ? 'text-emerald-700' : 'text-red-700'}>
            {book.isStock && book.quantity > 0 ? `${book.quantity} in stock` : 'Out of stock'}
          </span>
        </div>

        <div className="flex gap-2 pt-2">
          <Button className="flex-1" onClick={handleAddToCart} disabled={!book.isStock || book.quantity < 1}>
            {book.isStock && book.quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => navigate(`/books/${book.id}`)}>
            View Details
          </Button>
        </div>
      </div>
    </article>
  );
}
