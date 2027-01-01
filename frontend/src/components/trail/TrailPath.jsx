import { useEffect, useRef } from 'react'

// Position of an element in page coordinates
const box = (id) => {
  const r = document.getElementById(id).getBoundingClientRect()
  return {
    x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height,
    cx: r.x + scrollX + r.width / 2, cy: r.y + scrollY + r.height / 2,
    r: r.right + scrollX, b: r.bottom + scrollY,
  }
}

// Smooth curve through a list of points
const curve = (p) => p.slice(0, -1).map((a, i) => {
  const o = p[i - 1] || a
  const b = p[i + 1]
  const c = p[i + 2] || b
  return `C${a[0] + (b[0] - o[0]) / 6} ${a[1] + (b[1] - o[1]) / 6} ${b[0] - (c[0] - a[0]) / 6} ${b[1] - (c[1] - a[1]) / 6} ${b[0]} ${b[1]}`
}).join('')

export default function TrailPath() {
  const svg = useRef(null)
  const path = useRef(null)
  const dot = useRef(null)

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let points = []
    let total = 1
    let end = 1
    let current = 0
    let dirty = true // the line needs redrawing
    let frameId = 0

    const build = () => {
      const W = document.documentElement.clientWidth
      const P = path.current
      const e = box('explore'), hero = box('hero'), st = box('stage'), cl = box('clients')
      const li = box('list'), tm = box('team'), se = box('seal'), m = box('gmail')
      const R = Math.min(se.w / 2 + 14, W / 2 - 6)

      const before = [[e.r + 22, e.b - 22], [W * 0.62, hero.b + 20], [W * 0.84, st.y - 30],
        [W * 0.62, st.y + st.h * 0.3], [W * 0.12, st.y + st.h * 0.72], [W * 0.28, st.b + 10],
        [W * 0.82, cl.y + cl.h * 0.25], [W * 0.72, cl.b + 50], [W * 0.55, li.y],
        [W * 0.3, li.y + li.h * 0.5], [W * 0.5, li.b + 30],
        [W * 0.86, tm.y + tm.h * 0.3], [W * 0.14, tm.y + tm.h * 0.7], [W * 0.5, tm.b],
        [se.cx - R * 0.7, se.cy - R - 40], [se.cx, se.cy - R]]
      const after = [[se.cx + R, se.cy], [Math.min(W - 14, se.cx + R + 30), se.b + 80],
        [Math.min(W - 14, m.r + 90), m.cy - 60], [m.r, m.cy]]

      // One full loop around the seal, then a quarter more to leave on the right
      const arc = ([x, y]) => `A${R} ${R} 0 0 1 ${x} ${y}`
      const head = `M${before[0]}${curve(before)}`
      const d = head + arc([se.cx, se.cy + R]) + arc([se.cx, se.cy - R]) + arc(after[0]) + curve(after)

      P.setAttribute('d', head)
      const loopStart = P.getTotalLength()
      const loopEnd = loopStart + R * Math.PI * 2.5
      const low = se.cy + R
      P.setAttribute('d', d)
      svg.current.style.height = `${m.b + 40}px`

      // k is a scroll position for each point, always increasing, so the loop plays in order
      const length = P.getTotalLength()
      let previous = P.getPointAtLength(0)
      let k = previous.y
      let from = null
      points = [[k, previous.x, previous.y]]
      for (let i = 1; i <= 900; i++) {
        const l = (length * i) / 900
        const n = P.getPointAtLength(l)
        const min = k + (length / 900) * 0.02
        if (l <= loopStart) k = Math.max(min, n.y)
        else if (l <= loopEnd) {
          from ??= k
          k = from + ((low - from) * (l - loopStart)) / (loopEnd - loopStart)
        } else k = Math.max(min, low + ((n.y - se.cy) / (m.cy - se.cy)) * (m.cy - low))
        points.push([k, n.x, n.y])
      }
      total = k
      end = Math.max(1, Math.min(document.documentElement.scrollHeight - innerHeight, m.y - innerHeight * 0.45))
    }

    const frame = () => {
      frameId = 0
      if (dirty) {
        dirty = false
        build()
      }

      const target = Math.max(0, Math.min(1, scrollY / end))
      current += (target - current) * (calm ? 1 : 0.12)
      const k = current > 0.999 ? total : current * end + innerHeight * (0.8 - 0.35 * current)
      let i = points.findIndex((p) => p[0] >= k)
      if (i < 0) i = points.length - 1
      let [, x, y] = points[i]
      let w = 22
      let h = 22

      // Morph into the Gmail button at the end
      const t = Math.max(0, Math.min(1, (current - 0.93) / 0.065))
      if (t) {
        const m = box('gmail')
        x += (m.cx - x) * t
        y += (m.cy - y) * t
        w += (m.w - 22) * t
        h += (m.h - 22) * t
      }
      Object.assign(dot.current.style, {
        width: `${w}px`, height: `${h}px`, zIndex: t ? 30 : 10,
        opacity: t > 0.6 ? (1 - t) * 2.5 : 1,
        transform: `translate(${x - w / 2}px, ${y - h / 2}px)`,
      })
      document.getElementById('gmail').dataset.filled = t > 0.85

      // Keep animating until the circle arrives, then rest
      if (Math.abs(target - current) > 0.0005) wake()
    }

    function wake() {
      frameId ||= requestAnimationFrame(frame)
    }
    const redraw = () => {
      dirty = true
      wake()
    }

    const observer = new ResizeObserver(redraw)
    observer.observe(document.body)
    addEventListener('resize', redraw)
    addEventListener('scroll', wake, { passive: true })
    document.fonts.ready.then(redraw)
    wake()

    return () => {
      observer.disconnect()
      removeEventListener('resize', redraw)
      removeEventListener('scroll', wake)
      cancelAnimationFrame(frameId)
      frameId = 0
    }
  }, [])

  return (
    <>
      <svg ref={svg} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-10 w-full overflow-hidden">
        <path ref={path} fill="none" stroke="#FF3800" strokeWidth="2" />
      </svg>
      <div ref={dot} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 size-5.5 rounded-full bg-scarlet shadow-[0_0_16px_#FF380099]" />
    </>
  )
}
