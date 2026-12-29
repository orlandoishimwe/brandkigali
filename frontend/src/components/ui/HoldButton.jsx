import { useEffect, useRef, useState } from 'react'

// Runs onConfirm only if held for the whole duration; letting go cancels
export default function HoldButton({ children, doneLabel, onConfirm, duration = 1200 }) {
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const start = () => {
    cancelAnimationFrame(frame.current)
    setDone(false)
    const began = performance.now()
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - began) / duration))
      setProgress(p)
      if (p < 1) frame.current = requestAnimationFrame(tick)
      else {
        setDone(true)
        onConfirm()
      }
    }
    frame.current = requestAnimationFrame(tick)
  }

  const stop = () => {
    cancelAnimationFrame(frame.current)
    setProgress(0)
    setDone(false)
  }

  return (
    <button
      type="button" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start() } }}
      onKeyUp={stop}
      className="relative isolate min-w-60 cursor-pointer touch-none select-none overflow-hidden rounded-full border-2 border-fg px-6 py-3"
    >
      <span aria-hidden="true" style={{ scale: `${progress} 1` }} className="absolute inset-0 -z-10 origin-left bg-scarlet" />
      {done ? doneLabel : children}
    </button>
  )
}
