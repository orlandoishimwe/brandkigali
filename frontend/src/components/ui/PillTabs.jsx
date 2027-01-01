import { useEffect, useRef, useState } from 'react'

// One pill that glides to the active tab
export default function PillTabs({ tabs, active, onChange }) {
  const list = useRef(null)
  const [pill, setPill] = useState(null)

  useEffect(() => {
    const measure = () => {
      const b = list.current.querySelector('[aria-pressed="true"]')
      setPill({ left: b.offsetLeft, top: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list.current)
    document.fonts.ready.then(() => list.current && measure())
    return () => observer.disconnect()
  }, [active])

  return (
    <div ref={list} className="relative z-20 mb-6 inline-flex flex-wrap gap-1">
      {pill && <span aria-hidden="true" style={pill} className="absolute rounded-full bg-scarlet transition-all duration-400 ease-spring motion-reduce:transition-none" />}
      {tabs.map((tab) => (
        <button key={tab} type="button" aria-pressed={tab === active} onClick={() => onChange(tab)}
          className={`relative cursor-pointer rounded-full px-5 py-2 text-[19px] ${tab === active ? 'text-timber' : ''}`}>
          {tab}
        </button>
      ))}
    </div>
  )
}
