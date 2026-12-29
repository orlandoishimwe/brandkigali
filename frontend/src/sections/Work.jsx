import { clients } from '../data/clients'
import { projects } from '../data/projects'
import Heading from '../components/ui/Heading'
import Coverflow from '../components/work/Coverflow'

export default function Work() {
  return (
    <section id="work" className="section">
      <Heading>Selected work</Heading>
      <Coverflow items={projects} />
      <h3 className="relative z-20 mt-12 text-3xl">Trusted by leading organizations</h3>
      <ul id="clients" className="mt-4 flex flex-wrap gap-3">
        {clients.map((c) => (
          <li key={c.name} className="relative z-20 rounded-full border-2 border-fg bg-bg px-4 py-2 font-display font-bold">{c.name}</li>
        ))}
      </ul>
    </section>
  )
}
