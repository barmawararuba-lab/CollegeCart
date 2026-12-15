import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Coffee, Home, Laptop, Package, PenTool, Search, Shirt } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';
import { ProductCard } from '../../components/common/ProductCard';

const categoryIcons = [BookOpen, Laptop, Home, PenTool, Shirt, Coffee, Package];

export const StudentHome = ({ onQuickView, onNavigateCatalog }) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHomeData = async () => {
    setLoading(true);
    setError('');
    try {
      const [productResult, categoryResult] = await Promise.all([productService.getProducts(), productService.getCategories()]);
      setProducts(productResult.data.slice(0, 4));
      setCategories(categoryResult.data.slice(0, 4));
    } catch (loadError) {
      setError(loadError.message || 'Could not load campus products.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadHomeData(); }, []);
  const searchCatalog = (event) => {
    event?.preventDefault();
    onNavigateCatalog?.('all', searchQuery.trim());
  };

  return (
    <div className="bg-[#F7EFE5]">
      <section className="border-b border-[#D8C3AE] bg-[#E8D5C1]/45 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold text-[#633D29]">Campus marketplace</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-[#321B12] sm:text-4xl md:text-5xl">Welcome{user?.name ? ', ' + user.name.split(' ')[0] : ''}.<span className="block text-[#633D29]">Find what campus life needs.</span></h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[#633D29] sm:text-base">Browse campus store products and student listings in one place.</p>
          <form onSubmit={searchCatalog} className="mx-auto mt-7 flex max-w-2xl gap-2 rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-1.5 text-left shadow-sm">
            <Search className="ml-2 mt-3 h-4 w-4 shrink-0 text-[#633D29]" aria-hidden="true" />
            <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search the campus catalog" aria-label="Search the campus catalog" className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm text-[#321B12] outline-none placeholder:text-[#715744]" />
            <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#321B12]">Search <ArrowRight className="h-4 w-4" /></button>
          </form>
          <button type="button" onClick={() => onNavigateCatalog?.('all', '')} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#633D29] underline-offset-4 hover:text-[#321B12] hover:underline">Browse all products <ArrowRight className="h-4 w-4" /></button>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <section aria-labelledby="home-categories-title">
          <div className="mb-5"><h2 id="home-categories-title" className="text-xl font-bold tracking-tight text-[#321B12] sm:text-2xl">Shop by category</h2><p className="mt-1 text-sm text-[#715744]">Choose a category to narrow the catalog.</p></div>
          {categories.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{categories.map((category, index) => {
            const Icon = categoryIcons[index % categoryIcons.length];
            return <button key={category.id} type="button" onClick={() => onNavigateCatalog?.(category.id, '')} className="flex min-h-24 items-center gap-3 rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-4 text-left transition-colors hover:border-[#A8795D] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#633D29]"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#F7EFE5] text-[#633D29]"><Icon className="h-5 w-5" /></span><span className="min-w-0 break-words text-sm font-semibold text-[#321B12]">{category.name}</span></button>;
          })}</div> : !loading && !error ? <p className="rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-5 text-sm text-[#715744]">No campus categories are available yet.</p> : null}
        </section>
        <section aria-labelledby="home-products-title">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h2 id="home-products-title" className="text-xl font-bold tracking-tight text-[#321B12] sm:text-2xl">Available on campus</h2><p className="mt-1 text-sm text-[#715744]">A few products from the campus catalog.</p></div><button type="button" onClick={() => onNavigateCatalog?.('all', '')} className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-[#633D29] hover:text-[#321B12]">View catalog <ArrowRight className="h-4 w-4" /></button></div>
          {loading ? <p className="rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-8 text-center text-sm text-[#715744]" role="status">Loading campus products…</p> : error ? <div className="rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-6 text-center" role="alert"><p className="text-sm text-[#633D29]">{error}</p><button type="button" onClick={loadHomeData} className="mt-3 min-h-10 rounded-lg border border-[#D8C3AE] px-4 text-sm font-semibold text-[#633D29] hover:bg-[#F7EFE5]">Try again</button></div> : products.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} onQuickView={onQuickView} />)}</div> : <p className="rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-8 text-center text-sm text-[#715744]">No products are available right now.</p>}
        </section>
      </div>
    </div>
  );
};
