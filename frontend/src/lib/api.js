// In development Vite forwards /api to Spring Boot (see vite.config.js)
const BASE = import.meta.env.VITE_API_URL ?? ''

export async function getJson(path, signal) {
  const response = await fetch(`${BASE}${path}`, { signal })
  if (!response.ok) throw new Error(`${path} returned ${response.status}`)
  return response.json()
}

export async function postJson(path, body) {
  const response = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  })
  if (response.status === 429) throw new Error('Too many tries. Wait a few minutes')
  if (response.status === 400) throw new Error('Check your details and try again')
  if (!response.ok) throw new Error('Could not send. Try again')
}
