import { useEffect, useState } from 'react'
import MagneticButton from './MagneticButton'

// The fill follows a real request: it waits near the end until the server answers
export default function ProgressButton({ label, doneLabel, validate, action, className = '' }) {
  const [status, setStatus] = useState('idle') // idle, sending, done, error
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status !== 'sending') return
    const id = setInterval(() => setProgress((p) => Math.min(90, p + 5)), 80)
    return () => clearInterval(id)
  }, [status])

  const fail = (message) => {
    setError(message)
    setStatus('error')
    setProgress(0)
  }

  const start = async () => {
    if (status === 'sending' || status === 'done') return
    const problem = validate?.()
    if (problem) return fail(problem)
    setStatus('sending')
    setProgress(0)
    try {
      await action()
      setProgress(100)
      setStatus('done')
    } catch (e) {
      fail(e.name === 'Error' ? e.message : 'Could not send. Try again')
    }
  }

  const text = { idle: label, sending: `Sending ${progress}%`, done: doneLabel, error }[status]

  return (
    <MagneticButton onClick={start} aria-live="polite" className={`relative isolate min-w-60 overflow-hidden rounded-full border-2 border-fg px-6 py-3 ${className}`}>
      <span aria-hidden="true" style={{ scale: `${progress / 100} 1` }} className="absolute inset-0 -z-10 origin-left bg-scarlet transition-[scale]" />
      {text}
    </MagneticButton>
  )
}
