import { PATHS } from '../../lib/logoPaths'

export default function Logo({ className = '' }) {
  return (
    <svg viewBox="578 412 306 326" className={`fill-current ${className}`} aria-hidden="true">
      {PATHS.map((d) => <path key={d} d={d} />)}
    </svg>
  )
}
