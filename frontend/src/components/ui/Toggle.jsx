import { useState } from 'react'

export default function Toggle({ checked, onChange, label }) {
  const [used, setUsed] = useState(false) // no squash on first load

  return (
    <button
      type="button" role="switch" aria-checked={checked} aria-label={label}
      onClick={() => { setUsed(true); onChange() }}
      className="relative h-9 w-16 cursor-pointer rounded-full border-2 border-fg"
    >
      <span
        key={String(checked)}
        className={`absolute top-1 size-6 rounded-full bg-fg transition-[left] duration-300 ease-spring motion-reduce:transition-none ${checked ? 'left-8' : 'left-1'} ${used ? 'motion-safe:animate-squash' : ''}`}
      />
    </button>
  )
}
