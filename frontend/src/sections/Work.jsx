import { clients } from '../data/clients'
import { projects } from '../data/projects'
import Heading from '../components/ui/Heading'
import Coverflow from '../components/work/Coverflow'
import { useContent } from '../hooks/useContent'

export default function Work() {
  const work = useContent('/api/projects', projects)
  const trusted = useContent('/api/clients', clients)

  return (
    <section id="work" className="section">
      <Heading>Selected work</Heading>
      <Coverflow items={work.data} loading={work.loading} />
      <h3 className="relative z-20 mt-12 text-3xl">Trusted by leading organizations</h3>
      <ul id="clients" className="mt-4 flex flex-wrap gap-3">
        {trusted.data.map((c) => (
          <li key={c.name} className="relative z-20 rounded-full border-2 border-fg bg-bg px-4 py-2 font-display font-bold">{c.name}</li>
        ))}
      </ul>
    </section>
  )
}
