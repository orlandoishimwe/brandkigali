import { lazy, Suspense, useState } from 'react'
import { brand } from '../data/brand'
import { useInView } from '../hooks/useInView'

// Loaded after the text, so the headline appears first
const BrandCluster = lazy(() => import('../components/hero/BrandCluster'))

const hasWebGL = () => {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

export default function Hero() {
  const [ref, inView] = useInView()
  const [webgl] = useState(hasWebGL) // without WebGL the plain green background stays

  return (
    <section id="hero" ref={ref} className="relative flex min-h-svh overflow-hidden items-end bg-timber px-4 pb-12 pt-20 sm:px-[5vw]">
      {webgl && <Suspense fallback={null}><BrandCluster active={inView} /></Suspense>}
      <div className="relative z-20 max-w-2xl rounded-4xl border border-jonquil/25 bg-timber/75 p-6 text-jonquil backdrop-blur-lg sm:p-9">
        <h1 className="text-4xl leading-tight text-scarlet sm:text-6xl">{brand.tagline}</h1>
        <p className="mt-4">{brand.intro}</p>
        <a id="explore" href="#work" className="mt-6 grid size-32 place-items-center rounded-full bg-scarlet font-display text-2xl text-white shadow-xl">EXPLORE</a>
      </div>
    </section>
  )
}
