import { useEffect, useRef } from 'react';
import { X, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export const CartDrawer = ({ onBrowseCatalog, onViewFullCart }) => {
  const { cart, isCartOpen, setIsCartOpen, totalItemsCount, subtotal, cartLoading } = useCart();
  const drawerRef = useRef(null);

  useEffect(() => {
    if (!isCartOpen) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setIsCartOpen(false); };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    drawerRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
      previousFocus?.focus?.();
    };
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;
  const closeAndNavigate = (callback) => {
    setIsCartOpen(false);
    callback?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#21110B]/45" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsCartOpen(false); }}>
      <aside ref={drawerRef} role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" tabIndex={-1} className="flex h-full w-full max-w-md flex-col border-l border-[#D8C3AE] bg-[#FFFCF8] shadow-xl">
        <div className="flex min-h-16 items-center justify-between border-b border-[#D8C3AE] px-5">
          <div className="flex items-center gap-2"><ShoppingBag className="h-5 w-5 text-[#633D29]" /><h2 id="cart-drawer-title" className="text-base font-semibold text-[#321B12]">Cart preview</h2><span className="text-xs text-[#715744]">{totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}</span></div>
          <button type="button" onClick={() => setIsCartOpen(false)} aria-label="Close cart preview" className="grid h-10 w-10 place-items-center rounded-lg text-[#633D29] hover:bg-[#F7EFE5]"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {cartLoading ? <p role="status" className="py-8 text-center text-sm text-[#715744]">Loading saved cart…</p> : cart.length ? <ul className="divide-y divide-[#E8D5C1]">
            {cart.map((item) => <li key={item.cartItemId || item.product.id} className="flex items-center gap-3 py-4 first:pt-0">
              {item.product.image ? <img src={item.product.image} alt="" className="h-14 w-14 rounded-lg border border-[#D8C3AE] object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-lg bg-[#F7EFE5] text-[#633D29]"><ShoppingBag className="h-5 w-5" /></span>}
              <div className="min-w-0 flex-1"><p className="line-clamp-2 text-sm font-medium text-[#321B12]">{item.product.name}</p><p className="mt-1 text-xs text-[#715744]">Qty {item.quantity} · ₹{Number(item.product.price).toLocaleString('en-IN')} each</p></div>
              <p className="shrink-0 text-sm font-semibold text-[#321B12]">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</p>
            </li>)}
          </ul> : <div className="py-12 text-center"><ShoppingBag className="mx-auto h-8 w-8 text-[#A8795D]" /><h3 className="mt-3 text-sm font-semibold text-[#321B12]">Your cart is empty</h3><p className="mt-1 text-sm text-[#715744]">Browse products and add what you need.</p><button type="button" onClick={() => closeAndNavigate(onBrowseCatalog)} className="mt-4 min-h-10 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white hover:bg-[#321B12]">Browse catalog</button></div>}
        </div>
        {cart.length > 0 && <div className="border-t border-[#D8C3AE] bg-white p-5">
          <div className="mb-4 flex justify-between text-sm"><span className="text-[#715744]">Subtotal</span><strong className="text-[#321B12]">₹{subtotal.toLocaleString('en-IN')}</strong></div>
          <button type="button" onClick={() => closeAndNavigate(onViewFullCart)} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white hover:bg-[#321B12]">Full cart <ArrowRight className="h-4 w-4" /></button>
        </div>}
      </aside>
    </div>
  );
};
