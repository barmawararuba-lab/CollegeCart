import { request } from './client'

export function getMyVendorApplication() {
  return request('/vendor/application')
}

export function resubmitVendorApplication(application) {
  return request('/vendor/application/resubmissions', {
    method: 'POST',
    body: application,
  })
}
