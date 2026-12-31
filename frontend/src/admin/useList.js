import { useCallback, useEffect, useState } from 'react'
import { api } from './adminApi'

// Loads a list and runs changes against it, reloading after each one
export function useList(path) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => api(path).then(setItems).catch((e) => setError(e.message)), [path])

  useEffect(() => { load() }, [load])

  const run = async (url, options) => {
    setError('')
    try {
      await api(url, options)
      await load()
      return true
    } catch (e) {
      setError(e.message)
      return false
    }
  }

  return { items, error, run }
}
