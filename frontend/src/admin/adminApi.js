// Calls for the admin area. The session cookie is sent automatically; changes also need the CSRF token.
const BASE = '/api/admin'

const csrfToken = () => decodeURIComponent(document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1] ?? '')

const MESSAGES = {
  400: 'Check the fields and try again',
  401: 'Please log in again',
  403: 'Your session expired. Reload the page',
  409: 'That name or slug is already used',
  429: 'Too many tries. Wait 15 minutes',
}

export async function api(path, { method = 'GET', json, form } = {}) {
  const headers = {}
  if (method !== 'GET') headers['X-XSRF-TOKEN'] = csrfToken()
  if (json) headers['Content-Type'] = 'application/json'

  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: json ? JSON.stringify(json) : form && new URLSearchParams(form),
  })
  if (!response.ok) {
    const error = new Error(MESSAGES[response.status] || 'The server could not do that')
    error.status = response.status
    throw error
  }
  return response.headers.get('Content-Type')?.includes('json') ? response.json() : null
}
