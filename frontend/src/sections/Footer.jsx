import Logo from '../components/ui/Logo'
import { brand } from '../data/brand'
import { categories, services } from '../data/services'

const links = [['Home', 'hero'], ['Work', 'work'], ['Services', 'services'], ['Team', 'team'], ['About', 'about'], ['Contact', 'contact']]
const title = 'mb-3 font-display text-lg font-bold text-jonquil'

// The shapes from the brand's cover designs
function Shapes() {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 340" className="pointer-events-none absolute right-0 top-0 w-40 fill-none stroke-timber sm:w-64" strokeWidth="1.5">
      <path d="M40 0V110Q40 142 72 142H250V0" />
      <path d="M140 235L175 172L189 221Z" />
      <path d="M236 253L356 184A69 69 0 0 1 236 253Z" />
      <circle cx="163" cy="300" r="26" className="fill-timber stroke-none" />
      <path d="M320 72H350A30 30 0 0 1 320 102Z" className="fill-timber stroke-none" />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="relative z-20 mt-16 overflow-hidden rounded-t-[3rem] bg-scarlet px-4 pb-4 pt-16 text-timber sm:rounded-t-[5rem] sm:px-[6vw] sm:pb-[6vw]">
      {/* faint grid, as on the textured cover */}
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#0A292614_1px,transparent_1px),linear-gradient(90deg,#0A292614_1px,transparent_1px)] bg-size-[32px_32px]" />
      <Shapes />

      <div className="relative text-center">
        <div className="flex items-center justify-center gap-3 sm:gap-5">
          <Logo className="h-11 shrink-0 sm:h-18" />
          <p className="whitespace-nowrap font-display text-4xl font-bold leading-none sm:text-7xl">brand kigali</p>
        </div>
        <p className="relative mx-auto mt-8 inline-block px-8 py-4 font-display text-xl font-bold sm:px-14 sm:text-2xl">
          <svg aria-hidden="true" viewBox="0 0 400 70" preserveAspectRatio="none" className="absolute inset-0 size-full fill-none stroke-timber">
            <path d="M262 67C120 70 3 60 3 40S90 3 205 3s192 17 192 31c0 12-55 26-110 31" vectorEffect="non-scaling-stroke" />
          </svg>
          Design is thinking made beautiful
        </p>
      </div>

      <div className="relative mt-12 grid gap-8 rounded-3xl bg-timber p-6 text-jonquil sm:grid-cols-3 sm:p-10">
        <address className="not-italic">
          <p className={title}>Contact</p>
          <p>{brand.address}</p>
          <a href={`mailto:${brand.email}`} className="underline">{brand.email}</a>
          <p className="mt-3">
            <a href={brand.instagram} target="_blank" rel="noopener noreferrer" className="underline">@brand_kigali on Instagram</a>
          </p>
        </address>
        <nav aria-label="Footer">
          <p className={title}>Quick links</p>
          <ul className="grid grid-cols-2 gap-1">
            {links.map(([label, id]) => <li key={id}><a href={`#${id}`} className="hover:underline">{label}</a></li>)}
          </ul>
        </nav>
        <div>
          <p className={title}>What we do</p>
          {categories.slice(1).map((c) => (
            <p key={c} className="mb-2">
              <span className="font-display font-bold">{c}:</span> {services.filter((s) => s.category === c).map((s) => s.name).join(', ')}
            </p>
          ))}
        </div>
      </div>
      <p className="relative mt-6 text-center font-display font-bold">{brand.name}</p>
    </footer>
  )
}