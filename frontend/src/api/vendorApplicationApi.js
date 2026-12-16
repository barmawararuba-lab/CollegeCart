import { request, requestBlob } from './client'

export function getMyVendorApplication() {
  return request('/vendor/application')
}

export function resubmitVendorApplication(application) {
  const body = new FormData()
  body.append('application', new Blob([JSON.stringify({
    contactName: application.contactName,
    contactEmail: application.contactEmail,
    phone: application.phone,
    shopName: application.shopName,
    shopDescription: application.shopDescription,
    shopAddress: application.shopAddress,
    governmentIdType: application.governmentIdType,
    gstNumber: application.gstNumber || null,
  })], { type: 'application/json' }))
  body.append('governmentId', application.governmentId)
  body.append('businessProof', application.businessProof)
  body.append('shopPhoto', application.shopPhoto)
  return request('/vendor/application/resubmissions', {
    method: 'POST',
    body,
  })
}

export async function downloadVendorApplicationDocument(documentId) {
  const blob = await requestBlob(`/vendor/application/documents/${documentId}`)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url; link.download = 'vendor-application-document'; link.click()
  URL.revokeObjectURL(url)
}
