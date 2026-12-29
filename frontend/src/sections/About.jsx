import Seal from '../components/seal/Seal'
import Heading from '../components/ui/Heading'
import { brand } from '../data/brand'

export default function About() {
  return (
    <section id="about" className="section">
      <Heading>Stories people remember</Heading>
      <p className="relative z-20 max-w-prose">{brand.story}</p>
      <p className="relative z-20 mt-4 max-w-prose">We work in four steps: {brand.process.join(', ').toLowerCase()}.</p>
      <div id="seal" className="relative z-20 mx-auto mt-10 w-[min(80vw,380px)]"><Seal className="w-full" /></div>
    </section>
  )
}
