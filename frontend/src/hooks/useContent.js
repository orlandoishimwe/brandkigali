import { useEffect, useState } from 'react'
import { getJson } from '../lib/api'

// Content from the API. If the backend is unreachable, the local copy is shown.
export function useContent(path, fallback) {
  const [state, setState] = useState({ data: fallback, loading: true })

  useEffect(() => {
    const controller = new AbortController()
    let left = false
    const timeout = setTimeout(() => controller.abort(), 6000)

    getJson(path, controller.signal)
      .then((data) => setState({ data, loading: false }))
      .catch((error) => {
        if (left) return
        console.warn('Showing local content:', error.message)
        setState({ data: fallback, loading: false })
      })
      .finally(() => clearTimeout(timeout))

    return () => {
      left = true
      clearTimeout(timeout)
      controller.abort()
    }
  }, [path, fallback])

  return state
}
