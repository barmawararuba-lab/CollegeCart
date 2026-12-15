/**
 * Vendor API service.
 *
 * Spring Boot endpoints used when USE_MOCK_API is false:
 *   GET    /vendor/products
 *   POST   /vendor/products
 *   PUT    /vendor/products/{id}
 *   DELETE /vendor/products/{id}
 *   GET    /vendor/orders
 *   PATCH  /vendor/orders/{id}/status
 */
import { request } from './client'
import { USE_MOCK_API } from './config'
import { getCategories } from './studentListingsApi'
import { normalizeVendorOrder } from '../services/orderMapping'
import {
  mockCreateProduct,
  mockDeleteProduct,
  mockGetOrders,
  mockGetProducts,
  mockUpdateOrderStatus,
  mockUpdateProduct,
} from './mockApi'

async function productPayload(input) {
  const categories = await getCategories()
  const category = categories.find((entry) => entry.name === input.category)
  if (!category) throw new Error('Select an available product category.')
  return {
    name: input.name,
    description: input.description,
    categoryId: category.id,
    price: input.price,
    stock: input.stock,
    imageUrl: input.image?.startsWith('http') ? input.image : null,
  }
}

const orderStatusToApi = { 'Ready for Pickup': 'READY_FOR_PICKUP' }
const mapProduct = (product) => ({ ...product, id: String(product.id), image: product.image || null })

export function getProducts() {
  if (USE_MOCK_API) return mockGetProducts()
  return request('/vendor/products').then((rows) => rows.filter((row) => row.active).map(mapProduct))
}

export function createProduct(input) {
  if (USE_MOCK_API) return mockCreateProduct(input)
  return productPayload(input).then((body) => request('/vendor/products', { method: 'POST', body })).then(mapProduct)
}

export function updateProduct(id, input) {
  if (USE_MOCK_API) return mockUpdateProduct(id, input)
  return productPayload(input).then((body) => request(`/vendor/products/${id}`, { method: 'PUT', body })).then(mapProduct)
}

export function deleteProduct(id) {
  if (USE_MOCK_API) return mockDeleteProduct(id)
  return request(`/vendor/products/${id}`, { method: 'DELETE' })
}

export function getOrders() {
  if (USE_MOCK_API) return mockGetOrders()
  return request('/vendor/orders').then((rows) => rows.map(normalizeVendorOrder))
}

export function updateOrderStatus(id, status) {
  if (USE_MOCK_API) return mockUpdateOrderStatus(id, status)
  return request(`/vendor/orders/${id}/status`, {
    method: 'PATCH',
    body: { status: orderStatusToApi[status] || status.toUpperCase().replaceAll(' ', '_') },
  }).then(normalizeVendorOrder)
}

export function verifyOrderPickupOtp(id, otp) {
  return request(`/vendor/orders/${id}/verify-pickup`, {
    method: 'POST',
    body: { otp },
  })
}
