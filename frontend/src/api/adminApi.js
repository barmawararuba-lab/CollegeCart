import { request, requestBlob } from './client'

export async function getPlatformStats() {
  return null
}

export async function getVendorApplications() {
  const vendors = await request('/admin/vendors/pending')
  return (Array.isArray(vendors) ? vendors : []).map(mapVendor)
}

export async function getAllVendors() {
  const vendors = await request('/admin/vendors')
  return (Array.isArray(vendors) ? vendors : []).map(mapVendor)
}

function mapVendor(vendor) {
  return {
    id: vendor.vendorProfileId,
    userId: vendor.userId,
    ownerName: vendor.fullName || '—',
    email: vendor.email || '—',
    phoneNumber: vendor.phoneNumber || null,
    shopName: vendor.shopName || 'Unnamed shop',
    description: vendor.shopDescription || '',
    category: null,
    submittedAt: vendor.submittedAt || null,
    reviewedAt: vendor.reviewedAt || null,
    reviewerName: vendor.reviewerName || null,
    reviewerEmail: vendor.reviewerEmail || null,
    rejectionReason: vendor.rejectionReason || null,
    currentRevisionNumber: vendor.currentRevisionNumber || null,
    legacyImport: Boolean(vendor.legacyImport),
    campusLocation: vendor.shopAddress || '—',
    status: String(vendor.approvalStatus || 'PENDING')
      .toLowerCase()
      .replace(/^./, (letter) => letter.toUpperCase()),
  }
}

export async function getVendorRevisions(id) {
  const revisions = await request(`/admin/vendors/${id}/revisions`)
  return Array.isArray(revisions) ? revisions : []
}

export async function downloadVendorApplicationDocument(documentId) {
  const blob = await requestBlob(`/admin/vendor-documents/${documentId}`)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a'); link.href = url; link.download = 'vendor-application-document'; link.click()
  URL.revokeObjectURL(url)
}

export async function decideVendorApplication(id, decision, reason = null) {
  const action =
    String(decision).toLowerCase() === 'approved' ? 'approve' : 'reject'

  await request(`/admin/vendors/${id}/${action}`, {
    method: 'PATCH',
    ...(action === 'reject' ? { body: { reason } } : {}),
  })

  return { id, status: decision }
}

export async function getActivities() {
  const activities = await request('/admin/activities')
  return Array.isArray(activities)
    ? activities.map((activity) => ({
        ...activity,
        title: activity.description,
        type: String(activity.type || '').toLowerCase(),
      }))
    : []
}

export async function getAdminUsers() {
  const users = await request('/admin/users')
  return Array.isArray(users) ? users.map((user) => ({
    id: user.userId,
    name: user.fullName || '—',
    email: user.email || '—',
    phoneNumber: user.phoneNumber || null,
    role: String(user.role || '').toLowerCase(),
    active: Boolean(user.active),
    createdAt: user.createdAt || null,
  })) : []
}

export async function setAdminUserActive(id, active) {
  return request(`/admin/users/${id}/${active ? 'activate' : 'deactivate'}`, { method: 'PATCH' })
}
export async function getAdminProducts() {
  const products = await request('/admin/products')
  return Array.isArray(products) ? products : []
}

export async function getAdminOrders() {
  const orders = await request('/admin/orders')
  return Array.isArray(orders) ? orders : []
}
