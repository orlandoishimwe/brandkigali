import { brand } from '../data/brand'

export default function Footer() {
  return (
    <footer className="relative z-20 px-5 pb-32 pt-12 sm:px-[8vw]">
      <p>{brand.name}, {brand.address}</p>
      <p>{brand.email}</p>
      <a href={brand.instagram} target="_blank" rel="noopener noreferrer" className="underline">@brand_kigali on Instagram</a>
    </footer>
  )
}
