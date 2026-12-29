import { useEffect, useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView'
import Skeleton from '../ui/Skeleton'

const TINTS = ['from-[#1d5a50]', 'from-[#a32a0a]', 'from-[#5d6b25]']
const OFFSETS = [0, 210, 350, 420] // px from the center, by distance

export default function Coverflow({ items }) {
  const [current, setCurrent] = useState(0)
  const [ready, setReady] = useState(false)
  const [ref, inView] = useInView(false)
  const [width, setWidth] = useState(() => window.innerWidth)
  const start = useRef(null)
  const count = items.length
  const spread = Math.min(1, width / 800)

  useEffect(() => {
    const resize = () => setWidth(window.innerWidth)
    addEventListener('resize', resize)
    return () => removeEventListener('resize', resize)
  }, [])

  // Skeleton cards hand over to content; B2 will tie this to the real request
  useEffect(() => {
    if (!inView || ready) return
    const id = setTimeout(() => setReady(true), 700)
    return () => clearTimeout(id)
  }, [inView, ready])

  const go = (step) => setCurrent((c) => (c + step + count) % count)

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') go(-1)
    if (e.key === 'ArrowRight') go(1)
  }

  const onPointerUp = (e) => {
    if (start.current === null) return
    const dx = e.clientX - start.current
    start.current = null
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
  }

  return (
    <div
      ref={ref} id="stage" tabIndex={0} aria-busy={!ready} role="group" aria-roledescription="carousel" aria-label="Selected work"
      className="relative z-20 h-[540px] cursor-grab touch-pan-y select-none overflow-hidden [perspective:1400px]"
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        if (e.target.closest('button')) return
        start.current = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { start.current = null }}
    >
      {items.map((item, i) => {
        let offset = (i - current + count) % count
        if (offset > count / 2) offset -= count
        const d = Math.abs(offset)
        const x = Math.sign(offset) * (OFFSETS[d] ?? 420) * spread

        return (
          <article
            key={item.id} aria-hidden={d > 0}
            className={`absolute left-1/2 top-4 flex h-[510px] w-[min(290px,70vw)] -translate-x-1/2 flex-col justify-end overflow-hidden rounded-2xl bg-linear-to-br to-timber to-70% p-6 text-jonquil transition-all duration-600 ease-spring motion-reduce:transition-none ${TINTS[i % TINTS.length]}`}
            style={{
              transform: `translateX(${x}px) translateZ(${-d * 90}px) rotateY(${offset * 16}deg)`,
              zIndex: 10 - d,
              opacity: d > 2 ? 0 : 1,
              filter: d ? `blur(${d * 1.5}px) saturate(.7) brightness(${1 - d * 0.12})` : 'none',
            }}
          >
            {item.image && <img src={item.image} alt="" draggable="false" className="absolute inset-0 size-full object-cover" />}
            {item.video && d === 0 && <video src={item.video} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />}
            <div className={`relative ${item.image || item.video ? '-m-6 bg-timber/80 p-6' : ''}`}>
              {ready ? (
                <>
                  <h3 className="text-2xl">{item.title}</h3>
                  <p className="mt-2">{item.summary}</p>
                </>
              ) : (
                <>
                  <Skeleton className="h-7 w-3/4" />
                  <Skeleton className="mt-3 h-4 w-full" />
                  <Skeleton className="mt-2 h-4 w-2/3" />
                </>
              )}
            </div>
          </article>
        )
      })}
      {[[-1, 'left-[max(4px,calc(50%-440px))]', '‹', 'Previous project'], [1, 'right-[max(4px,calc(50%-440px))]', '›', 'Next project']].map(([step, side, icon, label]) => (
        <button
          key={label} type="button" aria-label={label} onClick={() => go(step)}
          className={`absolute ${side} top-1/2 z-20 size-13 -translate-y-1/2 cursor-pointer rounded-full bg-white text-3xl text-scarlet shadow-lg`}
        >
          {icon}
        </button>
      ))}
      <p className="sr-only" aria-live="polite">{items[current].title}</p>
    </div>
  )
}
