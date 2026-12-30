// In development Vite forwards /api to Spring Boot (see vite.config.js)
const BASE = import.meta.env.VITE_API_URL ?? ''

export async function getJson(path, signal) {
  const response = await fetch(`${BASE}${path}`, { signal })
  if (!response.ok) throw new Error(`${path} returned ${response.status}`)
  return response.json()
}
