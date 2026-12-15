import { API_BASE_URL } from './config'
import { request } from './client'

export const getCategories = () => request('/categories')
export const browseListings = (filters = {}) => {
  const query = new URLSearchParams()
  if (filters.search) query.set('search', filters.search)
  if (filters.categoryId) query.set('categoryId', filters.categoryId)
  if (filters.condition) query.set('condition', filters.condition)
  if (filters.page !== undefined) query.set('page', filters.page)
  if (filters.size !== undefined) query.set('size', filters.size)
  return request(`/secondhand/listings${query.size ? `?${query}` : ''}`)
}
export const getMyListings = () => request('/student/listings')
export const createListing = (data) => request('/student/listings', { method: 'POST', body: data })
export const updateListing = (id, data) => request(`/student/listings/${id}`, { method: 'PUT', body: data })
export const updateListingStatus = (id, status) => request(`/student/listings/${id}/status`, { method: 'PATCH', body: { status } })

export const submitMarketplaceOffer = (listingId, amount) => request(
  `/student/marketplace/listings/${listingId}/offers`,
  { method: 'POST', body: { amount: Number(amount) } },
)
export const getMyMarketplaceOffers = () => request('/student/marketplace/offers')
export const getReceivedMarketplaceOffers = () => request('/student/marketplace/received-offers')
export const acceptMarketplaceOffer = (offerId) => request(`/student/marketplace/offers/${offerId}/accept`, { method: 'PATCH' })
export const rejectMarketplaceOffer = (offerId) => request(`/student/marketplace/offers/${offerId}/reject`, { method: 'PATCH' })
export const counterMarketplaceOffer = (offerId, amount) => request(
  `/student/marketplace/offers/${offerId}/counter`,
  { method: 'PATCH', body: { amount: Number(amount) } },
)
export const acceptMarketplaceCounter = (offerId) => request(`/student/marketplace/offers/${offerId}/counter/accept`, { method: 'PATCH' })
export const rejectMarketplaceCounter = (offerId) => request(`/student/marketplace/offers/${offerId}/counter/reject`, { method: 'PATCH' })
export const getMarketplaceTransactions = () => request('/student/marketplace/transactions')
export const confirmMarketplaceTransaction = (transactionId) => request(
  `/student/marketplace/transactions/${transactionId}/confirm-completion`,
  { method: 'PATCH' },
)
export const getMarketplacePickupCode = (transactionId) => request(`/student/marketplace/transactions/${transactionId}/pickup-code`)
export const regenerateMarketplacePickupCode = (transactionId) => request(`/student/marketplace/transactions/${transactionId}/pickup-code/regenerate`, { method: 'POST' })
export const verifyMarketplacePickupCode = (transactionId, code) => request(`/student/marketplace/transactions/${transactionId}/verify-pickup`, { method: 'POST', body: { code } })
export const updateMarketplaceMeetingDetails = (transactionId, data) => request(
  `/student/marketplace/transactions/${transactionId}/meeting`,
  { method: 'PATCH', body: data },
)
const requireSellerId = (sellerId) => {
  const numericId = Number(sellerId)
  if (!Number.isSafeInteger(numericId) || numericId <= 0) {
    throw new Error('Seller information is unavailable.')
  }
  return numericId
}

export const getSellerRating = (sellerId) => request(`/secondhand/sellers/${requireSellerId(sellerId)}/rating`)
export const getSellerReviews = (sellerId) => request(`/secondhand/sellers/${requireSellerId(sellerId)}/reviews`)
export const submitSellerReview = (transactionId, data) => request(
  `/secondhand/transactions/${transactionId}/review`,
  { method: 'POST', body: data },
)
export const getMarketplaceConversations = () => request('/student/marketplace/conversations')
export const openMarketplaceConversationForListing = (listingId) => request(
  `/student/marketplace/conversations/listings/${listingId}`,
  { method: 'POST' },
)
export const openMarketplaceConversationForTransaction = (transactionId) => request(
  `/student/marketplace/conversations/transactions/${transactionId}`,
  { method: 'POST' },
)
export const getMarketplaceMessages = (conversationId) => request(
  `/student/marketplace/conversations/${conversationId}/messages`,
)
export const markMarketplaceConversationRead = (conversationId) => request(
  `/student/marketplace/conversations/${conversationId}/read`,
  { method: 'PATCH' },
)
export const sendMarketplaceMessage = (conversationId, text) => request(
  `/student/marketplace/conversations/${conversationId}/messages`,
  { method: 'POST', body: { text } },
)
export const getMarketplaceNotifications = () => request('/student/marketplace/notifications')
export const getMarketplaceNotificationUnreadCount = () => request('/student/marketplace/notifications/unread-count')
export const markMarketplaceNotificationRead = (notificationId) => request(
  `/student/marketplace/notifications/${notificationId}/read`,
  { method: 'PATCH' },
)
export const markAllMarketplaceNotificationsRead = () => request(
  '/student/marketplace/notifications/read-all',
  { method: 'PATCH' },
)

async function uploadImage(file, path) {
  const form = new FormData()
  form.append('file', file)
  const token = localStorage.getItem('collegecart_token')
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || data.error || `Image upload failed (${response.status})`)
  return data.url
}

export const uploadListingImage = (file) => uploadImage(file, '/student/listings/images')
export const uploadVendorProductImage = (file) => uploadImage(file, '/vendor/products/images')
