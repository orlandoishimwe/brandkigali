import { useEffect, useState } from 'react'
import MagneticButton from './MagneticButton'

// The button fills as the task runs, then reports that it is done
export default function ProgressButton({ label, doneLabel, validate, className = '' }) {
  const [progress, setProgress] = useState(null) // null = idle, 0–100 = running or done
  const [error, setError] = useState('')
  const running = progress !== null && progress < 100

  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setProgress((p) => Math.min(100, p + 5)), 50)
    return () => clearTimeout(id)
  }, [running, progress])

  const start = () => {
    if (running) return
    const problem = validate?.() || ''
    setError(problem)
    setProgress(problem ? null : 0)
  }

  const text = error || (progress === null ? label : running ? `Preparing ${progress}%` : doneLabel)

  return (
    <MagneticButton onClick={start} className={`relative isolate min-w-60 overflow-hidden rounded-full border-2 border-fg px-6 py-3 ${className}`}>
      <span aria-hidden="true" style={{ scale: `${(progress || 0) / 100} 1` }} className="absolute inset-0 -z-10 origin-left bg-scarlet" />
      {text}
    </MagneticButton>
  )
}
