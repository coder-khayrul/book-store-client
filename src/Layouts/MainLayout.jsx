import Footer from '@/Components/Footer';
import Header from '@/Components/Header';
import { useCart } from '@/context/CartContext';
import { Outlet } from 'react-router';

const MainLayout = () => {
  const { toastMessage } = useCart();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <Outlet />
      <Footer />
      {toastMessage && (
        <div
          className="cart-toast fixed bottom-5 right-5 z-[60] flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-xl border border-amber-200 border-l-4 border-l-amber-500 bg-gradient-to-br from-amber-50 to-white px-4 py-3 text-sm font-medium text-slate-900 shadow-[0_12px_35px_rgba(180,83,9,0.16)]"
          role="status"
          aria-live="polite"
        >
          {toastMessage.book?.image || toastMessage.book?.galleryImages?.[0] ? (
            <img
              src={toastMessage.book.image || toastMessage.book.galleryImages[0]}
              alt=""
              className="h-12 w-9 shrink-0 rounded object-cover ring-1 ring-amber-200"
            />
          ) : toastMessage.book ? (
            <span className="flex h-12 w-9 shrink-0 items-center justify-center rounded bg-amber-100 font-semibold text-amber-800">
              {toastMessage.book.title.slice(0, 1)}
            </span>
          ) : null}
          <div className="min-w-0">
            {toastMessage.book && (
              <p className="truncate font-semibold">{toastMessage.book.title}</p>
            )}
            <p className="text-amber-800">{toastMessage.message}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainLayout;