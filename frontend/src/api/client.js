import { API_BASE_URL } from './config'
import { expireSessionForResponse } from '../services/sessionExpiry'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function request(path, { method = 'GET', body, headers = {}, includeAuth = true, timeout, textAsMessage = false } = {}) {
  const token = includeAuth ? localStorage.getItem('collegecart_token') : null
  const controller = timeout ? new AbortController() : null
  const timeoutId = controller ? setTimeout(() => controller.abort(), timeout) : null

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
      ...(controller ? { signal: controller.signal } : {}),
    })

    const text = await response.text()
    let data = null

    if (text) {
      try {
        data = JSON.parse(text)
      } catch {
        data = textAsMessage ? { message: text } : text
      }
    }

    if (!response.ok) {
      if (response.status === 401 && token) {
        let role = 'student'
        try {
          role = JSON.parse(localStorage.getItem('collegecart_user') || '{}').role || role
        } catch { /* Keep the safe student-login fallback for invalid session metadata. */ }
        expireSessionForResponse(
          response.status,
          token,
          localStorage.getItem('collegecart_token'),
          role,
          (detail) => window.dispatchEvent(new CustomEvent('collegecart:session-expired', { detail })),
        )
      }
      const detail =
        (data && typeof data === 'object' && (data.message || data.error)) ||
        (typeof data === 'string' && data)
      const message = detail
        ? `API error: ${response.status} ${detail}`
        : `Request failed with status ${response.status}.`

      throw new ApiError(message, response.status)
    }

    return data
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('The request timed out. Please try again.', { cause: error })
    }
    throw error
  } finally {
    if (timeoutId) clearTimeout(timeoutId)
  }
}

export async function requestBlob(path) {
  const token = localStorage.getItem('collegecart_token')
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    if (response.status === 401 && token) {
      let role = 'student'
      try { role = JSON.parse(localStorage.getItem('collegecart_user') || '{}').role || role } catch { /* Use the safe student fallback. */ }
      expireSessionForResponse(response.status, token, localStorage.getItem('collegecart_token'), role,
        (detail) => window.dispatchEvent(new CustomEvent('collegecart:session-expired', { detail })))
    }
    throw new ApiError(response.status === 403 ? 'You cannot access this application document.' : 'Document download failed.', response.status)
  }
  return response.blob()
}
