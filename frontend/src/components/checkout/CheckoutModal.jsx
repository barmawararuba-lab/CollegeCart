import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Building, CheckCircle2, MapPin, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';
import { clearCheckoutKey, getOrCreateCheckoutKey, ORDER_PLACED_NOTICE, PICKUP_PAYMENT_LABEL, PICKUP_PAYMENT_METHOD, PICKUP_PAYMENT_NOTICE } from '../../utils/checkoutPricing';
import { checkoutErrorMessage, finalizeCheckoutSuccess } from '../../utils/checkoutFlow';
import { formatOrderReference } from '../../utils/orderReference';
import { OFFICIAL_PICKUP_LOCATION } from '../../utils/pickupLocation.js';

const studentKey = (user) => user?.id || user?.userId || user?.email;

export const CheckoutModal = ({ isOpen, onClose, onOrderPlaced }) => {
  const { cart, refreshCart, clearCartAfterOrder } = useCart();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [error, setError] = useState('');
  const [quote, setQuote] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const onCloseRef = useRef(onClose);
  const onOrderPlacedRef = useRef(onOrderPlaced);
  onCloseRef.current = onClose;
  onOrderPlacedRef.current = onOrderPlaced;

  const loadQuote = useCallback(async () => {
    setIsLoadingQuote(true);
    setError('');
    try { setQuote(await orderService.getCheckoutQuote()); }
    catch (requestError) { setQuote(null); setError(checkoutErrorMessage(requestError, 'Could not load the current checkout quote.')); }
    finally { setIsLoadingQuote(false); }
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    setQuote(null);
    setConfirmedOrder(null);
    setError('');
    const recoverOrQuote = async () => {
      const account = studentKey(user);
      try {
        const key = account ? window.localStorage.getItem(`collegecart_checkout_idempotency_${encodeURIComponent(String(account))}`) : null;
        if (key) {
          try {
            const order = await orderService.getOrderByIdempotencyKey(key);
            if (!active) return;
            await finalizeCheckoutSuccess({
              order: order.data,
              account,
              key,
              clearCheckoutKey,
              refreshCart,
              clearCartAfterOrder,
              onOrderPlaced: onOrderPlacedRef.current,
              onClose: onCloseRef.current,
            });
            return;
          } catch (lookupError) {
            if (lookupError.status !== 404) throw lookupError;
          }
        }
        const currentQuote = await orderService.getCheckoutQuote();
        if (active) setQuote(currentQuote);
      } catch (requestError) {
        if (active) setError(checkoutErrorMessage(requestError, 'Could not load the current checkout quote.'));
      }
    };
    void recoverOrQuote();
    const closeOnEscape = (event) => { if (event.key === 'Escape' && !isSubmitting) onCloseRef.current?.(); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => { active = false; document.body.style.overflow = ''; window.removeEventListener('keydown', closeOnEscape); };
  }, [isOpen, user?.id, user?.userId, user?.email, refreshCart, clearCartAfterOrder]);

  if (!isOpen) return null;

  const placeOrder = async (event) => {
    event.preventDefault();
    if (!cart.length) {
      setError('Your cart is empty. Add items before placing an order.');
      return;
    }
    if (!quote?.available || !quote?.quoteToken) return;
    setIsSubmitting(true);
    setError('');
    const account = studentKey(user);
    let idempotencyKey;
    try {
      idempotencyKey = getOrCreateCheckoutKey(account);
      const result = await orderService.createOrder({ paymentMethod: PICKUP_PAYMENT_METHOD, pickupNote: OFFICIAL_PICKUP_LOCATION, quoteToken: quote.quoteToken }, idempotencyKey);
      setConfirmedOrder(result.data);
      await finalizeCheckoutSuccess({
        order: result.data,
        account,
        key: idempotencyKey,
        clearCheckoutKey,
        refreshCart,
        clearCartAfterOrder,
        onOrderPlaced: onOrderPlacedRef.current,
        onClose: onCloseRef.current,
      });
    } catch (requestError) {
      if (requestError.status === 409) {
        await loadQuote();
        setError('Prices or stock changed. Review the refreshed quote before placing your order.');
      } else {
        setError(checkoutErrorMessage(requestError, 'We could not place your order. Retry safely or check My Orders.'));
      }
    } finally { setIsSubmitting(false); }
  };

  return <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#21110B]/55 p-3 sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSubmitting) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="checkout-title" className="relative my-auto max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#D8C3AE] bg-[#FFFCF8] p-5 shadow-xl sm:p-7">
      <button type="button" aria-label="Close checkout" onClick={onClose} disabled={isSubmitting} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-lg text-[#633D29] hover:bg-[#F7EFE5] disabled:opacity-50"><X className="h-5 w-5" /></button>
      {confirmedOrder ? <div className="space-y-5 py-5 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
        <div><p className="text-sm font-semibold text-emerald-800">Order placed</p><h2 id="checkout-title" className="mt-1 break-words text-xl font-bold text-[#321B12]">Order {formatOrderReference(confirmedOrder.id)} placed</h2><p className="mt-2 text-sm text-[#715744]">Pickup point: {OFFICIAL_PICKUP_LOCATION}</p><p className="mt-1 text-sm text-[#715744]">Total: ₹{Number(confirmedOrder.totalAmount || 0).toLocaleString('en-IN')}</p><p className="mt-3 text-sm font-medium text-[#633D29]">{ORDER_PLACED_NOTICE}</p><p className="mt-1 text-xs text-[#715744]">Track the latest status in My Orders.</p></div>
        <button type="button" onClick={onClose} className="min-h-11 w-full rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white hover:bg-[#321B12]">Done</button>
      </div> : <form onSubmit={placeOrder} className="space-y-5">
        <div className="pr-10"><p className="text-xs font-semibold uppercase tracking-wide text-[#633D29]">Campus checkout</p><h2 id="checkout-title" className="mt-1 text-xl font-bold text-[#321B12]">Review and place order</h2><p className="mt-1 break-words text-sm text-[#715744]">{user?.name || 'Student account'}</p></div>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <div className="rounded-xl border border-[#D8C3AE] bg-white p-4"><p className="text-sm font-semibold text-[#321B12]">College Campus – Main Entrance</p><p className="mt-2 text-sm text-[#715744]">{OFFICIAL_PICKUP_LOCATION}</p></div>
        <div className="rounded-xl border border-[#D8C3AE] bg-white p-4"><div className="flex items-center gap-2 text-sm font-semibold text-[#321B12]"><Building className="h-4 w-4 text-[#633D29]" />{PICKUP_PAYMENT_LABEL}</div><p className="mt-2 text-xs text-[#715744]">{PICKUP_PAYMENT_NOTICE}</p></div>
        <div className="space-y-3 rounded-xl border border-[#D8C3AE] bg-[#F7EFE5] p-4 text-sm">
          <h3 className="font-semibold text-[#321B12]">Current server quote</h3>
          {isLoadingQuote && <p className="text-xs text-[#715744]">Refreshing prices and availability…</p>}
          {quote?.items?.map((item) => <div key={item.cartItemId} className="flex justify-between gap-3 text-xs"><span className="min-w-0 text-[#715744]">{item.productName} × {item.quantity}{!item.available && <span className="block text-red-700">{item.availabilityMessage || 'Unavailable'}</span>}</span><span className="shrink-0 text-[#321B12]">₹{Number(item.subtotal).toLocaleString('en-IN')}</span></div>)}
          {quote && <><div className="flex justify-between border-t border-[#D8C3AE] pt-2 text-[#715744]"><span>Items subtotal</span><span>₹{Number(quote.subtotal).toLocaleString('en-IN')}</span></div><div className="flex justify-between font-bold text-[#321B12]"><span>Total payable at pickup</span><span>₹{Number(quote.total).toLocaleString('en-IN')}</span></div></>}
          {!quote && !isLoadingQuote && <button type="button" onClick={loadQuote} className="text-sm font-semibold text-[#633D29] underline">Retry quote</button>}
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row"><button type="button" onClick={onClose} className="min-h-11 flex-1 rounded-lg border border-[#D8C3AE] px-4 text-sm font-semibold text-[#633D29] hover:bg-[#F7EFE5]">Back to cart</button><button type="submit" disabled={isSubmitting || isLoadingQuote || !cart.length || !quote?.available} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white hover:bg-[#321B12] disabled:cursor-not-allowed disabled:opacity-50">{isSubmitting ? 'Placing order…' : 'Place order'}<ArrowRight className="h-4 w-4" /></button></div>
      </form>}
    </section>
  </div>;
};
