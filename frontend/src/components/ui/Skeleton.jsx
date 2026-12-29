export default function Skeleton({ className = '' }) {
  return <span aria-hidden="true" className={`block rounded-md bg-jonquil/20 motion-safe:animate-pulse ${className}`} />
}
