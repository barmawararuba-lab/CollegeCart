import {
  ShoppingBag, Trash2, Plus, Minus, ArrowRight, ArrowLeft,
  MapPin
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { Badge } from '../../components/common/Badge';
import { cartSubtotal } from '../../utils/checkoutPricing';

export const CartPage = ({ onProceedToCheckout, onBrowseCatalog }) => {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItemsCount,
    subtotal,
    total
  } = useCart();

  return (
    <div className="bg-[#F7EFE5] py-8 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full min-h-[calc(100vh-16rem)]">

      {/* Header & Back link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D8C3AE] mb-8">
        <div>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#633D29] hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </button>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#321B12] tracking-tight">
              Student Shopping Cart
            </h1>
            <Badge variant="primary">{totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}</Badge>
          </div>
        </div>

        {cart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-[#633D29] hover:bg-[#633D29]/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer self-start sm:self-auto"
          >
            Clear Entire Cart
          </button>
        )}
      </div>

      {cart.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Cart Items List */}
          <div className="lg:col-span-8 space-y-4">

            {/* Items Table / Cards */}
            <div className="bg-white rounded-xl border border-[#D8C3AE] shadow-xs divide-y divide-[#D8C3AE] overflow-hidden">
              {cart.map((item) => (
                <div key={item.product.id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

                  {/* Thumbnail & Title */}
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover border border-[#D8C3AE] bg-[#F7EFE5] shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase font-bold text-[#633D29] tracking-wider">
                        {item.product.category}
                      </span>
                      <h3 className="font-semibold text-xs sm:text-sm text-[#321B12] line-clamp-2">
                        {item.product.name}
                      </h3>
                      <div className="text-xs font-bold text-[#633D29] mt-1">
                        ₹{item.product.price.toLocaleString('en-IN')}{' '}
                        {item.product.originalPrice && (
                          <span className="text-[11px] text-[#633D29] line-through font-normal">
                            ₹{item.product.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quantity Stepper & Subtotal */}
                  <div className="flex items-center justify-between w-full sm:w-auto sm:justify-end gap-6 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#D8C3AE]">
                    <div className="flex items-center border border-[#D8C3AE] rounded-lg bg-[#F7EFE5]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, -1)}
                        className="p-1.5 text-[#633D29] hover:text-[#321B12] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-[#321B12]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, 1)}
                        className="p-1.5 text-[#633D29] hover:text-[#321B12] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[80px]">
                      <div className="text-sm font-bold text-[#321B12]">
                        ₹{cartSubtotal([item]).toLocaleString('en-IN')}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-[11px] text-[#633D29] hover:text-[#633D29] inline-flex items-center gap-1 mt-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-4 space-y-4">
            {/* Price Breakdown Card */}
            <div className="bg-white p-5 rounded-xl border border-[#D8C3AE] shadow-xs space-y-4">
              <h3 className="font-bold text-xs uppercase tracking-wider text-[#321B12]">
                Order Summary
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-[#633D29]">
                  <span>Items Subtotal ({totalItemsCount} items)</span>
                  <span className="font-semibold text-[#321B12]">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex justify-between text-base font-bold text-[#321B12] pt-3 border-t border-[#D8C3AE]">
                  <span>Total Amount</span>
                  <span className="text-[#633D29]">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <button
                type="button"
                onClick={onProceedToCheckout}
                className="w-full py-3 px-4 bg-[#633D29] hover:bg-[#321B12] text-white font-bold text-xs sm:text-sm rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs active:scale-98"
              >
                <span>Proceed to Campus Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center text-[11px] text-[#633D29] flex items-center justify-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#633D29]" />
                <span>Pay when you collect at a campus pickup hub</span>
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#D8C3AE] p-12 sm:p-16 text-center space-y-3 max-w-lg mx-auto shadow-xs">
          <div className="w-14 h-14 rounded-full bg-slate-100 text-[#633D29] mx-auto flex items-center justify-center">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="font-bold text-[#321B12] text-lg">Your shopping cart is empty</h2>
          <p className="text-xs text-[#633D29] max-w-sm mx-auto leading-relaxed">
            You don&apos;t have any textbooks, tech supplies, or dorm essentials in your cart right now.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="bg-[#633D29] hover:bg-[#321B12] text-white px-5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer shadow-xs inline-flex items-center gap-1.5"
            >
              <span>Explore Campus Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
