// Leans toward the mouse; stays still for touch and reduced motion
export default function MagneticButton({ className = '', children, ...props }) {
  const move = (e) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.translate = `${(e.clientX - r.x - r.width / 2) * 0.25}px ${(e.clientY - r.y - r.height / 2) * 0.35}px`
  }

  return (
    <button type="button" onPointerMove={move} onPointerLeave={(e) => { e.currentTarget.style.translate = '' }}
      className={`cursor-pointer transition-[translate] duration-250 ease-spring ${className}`} {...props}>
      {children}
    </button>
  )
}
