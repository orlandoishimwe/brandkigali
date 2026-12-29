import { useEffect, useRef, useState } from 'react'

export function useInView(initial = true) {
  const ref = useRef(null)
  const [inView, setInView] = useState(initial)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return [ref, inView]
}
