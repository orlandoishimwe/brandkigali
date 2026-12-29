import { useState } from 'react'
import Heading from '../components/ui/Heading'
import HoldButton from '../components/ui/HoldButton'
import ProgressButton from '../components/ui/ProgressButton'
import Toggle from '../components/ui/Toggle'
import { brand } from '../data/brand'
import { useTheme } from '../hooks/useTheme'

const field = 'relative z-20 block w-full max-w-md rounded-2xl border-2 border-fg bg-bg px-4 py-3'

export default function Contact() {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const { dark, toggle } = useTheme()
  const [formKey, setFormKey] = useState(0) // a new key resets the progress button

  const subject = name.trim() ? `Enquiry from ${name.trim()}` : 'Enquiry'
  const href = `https://mail.google.com/mail/?view=cm&fs=1&to=${brand.email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`

  return (
    <section id="contact" className="section">
      <Heading>Let’s brand Kigali</Heading>
      <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" />
      <textarea className={`${field} mt-3`} rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us about your brand" aria-label="Your message" />
      <div className="relative z-20 mt-4">
        <ProgressButton key={formKey} label="Prepare my enquiry" doneLabel="Enquiry ready" className="bg-bg"
          validate={() => (name.trim() && message.trim() ? '' : 'Add your name and message')} />
      </div>
      <a id="gmail" href={href} target="_blank" rel="noopener noreferrer" className="relative z-20 mt-4 inline-block rounded-full border-2 border-scarlet bg-bg px-6 py-3 font-display font-bold transition data-[filled=true]:scale-105 data-[filled=true]:bg-scarlet">Open in Gmail</a>
      <div className="relative z-20 mt-4">
        <HoldButton doneLabel="Form cleared" onConfirm={() => { setName(''); setMessage(''); setFormKey((k) => k + 1) }}>
          Hold to clear the form
        </HoldButton>
      </div>
      <div className="relative z-20 mt-8 flex items-center gap-3">
        <Toggle checked={dark} onChange={toggle} label="Dark mode" />
        <span>Dark mode</span>
      </div>
    </section>
  )
}
