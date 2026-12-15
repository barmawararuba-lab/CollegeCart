import { apiRequest } from './apiClient';

const normalizeProduct = (product) => ({
  ...product,
  id: String(product.id),
  categoryId: String(product.categoryId),
  categoryName: product.category,
  price: Number(product.price),
  stockCount: Number(product.stock || 0),
  inStock: Number(product.stock || 0) > 0,
  image: product.image || '',
  images: product.image ? [product.image] : [],
});

export const productService = {
  async getProducts({ category = 'all', search = '', sortBy = 'popular', minPrice = null, maxPrice = null, onlyInStock = false } = {}) {
    const rows = await apiRequest('/products');
    let data = rows.map(normalizeProduct);
    if (category && category !== 'all') data = data.filter((product) => product.categoryId === String(category));
    const query = search.trim().toLowerCase();
    if (query) data = data.filter((product) => [product.name, product.description, product.categoryName].filter(Boolean).some((value) => value.toLowerCase().includes(query)));
    if (onlyInStock) data = data.filter((product) => product.inStock);
    if (minPrice !== null && minPrice !== '') data = data.filter((product) => product.price >= Number(minPrice));
    if (maxPrice !== null && maxPrice !== '') data = data.filter((product) => product.price <= Number(maxPrice));
    if (sortBy === 'price-low') data.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-high') data.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') data.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sortBy === 'discount') data.sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
    return { data, source: 'backend' };
  },
  async getProductById(id) {
    const rows = await apiRequest('/products');
    const product = rows.find((row) => String(row.id) === String(id));
    if (!product) throw new Error('Product not found.');
    return { data: normalizeProduct(product), source: 'backend' };
  },
  async getCategories() {
    const rows = await apiRequest('/categories');
    return { data: rows.filter((category) => category.active).map((category) => ({ ...category, id: String(category.id) })), source: 'backend' };
  },
};
