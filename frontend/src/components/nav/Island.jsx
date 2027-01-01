import { useEffect, useRef, useState } from 'react'

const links = [['Home', 'hero'], ['Work', 'work'], ['Services', 'services'], ['Team', 'team'], ['About', 'about'], ['Contact', 'contact']]
const button = 'cursor-pointer rounded-full px-3.5 py-2 font-display font-bold text-jonquil'

// Name of the section currently in the middle of the screen
function useSectionName() {
  const [name, setName] = useState('Home')
  useEffect(() => {
    const update = () => {
      let next = 'Home'
      links.forEach(([label, id]) => {
        if (document.getElementById(id)?.getBoundingClientRect().top < innerHeight * 0.5) next = label
      })
      setName(next)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])
  return name
}

export default function Island({ query, onSearch }) {
  const section = useSectionName()
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const [origin, setOrigin] = useState(0)
  const nav = useRef(null)
  const input = useRef(null)

  const closeSearch = () => {
    setSearch(false)
    onSearch('')
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setMenu(false)
      setSearch(false)
      onSearch('')
    }
    const onClick = (e) => { if (!nav.current.contains(e.target)) setMenu(false) }
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onClick)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onClick)
    }
  }, [onSearch])

  useEffect(() => { if (search) input.current.focus() }, [search])

  // The menu grows out of the point where its button is
  const toggleMenu = (e) => {
    const b = e.currentTarget.getBoundingClientRect()
    setOrigin(b.x + b.width / 2 - nav.current.getBoundingClientRect().x)
    setMenu((open) => !open)
  }

  return (
    <nav ref={nav} aria-label="Main" className="fixed left-1/2 top-3 z-50 w-max max-w-[96vw] -translate-x-1/2">
      <div className="flex items-center gap-1 rounded-full bg-timber p-1.5 shadow-xl">
        <button type="button" className={button} aria-expanded={menu} onClick={toggleMenu}>Menu</button>
        {!search && <span className="min-w-22 text-center font-display font-bold text-jonquil">{section}</span>}
        <input
          ref={input} type="search" value={query} tabIndex={search ? 0 : -1} aria-label="Search services" placeholder="Search services"
          onChange={(e) => onSearch(e.target.value)}
          className={`bg-transparent text-jonquil outline-none transition-[width,padding] duration-500 ease-spring motion-reduce:transition-none ${search ? 'w-[min(38vw,240px)] px-2' : 'w-0 p-0'}`}
        />
        <button type="button" className={button} aria-expanded={search} onClick={() => (search ? closeSearch() : setSearch(true))}>
          {search ? 'Close' : 'Search'}
        </button>
      </div>
      <ul
        style={{ transformOrigin: `${origin}px top` }}
        className={`absolute left-0 mt-2 min-w-44 rounded-3xl bg-timber p-2 shadow-xl transition-all duration-300 ease-spring motion-reduce:transition-none ${menu ? 'visible scale-100 opacity-100' : 'invisible scale-0 opacity-0'}`}
      >
        {links.map(([label, id]) => (
          <li key={id}>
            <a href={`#${id}`} onClick={() => setMenu(false)} className="block rounded-2xl px-4 py-2 font-display font-bold text-jonquil hover:bg-jonquil/10">{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
