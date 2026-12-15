import { useEffect, useId, useRef, useState } from 'react';
import { X, Star, ShoppingBag, ShieldCheck, MapPin, Check, Plus, Minus } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export const ProductQuickViewModal = ({ product, isOpen, onClose }) => {
  const { addToCart } = useCart();
  const [selectedImage, setSelectedImage] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [error, setError] = useState('');
  const dialogRef = useRef(null);
  const titleId = useId();
  useEffect(() => {
    if (!isOpen) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const keydown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const nodes = dialogRef.current?.querySelectorAll('button:not(:disabled), input:not(:disabled), a[href]');
        if (!nodes?.length) return;
        if (event.shiftKey && document.activeElement === nodes[0]) { event.preventDefault(); nodes[nodes.length - 1].focus(); }
        else if (!event.shiftKey && document.activeElement === nodes[nodes.length - 1]) { event.preventDefault(); nodes[0].focus(); }
      }
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', keydown);
    const timer = window.setTimeout(() => dialogRef.current?.focus(), 0);
    return () => { window.clearTimeout(timer); document.removeEventListener('keydown', keydown); document.body.style.overflow = previousOverflow; previousFocus?.focus?.(); };
  }, [isOpen, onClose]);
  useEffect(() => { setSelectedImage(null); setQuantity(1); setIsAdded(false); setError(''); }, [product?.id]);
  if (!isOpen || !product) return null;
  const images = product.images?.length ? product.images : product.image ? [product.image] : [];
  const image = selectedImage || images[0];
  const add = async () => {
    setError('');
    try { await addToCart(product, quantity); setIsAdded(true); window.setTimeout(() => setIsAdded(false), 1500); }
    catch (requestError) { setError(requestError.message || 'Could not add this item.'); }
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#21110B]/55 p-3 sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] shadow-xl">
      <button type="button" onClick={onClose} aria-label="Close product details" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-lg border border-[#D8C3AE] bg-[#FFFCF8] text-[#633D29] hover:bg-[#F7EFE5]"><X className="h-4 w-4" /></button>
      <div className="grid min-w-0 grid-cols-1 md:grid-cols-2"><div className="border-b border-[#D8C3AE] bg-[#F7EFE5] p-4 sm:p-6 md:border-b-0 md:border-r"><div className="aspect-square overflow-hidden rounded-lg border border-[#D8C3AE] bg-white">{image ? <img src={image} alt={product.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-sm text-[#715744]">No image available</div>}</div>{images.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto">{images.map((src, i) => <button key={src + i} type="button" onClick={() => setSelectedImage(src)} aria-label={'Show product image ' + (i + 1)} aria-pressed={image === src} className={'h-14 w-14 shrink-0 overflow-hidden rounded-lg border ' + (image === src ? 'border-2 border-[#633D29]' : 'border-[#D8C3AE]')}><img src={src} alt="" className="h-full w-full object-cover" /></button>)}</div>}<div className="mt-4 flex items-center gap-2 border-t border-[#D8C3AE] pt-3 text-xs text-[#633D29]"><ShieldCheck className="h-4 w-4" />Campus catalog product</div></div>
        <div className="flex min-w-0 flex-col p-4 sm:p-6"><div className="mb-3 flex flex-wrap items-center justify-between gap-2 pr-10"><span className="text-xs font-semibold text-[#715744]">{product.categoryName || product.category}</span>{product.rating && <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-1 text-xs text-amber-800"><Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />{product.rating}</span>}</div>
          <h2 id={titleId} className="break-words text-xl font-bold leading-snug text-[#321B12] sm:text-2xl">{product.name}</h2><p className="mt-3 text-2xl font-bold text-[#321B12]">₹{Number(product.price).toLocaleString('en-IN')}</p>{product.vendor?.name && <div className="mt-4 rounded-lg border border-[#D8C3AE] bg-[#F7EFE5] p-3 text-sm"><p className="font-semibold text-[#321B12]">{product.vendor.name}</p>{product.vendor.campusLocation && <p className="mt-1 flex items-center gap-1 text-xs text-[#715744]"><MapPin className="h-3.5 w-3.5" />{product.vendor.campusLocation}</p>}</div>}
          <p className="mt-4 whitespace-pre-line break-words text-sm leading-6 text-[#4B382D]">{product.description}</p>{error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          <div className="mt-auto border-t border-[#D8C3AE] pt-5"><div className="flex flex-wrap items-center gap-3"><div className="flex h-10 items-center overflow-hidden rounded-lg border border-[#D8C3AE] bg-white"><button type="button" onClick={() => setQuantity((v) => Math.max(1, v - 1))} disabled={quantity <= 1} aria-label="Decrease quantity" className="grid h-10 w-10 place-items-center text-[#633D29] hover:bg-[#F7EFE5] disabled:opacity-40"><Minus className="h-4 w-4" /></button><span className="w-9 text-center text-sm font-semibold text-[#321B12]">{quantity}</span><button type="button" onClick={() => setQuantity((v) => v + 1)} aria-label="Increase quantity" className="grid h-10 w-10 place-items-center text-[#633D29] hover:bg-[#F7EFE5]"><Plus className="h-4 w-4" /></button></div><button type="button" onClick={add} disabled={product.inStock === false} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white hover:bg-[#321B12] disabled:opacity-50">{isAdded ? <><Check className="h-4 w-4" />Added to cart</> : <><ShoppingBag className="h-4 w-4" />Add to cart · ₹{(Number(product.price) * quantity).toLocaleString('en-IN')}</>}</button></div></div>
        </div>
      </div>
    </div>
  </div>;
};
