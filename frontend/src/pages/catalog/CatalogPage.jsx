import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { productService } from '../../services/productService';
import { ProductCard } from '../../components/common/ProductCard';

export const CatalogPage = ({ initialCategory = 'all', initialSearch = '', onQuickView }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'all');
  const [searchQuery, setSearchQuery] = useState(initialSearch || '');
  const [sortBy, setSortBy] = useState('popular');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const loadCatalog = async () => {
    setLoading(true);
    setError('');
    try {
      const [productResult, categoryResult] = await Promise.all([
        productService.getProducts(),
        productService.getCategories(),
      ]);
      setProducts(productResult.data);
      setCategories(categoryResult.data);
    } catch (loadError) {
      setError(loadError.message || 'Could not load the catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCatalog(); }, []);
  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
    setSearchQuery(initialSearch || '');
  }, [initialCategory, initialSearch]);

  const filteredProducts = useMemo(() => {
    let result = [...products];
    if (selectedCategory !== 'all') result = result.filter((product) => product.categoryId === String(selectedCategory));
    const query = searchQuery.trim().toLowerCase();
    if (query) result = result.filter((product) => [product.name, product.description, product.categoryName].filter(Boolean).some((value) => value.toLowerCase().includes(query)));
    if (onlyInStock) result = result.filter((product) => product.inStock);
    if (minPrice !== '') result = result.filter((product) => product.price >= Number(minPrice));
    if (maxPrice !== '') result = result.filter((product) => product.price <= Number(maxPrice));
    if (sortBy === 'price-low') result.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-high') result.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sortBy === 'discount') result.sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
    return result;
  }, [products, selectedCategory, searchQuery, onlyInStock, minPrice, maxPrice, sortBy]);

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setOnlyInStock(false);
    setMinPrice('');
    setMaxPrice('');
    setSortBy('popular');
  };
  const hasActiveFilters = selectedCategory !== 'all' || searchQuery.trim() || onlyInStock || minPrice !== '' || maxPrice !== '' || sortBy !== 'popular';
  const selectedCategoryName = categories.find((category) => category.id === String(selectedCategory))?.name;

  return (
    <div className="mx-auto min-h-[calc(100vh-16rem)] w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="mb-6 border-b border-[#D8C3AE] pb-5">
        <p className="text-sm font-semibold text-[#633D29]">Campus store</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#321B12] sm:text-3xl">Browse products</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#715744]">Search the campus catalog and narrow results by category, price, and availability.</p>
      </header>

      <section className="mb-6 rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-4 sm:p-5" aria-label="Catalog search and filters">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <label className="relative sm:col-span-2 lg:col-span-2">
            <span className="sr-only">Search products</span>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#715744]" aria-hidden="true" />
            <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search products" className="min-h-11 w-full rounded-lg border border-[#D8C3AE] bg-white pl-9 pr-9 text-sm text-[#321B12] placeholder:text-[#715744] focus:border-[#633D29] focus:outline-none focus:ring-2 focus:ring-[#633D29]/20" />
            {searchQuery && <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear product search" className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded text-[#633D29] hover:bg-[#F7EFE5]"><X className="h-4 w-4" /></button>}
          </label>
          <label>
            <span className="sr-only">Category</span>
            <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} className="min-h-11 w-full rounded-lg border border-[#D8C3AE] bg-white px-3 text-sm text-[#321B12] focus:border-[#633D29] focus:outline-none focus:ring-2 focus:ring-[#633D29]/20">
              <option value="all">All categories</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Minimum price</span>
            <input type="number" min="0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder="Min price" className="min-h-11 w-full rounded-lg border border-[#D8C3AE] bg-white px-3 text-sm text-[#321B12] placeholder:text-[#715744] focus:border-[#633D29] focus:outline-none focus:ring-2 focus:ring-[#633D29]/20" />
          </label>
          <label>
            <span className="sr-only">Maximum price</span>
            <input type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="Max price" className="min-h-11 w-full rounded-lg border border-[#D8C3AE] bg-white px-3 text-sm text-[#321B12] placeholder:text-[#715744] focus:border-[#633D29] focus:outline-none focus:ring-2 focus:ring-[#633D29]/20" />
          </label>
          <label>
            <span className="sr-only">Sort products</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="min-h-11 w-full rounded-lg border border-[#D8C3AE] bg-white px-3 text-sm text-[#321B12] focus:border-[#633D29] focus:outline-none focus:ring-2 focus:ring-[#633D29]/20">
              <option value="popular">Default order</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              {products.some((product) => product.rating) && <option value="rating">Rating</option>}
              {products.some((product) => product.discountPercentage) && <option value="discount">Discount</option>}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8D5C1] pt-3">
          <label className="inline-flex min-h-10 items-center gap-2 text-sm text-[#321B12]">
            <input type="checkbox" checked={onlyInStock} onChange={(event) => setOnlyInStock(event.target.checked)} className="h-4 w-4 accent-[#633D29]" />
            In stock only
          </label>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[#715744]" aria-live="polite">{filteredProducts.length} products{selectedCategoryName ? ' · ' + selectedCategoryName : ''}</span>
            {hasActiveFilters && <button type="button" onClick={clearAllFilters} className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-[#633D29] underline-offset-4 hover:text-[#321B12] hover:underline"><SlidersHorizontal className="h-4 w-4" />Clear filters</button>}
          </div>
        </div>
        {hasActiveFilters && <div className="mt-2 flex flex-wrap gap-2" aria-label="Active filters">
          {searchQuery.trim() && <span className="rounded-full bg-[#F7EFE5] px-3 py-1 text-xs text-[#633D29]">Search: {searchQuery}</span>}
          {selectedCategoryName && <span className="rounded-full bg-[#F7EFE5] px-3 py-1 text-xs text-[#633D29]">{selectedCategoryName}</span>}
          {(minPrice || maxPrice) && <span className="rounded-full bg-[#F7EFE5] px-3 py-1 text-xs text-[#633D29]">Price: {minPrice || '0'} – {maxPrice || 'No limit'}</span>}
          {onlyInStock && <span className="rounded-full bg-[#F7EFE5] px-3 py-1 text-xs text-[#633D29]">In stock</span>}
        </div>}
      </section>

      {loading ? <div role="status" className="rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-10 text-center text-sm text-[#715744]">Loading products…</div>
        : error ? <div role="alert" className="rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-8 text-center"><p className="text-sm text-[#633D29]">{error}</p><button type="button" onClick={loadCatalog} className="mt-3 min-h-10 rounded-lg border border-[#D8C3AE] px-4 text-sm font-semibold text-[#633D29] hover:bg-[#F7EFE5]">Try again</button></div>
          : filteredProducts.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} onQuickView={onQuickView} />)}</div>
            : <div className="rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-10 text-center"><h2 className="text-lg font-semibold text-[#321B12]">No matching products</h2><p className="mt-2 text-sm text-[#715744]">Change your search or filters to see more products.</p>{hasActiveFilters && <button type="button" onClick={clearAllFilters} className="mt-4 min-h-10 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white hover:bg-[#321B12]">Clear filters</button>}</div>}
    </div>
  );
};
