import { categories, services } from '../data/services'
import { useContent } from '../hooks/useContent'
import Heading from '../components/ui/Heading'
import PillTabs from '../components/ui/PillTabs'

export default function Services({ query, category, onCategory }) {
  const { data } = useContent('/api/services', services)
  const text = query.trim().toLowerCase()
  const shown = data.filter((s) => (category === 'All' || s.category === category) && s.name.toLowerCase().includes(text))

  return (
    <section id="services" className="section">
      <Heading>What we do</Heading>
      <PillTabs tabs={categories} active={category} onChange={onCategory} />
      <ul id="list">
        {shown.map((s) => (
          <li key={s.name} className="flex items-center justify-between gap-4 border-b border-fg py-3 font-display text-xl font-bold sm:text-2xl">
            <span className="relative z-20">{s.name}</span>
            <span className="relative z-20 text-sm">{s.category}</span>
          </li>
        ))}
        {!shown.length && <li className="py-3 font-display text-xl font-bold"><span className="relative z-20">No service matches. Try “brand”.</span></li>}
      </ul>
    </section>
  )
}
