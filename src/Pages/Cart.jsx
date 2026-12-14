import { useContext, useEffect, useRef, useState } from 'react';
import { FiArrowLeft, FiCheckCircle, FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from 'react-icons/fi';
import { Link, useSearchParams } from 'react-router';

import { Button } from '@/Components/ui/button';
import { AuthContext } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { placeOrder } from '@/data/orders';

export default function CartPage() {
  const { user, sendVerificationEmail, setUser } = useContext(AuthContext) ?? {};
  const { items, itemCount, updateQuantity, removeFromCart, clearCart } = useCart();
  const [deliveryDetails, setDeliveryDetails] = useState({
    fullName: user?.displayName || '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [verificationMessage, setVerificationMessage] = useState('');
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const [searchParams, setSearchParams] = useSearchParams();
  const clearedReturnedCart = useRef(false);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const paymentStatus = searchParams.get('payment');
  const returnOrderId = Number(searchParams.get('orderId'));
  const hasSuccessfulReturn = paymentStatus === 'success' && Number.isSafeInteger(returnOrderId) && returnOrderId > 0;
  const returnedOrder = hasSuccessfulReturn
    ? {
      orderId: returnOrderId,
      totalAmount: /^\d+(\.\d{1,2})?$/.test(searchParams.get('totalAmount') || '')
        ? searchParams.get('totalAmount')
        : '',
      paymentMethod: 'PayStation',
    }
    : null;
  const completedOrder = returnedOrder || placedOrder;
  const paymentReturnMessage = paymentStatus === 'failed'
    ? 'PayStation could not complete the payment. Your order was cancelled; you can review your cart and try again.'
    : paymentStatus === 'processing'
      ? 'PayStation has not confirmed this payment yet. Your order remains pending; do not place another order for the same items.'
      : paymentStatus === 'refund'
        ? 'PayStation reports that this transaction was refunded. Contact support if you still need help with your order.'
        : '';

  useEffect(() => {
    if (hasSuccessfulReturn && !clearedReturnedCart.current) {
      clearedReturnedCart.current = true;
      clearCart();
    }
  }, [clearCart, hasSuccessfulReturn]);

  const updateDeliveryDetails = (event) => {
    const { name, value } = event.target;
    setDeliveryDetails((current) => ({ ...current, [name]: value }));
  };

  const handleSendVerification = async () => {
    setIsSendingVerification(true);
    setVerificationMessage('');
    try {
      await sendVerificationEmail(user);
      setVerificationMessage('Verification email sent. Check your inbox, then refresh your verification status here.');
    } catch (error) {
      setVerificationMessage(error.message || 'Could not send the verification email. Please try again.');
    } finally {
      setIsSendingVerification(false);
    }
  };

  const handleRefreshVerification = async () => {
    setVerificationMessage('');
    try {
      await user.reload();
      await user.getIdToken(true);
      setUser({ ...user });
      if (!user.emailVerified) {
        setVerificationMessage('Your email is not verified yet. Open the link in your email, then check again.');
      }
    } catch (error) {
      setVerificationMessage(error.message || 'Could not refresh your verification status.');
    }
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    if (!user || items.length === 0) return;

    if (searchParams.has('payment')) {
      const next = new URLSearchParams(searchParams);
      next.delete('payment');
      next.delete('orderId');
      next.delete('totalAmount');
      setSearchParams(next, { replace: true });
    }
    setIsSubmitting(true);
    setCheckoutError('');
    try {
      const idToken = await user.getIdToken(true);
      const order = await placeOrder({
        idToken,
        items: items.map((item) => ({ bookId: item.id, quantity: item.quantity })),
        shippingAddress: deliveryDetails,
        paymentMethod,
      });
      if (paymentMethod === 'paystation') {
        if (typeof order.paymentUrl !== 'string') {
          throw new Error('PayStation did not return a checkout link. Please try again.');
        }
        window.location.assign(order.paymentUrl);
      } else {
        clearCart();
        setPlacedOrder(order);
      }
    } catch (error) {
      setCheckoutError(error.message || 'Your order could not be placed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <FiShoppingBag className="mx-auto h-12 w-12 text-amber-600" aria-hidden="true" />
        <h1 className="mt-4 text-3xl font-bold text-slate-900">Sign in to access your cart</h1>
        <p className="mt-3 text-slate-600">Your cart and checkout are available after you sign in.</p>
        <Link to="/login" state={{ from: '/cart' }}>
          <Button className="mt-6">Sign in</Button>
        </Link>
      </main>
    );
  }

  if (!user.emailVerified) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-3xl font-bold text-slate-900">Verify your email to checkout</h1>
        <p className="mt-3 text-slate-600">
          We use your verified email to match your account to your customer record.
          Your cart will remain available while you verify.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={handleSendVerification} disabled={isSendingVerification}>
            {isSendingVerification ? 'Sending…' : 'Send verification email'}
          </Button>
          <Button type="button" variant="outline" onClick={handleRefreshVerification}>
            I verified my email
          </Button>
        </div>
        {verificationMessage && <p className="mt-4 text-sm text-slate-700" role="status">{verificationMessage}</p>}
      </main>
    );
  }

  if (completedOrder) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <section className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <FiCheckCircle className="mx-auto h-14 w-14 text-emerald-600" aria-hidden="true" />
          <h1 className="mt-4 text-3xl font-bold text-slate-900">Order placed successfully</h1>
          <p className="mt-3 text-slate-600">
            {completedOrder.paymentMethod === 'PayStation'
              ? <>Payment confirmed for order <strong>#{completedOrder.orderId}</strong>{completedOrder.totalAmount && <>: ৳{completedOrder.totalAmount}</>}.</>
              : <>Order <strong>#{completedOrder.orderId}</strong> is confirmed. Pay ৳{completedOrder.totalAmount} by cash on delivery.</>}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/books"><Button>Continue shopping</Button></Link>
            <Link to="/"><Button variant="outline">Back to home</Button></Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link to="/books" className="inline-flex items-center gap-2 text-sm font-medium text-amber-700 hover:text-amber-800">
          <FiArrowLeft aria-hidden="true" /> Continue shopping
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Your Cart</h1>
        <p className="mt-2 text-slate-600">{itemCount} {itemCount === 1 ? 'book' : 'books'} ready for checkout</p>
      </div>

      {paymentReturnMessage && (
        <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="status">
          {paymentReturnMessage}
        </p>
      )}
      {items.length === 0 ? (
        <section className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center">
          <FiShoppingBag className="mx-auto h-12 w-12 text-slate-400" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">Your cart is empty</h2>
          <p className="mt-2 text-slate-600">Find a book you love and add it to your cart.</p>
          <Link to="/books"><Button className="mt-6">Browse books</Button></Link>
        </section>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)]">
          <section aria-label="Cart items" className="space-y-4">
            {items.map((item) => (
              <article key={item.id} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                {item.image ? (
                  <img src={item.image} alt="" className="h-28 w-20 rounded-lg object-cover" />
                ) : (
                  <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-3xl font-semibold text-amber-800">
                    {item.title.slice(0, 1)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold text-slate-900">{item.title}</h2>
                      <p className="mt-1 text-sm text-slate-500">by {item.author}</p>
                      <p className="mt-2 font-semibold text-slate-800">৳{item.price.toFixed(2)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-700"
                      aria-label={`Remove ${item.title} from cart`}
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="rounded-md border border-slate-200 p-1.5 text-slate-700 disabled:opacity-40"
                      aria-label={`Decrease ${item.title} quantity`}
                    >
                      <FiMinus aria-hidden="true" />
                    </button>
                    <span className="min-w-6 text-center text-sm font-medium" aria-live="polite">{item.quantity}</span>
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
                </div>
              </article>
            ))}
          </section>

          <form onSubmit={handlePlaceOrder} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Delivery details</h2>
              <p className="mt-1 text-sm text-slate-600">Enter where you would like your order delivered.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                Full name
                <input name="fullName" value={deliveryDetails.fullName} onChange={updateDeliveryDetails} minLength={2} maxLength={120} required className="h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" autoComplete="name" />
              </label>
              <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                Phone number
                <input name="phone" type="tel" value={deliveryDetails.phone} onChange={updateDeliveryDetails} minLength={6} maxLength={40} required className="h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" autoComplete="tel" />
              </label>
              <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                Street address
                <textarea name="address" value={deliveryDetails.address} onChange={updateDeliveryDetails} minLength={5} maxLength={500} required rows={3} className="w-full rounded-lg border border-slate-300 p-3 font-normal" autoComplete="street-address" />
              </label>
              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                City
                <input name="city" value={deliveryDetails.city} onChange={updateDeliveryDetails} minLength={2} maxLength={120} required className="h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" autoComplete="address-level2" />
              </label>
              <label className="space-y-1.5 text-sm font-medium text-slate-700">
                Postal code
                <input name="postalCode" value={deliveryDetails.postalCode} onChange={updateDeliveryDetails} minLength={3} maxLength={20} required className="h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" autoComplete="postal-code" />
              </label>
            </div>

            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">Payment method</legend>
              <label className={`mt-3 flex items-start gap-3 rounded-xl border p-4 ${paymentMethod === 'cash_on_delivery' ? 'border-amber-300 bg-amber-50' : 'border-slate-200'}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash_on_delivery"
                  checked={paymentMethod === 'cash_on_delivery'}
                  onChange={() => setPaymentMethod('cash_on_delivery')}
                  className="mt-1 accent-amber-600"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-900">Cash on delivery</span>
                  <span className="mt-1 block text-sm text-slate-600">Pay in cash when your books arrive.</span>
                </span>
              </label>
              <label className={`mt-3 flex items-start gap-3 rounded-xl border p-4 ${paymentMethod === 'paystation' ? 'border-amber-300 bg-amber-50' : 'border-slate-200'}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="paystation"
                  checked={paymentMethod === 'paystation'}
                  onChange={() => setPaymentMethod('paystation')}
                  className="mt-1 accent-amber-600"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-900">PayStation</span>
                  <span className="mt-1 block text-sm text-slate-600">Pay securely by card, mobile wallet, or online banking.</span>
                </span>
              </label>
            </fieldset>

            <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>৳{subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-base font-semibold text-slate-900">
                <span>{paymentMethod === 'paystation' ? 'Total to pay' : 'Total due on delivery'}</span>
                <span>৳{subtotal.toFixed(2)}</span>
              </div>
            </div>

            {checkoutError && <p className="text-sm text-red-700" role="alert">{checkoutError}</p>}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Placing order…' : paymentMethod === 'paystation' ? 'Continue to PayStation' : 'Place order'}
            </Button>
          </form>
        </div>
      )}
    </main>
  );
}
