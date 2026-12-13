import { FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from 'react-icons/fi';
import { useNavigate } from 'react-router';

import { Button } from '@/Components/ui/button';
import { Sheet, SheetContent } from '@/Components/ui/sheet';
import { useCart } from '@/context/CartContext';

export default function CartDrawer({ open, onOpenChange }) {
  const navigate = useNavigate();
  const { items, itemCount, updateQuantity, removeFromCart } = useCart();
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

  const continueShopping = () => {
    onOpenChange(false);
    navigate('/books');
  };

  const goToCheckout = () => {
    onOpenChange(false);
    navigate('/cart');
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full max-w-md p-0">
        <div className="flex h-full flex-col">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-xl font-semibold text-slate-900">Your cart</h2>
            <p className="mt-1 text-sm text-slate-500">
              {itemCount} {itemCount === 1 ? 'book' : 'books'}
            </p>
          </div>

          {items.length > 0 ? (
            <div className="min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto px-6">
              {items.map((item) => (
                <article key={item.id} className="flex gap-4 py-5">
                  {item.image ? (
                    <img src={item.image} alt="" className="h-24 w-16 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-2xl font-semibold text-amber-800">
                      {item.title.slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">{item.title}</h3>
                        <p className="mt-1 text-sm text-slate-500">by {item.author}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-700"
                        aria-label={`Remove ${item.title} from cart`}
                      >
                        <FiTrash2 aria-hidden="true" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="rounded-md border border-slate-200 p-1.5 text-slate-700 disabled:opacity-40"
                          aria-label={`Decrease ${item.title} quantity`}
                        >
                          <FiMinus aria-hidden="true" />
                        </button>
                        <span className="min-w-5 text-center text-sm" aria-live="polite">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.availableQuantity}
                          className="rounded-md border border-slate-200 p-1.5 text-slate-700 disabled:opacity-40"
                          aria-label={`Increase ${item.title} quantity`}
                        >
                          <FiPlus aria-hidden="true" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-slate-900">
                        ৳{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <FiShoppingBag className="h-10 w-10 text-slate-400" aria-hidden="true" />
              <p className="mt-4 font-medium text-slate-900">Your cart is empty</p>
              <p className="mt-1 text-sm text-slate-500">Add a book and it will appear here.</p>
            </div>
          )}

          <div className="space-y-3 border-t border-slate-200 bg-white px-6 py-5">
            <div className="flex justify-between text-sm font-semibold text-slate-900">
              <span>Subtotal</span>
              <span>৳{subtotal.toFixed(2)}</span>
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full border-amber-300 bg-white text-amber-800 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900 focus-visible:border-amber-500 focus-visible:ring-amber-200"
              onClick={continueShopping}
            >
              Continue shopping
            </Button>
            <Button
              type="button"
              className="w-full bg-amber-500 text-white shadow-sm hover:bg-amber-600 focus-visible:border-amber-500 focus-visible:ring-amber-200"
              onClick={goToCheckout}
              disabled={items.length === 0}
            >
              Checkout
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
