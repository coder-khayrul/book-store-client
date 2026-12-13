import { useContext, useEffect, useMemo, useState } from 'react';
import {
  FiBookOpen,
  FiChevronRight,
  FiGrid,
  FiHeart,
  FiLogOut,
  FiPackage,
  FiShoppingCart,
  FiTrash2,
} from 'react-icons/fi';
import { Link, Navigate, useNavigate } from 'react-router';

import { Button } from '@/Components/ui/button';
import { AuthContext } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useBooks } from '@/context/useBooks';
import { fetchOrderHistory } from '@/data/orders';

const dashboardSections = [
  { id: 'overview', label: 'Overview', icon: FiGrid },
  { id: 'orders', label: 'Orders', icon: FiPackage },
  { id: 'wishlist', label: 'Wishlist', icon: FiHeart },
];

function WishlistBookCard({ book, onRemove, onAddToCart }) {
  const inStock = book.isStock && book.quantity > 0;

  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-[0_18px_40px_rgba(15,23,42,0.09)]">
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-amber-100 to-orange-100">
        {book.image ? (
          <img
            src={book.image}
            alt={book.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl font-semibold text-amber-800">
            {book.title.slice(0, 1)}
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-amber-800 shadow-sm">
          {book.category}
        </span>
        <button
          type="button"
          onClick={() => onRemove(book)}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-rose-600 shadow-sm transition hover:bg-rose-50"
          aria-label={`Remove ${book.title} from wishlist`}
        >
          <FiTrash2 aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-4 p-5">
        <div className="min-h-16">
          <h3 className="line-clamp-2 text-lg font-semibold text-slate-900">{book.title}</h3>
          <p className="mt-1 text-sm text-slate-500">by {book.author}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-lg font-bold text-amber-800">৳{book.price.toFixed(2)}</span>
          <span className={`text-xs font-medium ${inStock ? 'text-emerald-700' : 'text-slate-500'}`}>
            {inStock ? 'In stock' : 'Currently unavailable'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
          <Link to={`/books/${book.id}`} className="w-full">
            <Button variant="outline" className="w-full border-amber-200 text-amber-900 hover:bg-amber-50">
              Details
            </Button>
          </Link>
          <Button
            type="button"
            className="w-full bg-amber-500 text-white hover:bg-amber-600"
            onClick={() => onAddToCart(book)}
            disabled={!inStock}
          >
            <FiShoppingCart aria-hidden="true" />
            Add
          </Button>
        </div>
      </div>
    </article>
  );
}

function OrdersContent({ orders, loading, error }) {
  if (loading) {
    return <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">Loading your orders…</p>;
  }
  if (error) {
    return <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800" role="alert">{error}</p>;
  }
  if (orders.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-amber-200 bg-white px-6 py-14 text-center">
        <FiPackage className="mx-auto h-10 w-10 text-amber-500" aria-hidden="true" />
        <h3 className="mt-4 text-lg font-semibold text-slate-900">No orders yet</h3>
        <p className="mt-1 text-sm text-slate-600">Your purchases will appear here after checkout.</p>
        <Link to="/books">
          <Button className="mt-5 bg-amber-500 text-white hover:bg-amber-600">Explore books</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <article key={order.orderId} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Order #{order.orderId}</p>
              <p className="mt-1 text-xl font-bold text-slate-900">৳{Number(order.totalAmount).toFixed(2)}</p>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">
              {order.status}
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {order.items.map((item, index) => (
              <div key={`${item.bookId}-${index}`} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                {item.image ? (
                  <img src={item.image} alt="" className="h-16 w-12 shrink-0 rounded-lg object-cover" />
                ) : (
                  <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg bg-amber-100 font-semibold text-amber-800">
                    {item.title.slice(0, 1)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.quantity} × ৳{Number(item.unitPrice).toFixed(2)}
                  </p>
                </div>
                {item.bookId && (
                  <Link
                    to={`/books/${item.bookId}`}
                    className="rounded-full p-2 text-amber-700 transition hover:bg-amber-100"
                    aria-label={`View ${item.title}`}
                  >
                    <FiChevronRight aria-hidden="true" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user, logOutUser } = useContext(AuthContext) ?? {};
  const navigate = useNavigate();
  const { books, loading: booksLoading, error: booksError } = useBooks();
  const {
    addToCart,
    itemCount,
    toggleWishlist,
    wishlistBookIds,
    wishlistError,
  } = useCart();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');
  const [activeSection, setActiveSection] = useState('overview');
  const [logoutError, setLogoutError] = useState('');
  const wishlistBooks = useMemo(
    () => wishlistBookIds
      .map((bookId) => books.find((book) => book.id === bookId))
      .filter(Boolean),
    [books, wishlistBookIds],
  );

  useEffect(() => {
    if (!user) return undefined;

    let active = true;
    const loadOrders = async () => {
      try {
        const idToken = await user.getIdToken(true);
        const orderHistory = await fetchOrderHistory(idToken);
        if (active) setOrders(orderHistory);
      } catch (error) {
        if (active) setOrdersError(error.message || 'Could not load your order history.');
      } finally {
        if (active) setOrdersLoading(false);
      }
    };

    loadOrders();
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) {
    return <Navigate to="/login" state={{ from: '/dashboard' }} replace />;
  }

  const initials = (user.displayName?.[0] || user.email?.[0] || 'U').toUpperCase();
  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logOutUser();
      navigate('/');
    } catch (error) {
      setLogoutError(error.message || 'Could not log out. Please try again.');
    }
  };
  const activeSectionInfo = dashboardSections.find((section) => section.id === activeSection);

  const renderWishlist = () => {
    if (wishlistError) {
      return <p className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800" role="alert">{wishlistError}</p>;
    }
    if (booksLoading) {
      return <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">Loading wishlist…</p>;
    }
    if (booksError) {
      return <p className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800" role="alert">{booksError}</p>;
    }
    if (wishlistBooks.length === 0) {
      return (
        <div className="rounded-3xl border border-dashed border-amber-200 bg-white px-6 py-14 text-center">
          <FiHeart className="mx-auto h-10 w-10 text-amber-500" aria-hidden="true" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">Your wishlist is empty</h3>
          <p className="mt-1 text-sm text-slate-600">Tap the heart on a book to save it for later.</p>
          <Link to="/books">
            <Button className="mt-5 bg-amber-500 text-white hover:bg-amber-600">Discover books</Button>
          </Link>
        </div>
      );
    }

    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {wishlistBooks.map((book) => (
          <WishlistBookCard
            key={book.id}
            book={book}
            onRemove={toggleWishlist}
            onAddToCart={addToCart}
          />
        ))}
      </div>
    );
  };

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-slate-50/70 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-24">
          <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-amber-500 to-orange-400 text-lg font-bold text-white shadow-sm">
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="h-full w-full object-cover" />
              ) : initials}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900">{user.displayName || 'Book Lover'}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          <p className="mb-2 mt-6 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            My account
          </p>
          <nav aria-label="Customer dashboard" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {dashboardSections.map(({ id, label, icon: Icon }) => {
              const count = id === 'orders' ? orders.length : id === 'wishlist' ? wishlistBookIds.length : null;
              const selected = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  aria-current={selected ? 'page' : undefined}
                  className={`flex min-w-0 items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-medium transition ${
                    selected
                      ? 'bg-amber-100 text-amber-950 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${selected ? 'text-amber-700' : 'text-slate-400'}`} aria-hidden="true" />
                  <span className="flex-1 truncate">{label}</span>
                  {count !== null && (
                    <span className={`rounded-full px-2 py-0.5 text-xs ${selected ? 'bg-white/80 text-amber-900' : 'bg-slate-100 text-slate-500'}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {logoutError && (
            <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-700" role="alert">{logoutError}</p>
          )}
          <div className="mt-4 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
            >
              <FiLogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </aside>

        <section className="min-w-0">
          <header className="mb-6 flex flex-col justify-between gap-4 rounded-3xl border border-amber-100 bg-gradient-to-r from-amber-50 via-white to-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">Customer dashboard</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {activeSection === 'overview' ? `Welcome back, ${user.displayName?.split(' ')[0] || 'reader'}` : activeSectionInfo?.label}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                {activeSection === 'overview'
                  ? 'Your reading life, all in one place.'
                  : activeSection === 'orders'
                    ? 'Review your purchases and order status.'
                    : 'Books you’ve saved for your next great read.'}
              </p>
            </div>
            <Link to="/books">
              <Button variant="outline" className="border-amber-200 bg-white text-amber-900 hover:bg-amber-50">
                <FiBookOpen aria-hidden="true" />
                Browse books
              </Button>
            </Link>
          </header>

          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { label: 'Total orders', value: orders.length, icon: FiPackage, tint: 'bg-blue-50 text-blue-700' },
                  { label: 'Wishlist books', value: wishlistBookIds.length, icon: FiHeart, tint: 'bg-rose-50 text-rose-700' },
                  { label: 'Books in cart', value: itemCount, icon: FiShoppingCart, tint: 'bg-amber-50 text-amber-800' },
                ].map(({ label, value, icon: Icon, tint }) => (
                  <div key={label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-4 text-sm text-slate-500">{label}</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Recent orders</h2>
                    <p className="mt-1 text-sm text-slate-500">Your latest purchases</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('orders')}
                    className="text-sm font-semibold text-amber-800 hover:text-amber-900"
                  >
                    View all
                  </button>
                </div>
                {ordersLoading ? (
                  <p className="py-4 text-sm text-slate-500">Loading orders…</p>
                ) : ordersError ? (
                  <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800" role="alert">{ordersError}</p>
                ) : orders.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">You haven’t placed an order yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {orders.slice(0, 3).map((order) => (
                      <div key={order.orderId} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                        <div>
                          <p className="font-semibold text-slate-900">Order #{order.orderId}</p>
                          <p className="mt-0.5 text-sm text-slate-500">{order.items.length} {order.items.length === 1 ? 'book' : 'books'}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-slate-900">৳{Number(order.totalAmount).toFixed(2)}</span>
                          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">{order.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Saved for later</h2>
                    <p className="mt-1 text-sm text-slate-500">A few books from your wishlist</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('wishlist')}
                    className="text-sm font-semibold text-amber-800 hover:text-amber-900"
                  >
                    View wishlist
                  </button>
                </div>
                {booksLoading ? (
                  <p className="py-4 text-sm text-slate-500">Loading wishlist…</p>
                ) : booksError ? (
                  <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800" role="alert">{booksError}</p>
                ) : wishlistBooks.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">Your wishlist is empty. Save a book to see it here.</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-3">
                    {wishlistBooks.slice(0, 3).map((book) => (
                      <Link
                        key={book.id}
                        to={`/books/${book.id}`}
                        className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 transition hover:bg-amber-50"
                      >
                        {book.image ? (
                          <img src={book.image} alt="" className="h-14 w-10 shrink-0 rounded object-cover" />
                        ) : (
                          <span className="flex h-14 w-10 shrink-0 items-center justify-center rounded bg-amber-100 font-semibold text-amber-800">
                            {book.title.slice(0, 1)}
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="block line-clamp-2 text-sm font-semibold text-slate-900">{book.title}</span>
                          <span className="mt-1 block text-xs text-slate-500">৳{book.price.toFixed(2)}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'orders' && (
            <OrdersContent orders={orders} loading={ordersLoading} error={ordersError} />
          )}

          {activeSection === 'wishlist' && renderWishlist()}
        </section>
      </div>
    </main>
  );
}
