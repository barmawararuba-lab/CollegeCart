import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { request } from '../api/client';
import { useAuth } from './AuthContext';
import { cartSubtotal } from '../utils/checkoutPricing';

const CartContext = createContext(null);

function normalizeCart(response) {
  return (response?.items || []).map((item) => ({
    cartItemId: item.cartItemId,
    product: { id: String(item.productId), name: item.name, image: item.image || '', price: Number(item.unitPrice), category: '', inStock: item.available },
    quantity: Number(item.quantity), available: item.available,
  }));
}

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState('');

  const refreshCart = useCallback(async () => {
    setCartError('');
    const response = await request('/cart');
    setCart(normalizeCart(response));
    return response;
  }, []);

  useEffect(() => {
    if (!user?.isLoggedIn || user.role !== 'student') {
      setCart([]);
      setCartLoading(false);
      return undefined;
    }
    let active = true;
    setCart([]);
    setCartLoading(true);
    request('/cart')
      .then((response) => { if (active) setCart(normalizeCart(response)); })
      .catch((error) => { if (active) setCartError(error.message || 'Could not load your saved cart.'); })
      .finally(() => { if (active) setCartLoading(false); });
    return () => { active = false; };
  }, [user?.isLoggedIn, user?.role, user?.id, user?.email]);

  const addToCart = async (product, quantity = 1) => {
    const productId = Number(product?.id);
    if (!Number.isSafeInteger(productId) || productId < 1) throw new Error('This product is not available for checkout.');
    setCartError('');
    try {
      const response = await request('/cart/items', { method: 'POST', body: { productId, quantity } });
      setCart(normalizeCart(response));
      setIsCartOpen(true);
    } catch (error) { setCartError(error.message || 'Could not add this product to your cart.'); throw error; }
  };

  const removeFromCart = async (productId) => {
    const item = cart.find((entry) => entry.product.id === String(productId));
    if (!item) return;
    setCartError('');
    try {
      await request('/cart/items/' + item.cartItemId, { method: 'DELETE' });
      setCart((previous) => previous.filter((entry) => entry.cartItemId !== item.cartItemId));
    } catch (error) { setCartError(error.message || 'Could not remove this cart item.'); throw error; }
  };

  const updateQuantity = async (productId, delta) => {
    const item = cart.find((entry) => entry.product.id === String(productId));
    if (!item) return;
    const quantity = item.quantity + delta;
    if (quantity < 1) return removeFromCart(productId);
    setCartError('');
    try {
      const response = await request('/cart/items/' + item.cartItemId, { method: 'PATCH', body: { quantity } });
      setCart(normalizeCart(response));
    } catch (error) { setCartError(error.message || 'Could not update this cart item.'); throw error; }
  };

  const clearCart = async () => {
    setCartError('');
    const results = await Promise.allSettled(cart.map((item) => request('/cart/items/' + item.cartItemId, { method: 'DELETE' })));
    const failed = results.find((result) => result.status === 'rejected');
    if (failed) {
      await refreshCart().catch(() => {});
      setCartError(failed.reason?.message || 'Could not clear the cart.');
      throw failed.reason;
    }
    setCart([]);
  };

  const clearCartAfterOrder = useCallback(() => {
    setCart([]);
    setCartError('');
  }, []);

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartSubtotal(cart);
  return <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, clearCartAfterOrder, refreshCart, totalItemsCount, subtotal, total: subtotal, isCartOpen, setIsCartOpen, cartLoading, cartError }}>{children}</CartContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
