import { useState } from 'react';
import { Star, ShoppingBag, Eye, Check } from 'lucide-react';
import { Badge } from './Badge';
import { useCart } from '../../context/CartContext';

export const ProductCard = ({ product, onQuickView }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');
  const category = product.categoryName || product.category || 'Campus item';
  const handleAddToCart = async (event) => {
    event.stopPropagation();
    setError('');
    try {
      await addToCart(product);
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1200);
    } catch (requestError) {
      setError(requestError.message || 'Could not add this item.');
    }
  };
  return <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] transition-colors hover:border-[#A8795D]">
    <button type="button" onClick={() => onQuickView?.(product)} className="relative block aspect-[4/3] w-full overflow-hidden bg-[#F7EFE5] text-left" aria-label={'View details for ' + product.name}>
      {product.image ? <img src={product.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]" /> : <span className="grid h-full place-items-center text-sm text-[#715744]">No image available</span>}
      <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md border border-[#D8C3AE] bg-[#FFFCF8]/95 px-2.5 py-1.5 text-xs font-semibold text-[#321B12]"><Eye className="h-3.5 w-3.5" />Quick view</span>
      {product.discountPercentage > 0 && <span className="absolute right-2 top-2 rounded-full bg-[#FFFCF8] px-2 py-1 text-xs font-semibold text-[#633D29]">{product.discountPercentage}% off</span>}
    </button>
    <div className="flex flex-1 flex-col p-4"><div className="mb-1 flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-medium text-[#715744]">{category}</span>{product.rating ? <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-xs font-medium text-amber-800"><Star className="h-3 w-3 fill-amber-500 text-amber-500" />{product.rating}</span> : null}</div>
      <button type="button" onClick={() => onQuickView?.(product)} className="min-h-11 line-clamp-2 break-words text-left text-sm font-semibold leading-5 text-[#321B12] underline-offset-2 hover:text-[#633D29] hover:underline">{product.name}</button>
      {product.vendor?.name && <p className="mt-1 line-clamp-1 text-xs text-[#715744]">{product.vendor.name}</p>}
      <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#E8D5C1] pt-3"><div className="min-w-0"><p className="text-base font-bold text-[#321B12]">₹{Number(product.price).toLocaleString('en-IN')}</p>{product.originalPrice && <p className="text-xs text-[#715744] line-through">₹{Number(product.originalPrice).toLocaleString('en-IN')}</p>}{product.stockCount !== undefined && <p className="mt-1 text-xs text-[#715744]">{product.stockCount > 0 ? 'In stock' : 'Out of stock'}</p>}</div>
        <button type="button" onClick={handleAddToCart} disabled={product.inStock === false} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#633D29] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#321B12] disabled:cursor-not-allowed disabled:opacity-50" aria-label={'Add ' + product.name + ' to cart'}>{added ? <><Check className="h-4 w-4" />Added</> : <><ShoppingBag className="h-4 w-4" /><span className="hidden sm:inline">Add to cart</span><span className="sm:hidden">Add</span></>}</button>
      </div>{error && <p role="alert" className="mt-2 text-xs text-red-800">{error}</p>}
    </div>
  </article>;
};
