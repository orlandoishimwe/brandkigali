import { useEffect, useId, useRef } from 'react'
import { PATHS } from '../../lib/logoPaths'

const year = new Date().getFullYear()

// The ring of text turns clockwise scrolling down and back scrolling up
export default function Seal({ className = '', showYear = true }) {
  const id = useId()
  const ring = useRef(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const turn = () => ring.current.setAttribute('transform', `rotate(${scrollY * 0.25})`)
    turn()
    addEventListener('scroll', turn, { passive: true })
    return () => removeEventListener('scroll', turn)
  }, [])

  return (
    <svg viewBox="-250 -250 500 500" className={`fill-fg font-display font-bold ${className}`} role="img" aria-label="BrandKigali Ltd, Kigali, Rwanda">
      <g ref={ring} className="text-[34px] tracking-[2px]">
        <path id={`${id}top`} d="M-190 0A190 190 0 0 1 190 0" fill="none" />
        <path id={`${id}bot`} d="M-215 0A215 215 0 0 0 215 0" fill="none" />
        <text textAnchor="middle"><textPath href={`#${id}top`} startOffset="50%">BRANDKIGALI LTD</textPath></text>
        <text textAnchor="middle"><textPath href={`#${id}bot`} startOffset="50%">KIGALI - RWANDA</textPath></text>
      </g>
      <g transform="translate(-95 -125) scale(.62) translate(-578 -412)">
        {PATHS.map((d) => <path key={d} d={d} />)}
      </g>
      {showYear && <text y="125" textAnchor="middle" className="text-[26px]">EST. {year}</text>}
    </svg>
  )
}
