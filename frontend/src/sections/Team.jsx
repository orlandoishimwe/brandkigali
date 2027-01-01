import Heading from '../components/ui/Heading'
import { team } from '../data/team'

export default function Team() {
  return (
    <section id="team" className="section">
      <Heading>Our team</Heading>
      <ul className="flex flex-wrap justify-center gap-4 sm:gap-6">
        {team.map((person) => (
          <li key={person.id} className="relative z-20 w-[calc(50%-0.5rem)] rounded-2xl border border-jonquil/25 bg-timber p-2 text-center text-jonquil sm:w-48 lg:w-[calc(20%-1.2rem)]">
            <img src={`/team/${person.id}.jpg`} alt="" width="256" height="251" loading="lazy"
              className="aspect-square w-full rounded-xl bg-linear-to-b from-timber to-scarlet object-cover" />
            <h3 className="mt-3 text-lg">{person.name}</h3>
            <p className="pb-2 text-sm">{person.role}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
