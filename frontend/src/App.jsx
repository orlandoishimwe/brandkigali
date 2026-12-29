import { useCallback, useState } from 'react'
import Island from './components/nav/Island'
import Seal from './components/seal/Seal'
import TrailPath from './components/trail/TrailPath'
import About from './sections/About'
import Contact from './sections/Contact'
import Footer from './sections/Footer'
import Hero from './sections/Hero'
import Services from './sections/Services'
import Work from './sections/Work'

export default function App() {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')

  // Searching looks through every category and brings the list into view
  const search = useCallback((text) => {
    setQuery(text)
    if (!text) return
    setCategory('All')
    document.getElementById('services').scrollIntoView()
  }, [])

  return (
    <div className="relative">
      <Island query={query} onSearch={search} />
      <main>
        <Hero />
        <Work />
        <Services query={query} category={category} onCategory={setCategory} />
        <About />
        <Contact />
      </main>
      <Footer />
      <TrailPath />
      <div aria-hidden="true" className="pointer-events-none fixed bottom-2.5 right-2.5 z-40 size-24 rounded-full bg-bg">
        <Seal className="size-full" showYear={false} />
      </div>
    </div>
  )
}
