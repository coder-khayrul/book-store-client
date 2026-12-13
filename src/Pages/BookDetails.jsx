import { useContext, useState } from 'react';
import {
  FiArrowLeft,
  FiArrowRight,
  FiBookOpen,
  FiBookmark,
  FiCheckCircle,
  FiChevronRight,
  FiHeadphones,
  FiHome,
  FiMinus,
  FiPlus,
  FiShield,
  FiShoppingCart,
  FiStar,
  FiTruck,
  FiZap,
} from 'react-icons/fi';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router';

import { AuthContext } from '@/context/AuthContext';
import { useBooks } from '@/context/useBooks';
import { useCart } from '@/context/CartContext';
import './BookDetails.css';

function loadBookReviews(storageKey) {
  try {
    const savedReviews = window.localStorage.getItem(storageKey);
    const parsedReviews = savedReviews ? JSON.parse(savedReviews) : [];

    if (!Array.isArray(parsedReviews) || parsedReviews.some((review) => (
      !review
      || typeof review.name !== 'string'
      || !Number.isInteger(review.rating)
      || review.rating < 1
      || review.rating > 5
      || typeof review.comment !== 'string'
      || typeof review.createdAt !== 'string'
    ))) {
      throw new Error('Stored reviews have an invalid format.');
    }

    return { reviews: parsedReviews, message: '' };
  } catch {
    return { reviews: [], message: 'Reviews could not be loaded from this browser.' };
  }
}

export default function BookDetailsPage() {
  const { id } = useParams();
  const { books, loading, error } = useBooks();
  const book = books.find((item) => String(item.id) === id);

  if (loading) return <p className="py-16 text-center text-slate-600">Loading book…</p>;
  if (error) return <p className="py-16 text-center text-red-700" role="alert">{error}</p>;
  if (!book) return <Navigate to="/books" replace />;

  return <BookDetailsContent key={book.id} book={book} books={books} />;
}

function BookDetailsContent({ book, books }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext) ?? {};
  const {
    addToCart,
    toastMessage,
    isWishlisted,
    toggleWishlist,
    wishlistError: storedWishlistError,
  } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState('Description');
  const [wishlistError, setWishlistError] = useState('');
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState('5');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewState, setReviewState] = useState(() => loadBookReviews(`book-reviews-${book.id}`));
  const { reviews: bookReviews, message: reviewMessage } = reviewState;

  const galleryImages = book.galleryImages;
  const relatedBooks = books.filter((item) => item.id !== book.id).slice(0, 4);
  const currentImage = galleryImages[activeImage];
  const reviewStorageKey = `book-reviews-${book.id}`;
  const averageRating = bookReviews.length
    ? bookReviews.reduce((total, review) => total + review.rating, 0) / bookReviews.length
    : 0;
  const inStock = book.isStock && book.quantity > 0;
  const wishlisted = isWishlisted(book.id);

  const redirectToLogin = () => {
    navigate('/login', {
      state: { from: `${location.pathname}${location.search}${location.hash}` },
    });
  };

  const addBookToCart = () => {
    if (!user) {
      redirectToLogin();
      return false;
    }
    return addToCart(book, quantity);
  };

  const handleWishlist = () => {
    if (!user) {
      redirectToLogin();
      return;
    }
    setWishlistError(toggleWishlist(book) ? '' : 'Your wishlist could not be saved. Please try again.');
  };

  const submitReview = (event) => {
    event.preventDefault();
    const name = reviewName.trim();
    const comment = reviewComment.trim();

    if (!name || !comment) {
      setReviewState((current) => ({ ...current, message: 'Enter your name and review before submitting.' }));
      return;
    }

    const newReview = {
      name,
      rating: Number(reviewRating),
      comment,
      createdAt: new Date().toISOString(),
    };
    const updatedReviews = [newReview, ...bookReviews];

    try {
      window.localStorage.setItem(reviewStorageKey, JSON.stringify(updatedReviews));
      setReviewState({ reviews: updatedReviews, message: 'Thanks for sharing your review!' });
      setReviewName('');
      setReviewRating('5');
      setReviewComment('');
    } catch {
      setReviewState((current) => ({
        ...current,
        message: 'Your review could not be saved. Check your browser storage and try again.',
      }));
    }
  };

  return (
    <main className="book-details-page">
      <div className="book-page-container">
        <nav className="book-breadcrumb" aria-label="Breadcrumb">
          <Link to="/" aria-label="Home"><FiHome /></Link>
          <FiChevronRight />
          <Link to="/books">Books</Link>
          <FiChevronRight />
          <Link to="/categories">{book.category}</Link>
          <FiChevronRight />
          <span>{book.title}</span>
        </nav>

        <section className="product-layout" aria-label={`${book.title} details`}>
          <div className="product-gallery">
            <div className="gallery-thumbnails" aria-label="Book images">
              {galleryImages.map((image, index) => (
                <button
                  type="button"
                  key={image}
                  className={`gallery-thumb ${activeImage === index ? 'is-selected' : ''}`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View book image ${index + 1}`}
                  aria-pressed={activeImage === index}
                >
                  <img src={image} alt="" />
                </button>
              ))}
            </div>
            <div className="book-cover-wrap">
              {currentImage
                ? <img className="book-cover" src={currentImage} alt={book.title} />
                : <span className="book-cover-placeholder" aria-label={`No cover image available for ${book.title}`}>
                  {book.title.slice(0, 1)}
                </span>}
            </div>
          </div>

          <div className="product-info">
            <span className="category-chip">{book.category}</span>
            <h1>{book.title}</h1>
            <p className="book-author">by <strong>{book.author}</strong></p>

            <div className="rating-line">
              <span className="rating-stars" aria-label={`${averageRating.toFixed(1)} out of 5 stars`}>
                <FiStar /> <strong>{averageRating.toFixed(1)}</strong>
              </span>
              <span className="review-count">({bookReviews.length} reviews)</span>
              <span className="rating-divider" />
              <button
                type="button"
                className={`wishlist-button ${wishlisted ? 'is-saved' : ''}`}
                onClick={handleWishlist}
                aria-pressed={wishlisted}
              >
                <FiBookmark /> {wishlisted ? 'Added to Wishlist' : 'Add to Wishlist'}
              </button>
            </div>
            {(wishlistError || storedWishlistError) && (
              <p className="text-sm text-red-700" role="alert">{wishlistError || storedWishlistError}</p>
            )}

            <div className="price-line"><strong>৳{book.price.toFixed(2)}</strong></div>
            <p className="book-description">{book.description}</p>

            <div className="book-specs">
              <div><FiBookOpen /><span>Author:</span><strong>{book.author}</strong></div>
              <div><FiBookOpen /><span>Category:</span><strong>{book.category}</strong></div>
              <div><FiCheckCircle /><span>Availability:</span><strong className={inStock ? 'in-stock' : 'out-of-stock'}>{inStock ? `${book.quantity} in stock` : 'Out of stock'}</strong></div>
            </div>

            <div className="purchase-actions">
              <div className="quantity-control" aria-label="Quantity">
                <button type="button" disabled={!inStock} onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">
                  <FiMinus />
                </button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" disabled={!inStock || quantity >= book.quantity} onClick={() => setQuantity((value) => Math.min(book.quantity, value + 1))} aria-label="Increase quantity">
                  <FiPlus />
                </button>
              </div>
              <button type="button" className="primary-buy-button" onClick={addBookToCart} disabled={!inStock}>
                <FiShoppingCart /> {inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              <button
                type="button"
                className="secondary-buy-button"
                disabled={!inStock}
                onClick={() => {
                  if (addBookToCart()) navigate('/cart');
                }}
              >
                <FiZap /> Buy Now
              </button>
            </div>
          </div>

          <aside className="product-aside">
            <div className="benefits-card">
              <div className="benefit-item"><span><FiTruck /></span><div><strong>Free Shipping</strong><small>On orders over ৳100</small></div></div>
              <div className="benefit-item"><span><FiShield /></span><div><strong>Secure Payment</strong><small>100% secure payment</small></div></div>
              <div className="benefit-item"><span><FiHeadphones /></span><div><strong>24/7 Support</strong><small>We’re here to help</small></div></div>
            </div>
            <div className="read-more-card">
              <div>
                <h2>Read More,<br />Grow More</h2>
                <p>Discover a world<br />of knowledge.</p>
              </div>
              <FiBookOpen aria-hidden="true" />
            </div>
          </aside>
        </section>

        <section className="lower-content">
          <div className="book-tabs">
            {['Description', 'Specifications', 'Customer Reviews'].map((tab) => (
              <button
                type="button"
                key={tab}
                className={activeTab === tab ? 'active-tab' : ''}
                onClick={() => setActiveTab(tab)}
                aria-pressed={activeTab === tab}
              >
                {tab === 'Customer Reviews' ? <FiStar /> : <FiBookOpen />}
                {tab === 'Customer Reviews' ? `${tab} (${bookReviews.length})` : tab}
              </button>
            ))}
          </div>
          <div className="detail-panel">
            <div className="tab-copy">
              {activeTab === 'Description' && (
                <p>{book.description}</p>
              )}
              {activeTab === 'Specifications' && (
                <dl className="specification-list">
                  <div><dt>Author</dt><dd>{book.author}</dd></div>
                  <div><dt>Category</dt><dd>{book.category}</dd></div>
                  <div><dt>Availability</dt><dd>{inStock ? `${book.quantity} in stock` : 'Out of stock'}</dd></div>
                </dl>
              )}
              {activeTab === 'Customer Reviews' && (
                <div className="customer-reviews">
                  <div className="customer-review-list" aria-live="polite">
                    {bookReviews.length === 0 ? (
                      <p className="no-reviews">No reviews yet. Be the first to review this book.</p>
                    ) : bookReviews.map((review, index) => (
                      <article className="customer-review" key={`${review.createdAt}-${index}`}>
                        <div className="customer-review-heading">
                          <strong>{review.name}</strong>
                          <span aria-label={`${review.rating} out of 5 stars`}>
                            {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                          </span>
                        </div>
                        <p>{review.comment}</p>
                        <small>{new Date(review.createdAt).toLocaleDateString()}</small>
                      </article>
                    ))}
                  </div>

                  <form className="review-form" onSubmit={submitReview}>
                    <h2>Write a review</h2>
                    <div className="review-form-fields">
                      <label>
                        Your name
                        <input
                          type="text"
                          value={reviewName}
                          onChange={(event) => setReviewName(event.target.value)}
                          maxLength={80}
                          required
                        />
                      </label>
                      <label>
                        Rating
                        <select
                          value={reviewRating}
                          onChange={(event) => setReviewRating(event.target.value)}
                        >
                          {[5, 4, 3, 2, 1].map((rating) => (
                            <option key={rating} value={rating}>{rating} {rating === 1 ? 'star' : 'stars'}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <label>
                      Your review
                      <textarea
                        value={reviewComment}
                        onChange={(event) => setReviewComment(event.target.value)}
                        maxLength={1000}
                        rows={4}
                        required
                      />
                    </label>
                    <button type="submit">Submit review</button>
                    {reviewMessage && <p className="review-message" role="status">{reviewMessage}</p>}
                  </form>
                </div>
              )}
            </div>
            <div className="review-summary">
              <div className="review-score"><strong>{averageRating.toFixed(1)}</strong><div><span>{'★'.repeat(Math.round(averageRating))}{'☆'.repeat(5 - Math.round(averageRating))}</span><small>{bookReviews.length} customer {bookReviews.length === 1 ? 'review' : 'reviews'}</small></div></div>
              <div className="review-bars">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const count = bookReviews.filter((review) => review.rating === stars).length;
                  const percent = bookReviews.length ? Math.round((count / bookReviews.length) * 100) : 0;

                  return (
                  <div className="review-bar-row" key={stars}>
                    <span>{stars} <FiStar /></span><div><i style={{ width: `${percent}%` }} /></div><strong>{percent}%</strong>
                  </div>
                  );
                })}
              </div>
              <div className="top-review">
                <strong>{bookReviews.length ? 'Latest Review' : 'Customer Reviews'}</strong>
                {bookReviews[0] ? (
                  <>
                    <div className="reviewer"><span>{bookReviews[0].name.slice(0, 2).toUpperCase()}</span><div><b>{bookReviews[0].name}</b><span>{'★'.repeat(bookReviews[0].rating)}{'☆'.repeat(5 - bookReviews[0].rating)}</span></div></div>
                    <p>{bookReviews[0].comment}</p>
                    <small>{new Date(bookReviews[0].createdAt).toLocaleDateString()}</small>
                  </>
                ) : <p className="no-reviews">Be the first to review this book.</p>}
              </div>
            </div>
          </div>
        </section>

        <section className="related-section">
          <div className="related-heading">
            <h2>Related Books</h2>
            <Link to="/books">View All <FiArrowRight /></Link>
          </div>
          <div className="related-books">
            {relatedBooks.map((relatedBook) => (
              <Link to={`/books/${relatedBook.id}`} className="related-book" key={relatedBook.id}>
                {relatedBook.image
                  ? <img src={relatedBook.image} alt={relatedBook.title} />
                  : <span className="related-book-placeholder">{relatedBook.title.slice(0, 1)}</span>}
                <strong>{relatedBook.title}</strong>
                <span>{relatedBook.author}</span>
                <b>৳{relatedBook.price.toFixed(2)}</b>
              </Link>
            ))}
            {relatedBooks.length === 0 && (
              <p className="related-empty">More reader favorites are coming soon.</p>
            )}
          </div>
          <button type="button" className="related-arrow related-arrow-left" aria-label="Previous books" onClick={() => navigate('/books')}>
            <FiArrowLeft />
          </button>
          <button type="button" className="related-arrow related-arrow-right" aria-label="More books" onClick={() => navigate('/books')}>
            <FiArrowRight />
          </button>
        </section>
      </div>
      {toastMessage && <div className="book-toast" role="status">{toastMessage}</div>}
    </main>
  );
}
