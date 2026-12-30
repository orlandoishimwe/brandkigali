import { useState } from 'react'
import Heading from '../components/ui/Heading'
import HoldButton from '../components/ui/HoldButton'
import ProgressButton from '../components/ui/ProgressButton'
import Toggle from '../components/ui/Toggle'
import { brand } from '../data/brand'
import { useTheme } from '../hooks/useTheme'
import { postJson } from '../lib/api'

const field = 'relative z-20 block w-full max-w-md rounded-2xl border-2 border-fg bg-bg px-4 py-3'

export default function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const { dark, toggle } = useTheme()
  const [formKey, setFormKey] = useState(0) // a new key resets the progress button

  // Editing after a successful send makes the button ready again
  const update = (set) => (e) => {
    set(e.target.value)
    if (sent) {
      setSent(false)
      setFormKey((k) => k + 1)
    }
  }

  const validate = () => {
    if (!name.trim() || !message.trim()) return 'Add your name and message'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Add a valid email address'
    return ''
  }

  const send = async () => {
    await postJson('/api/enquiries', { name, email: email.trim(), message })
    setSent(true)
  }

  const subject = name.trim() ? `Enquiry from ${name.trim()}` : 'Enquiry'
  const href = `https://mail.google.com/mail/?view=cm&fs=1&to=${brand.email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`

  return (
    <section id="contact" className="section">
      <Heading>Let’s brand Kigali</Heading>
      <input className={field} value={name} onChange={update(setName)} maxLength={120} placeholder="Your name" aria-label="Your name" />
      <input className={`${field} mt-3`} type="email" value={email} onChange={update(setEmail)} maxLength={254} placeholder="Your email" aria-label="Your email" />
      <textarea className={`${field} mt-3`} rows={4} value={message} onChange={update(setMessage)} maxLength={4000} placeholder="Tell us about your brand" aria-label="Your message" />
      <div className="relative z-20 mt-4">
        <ProgressButton key={formKey} label="Send enquiry" doneLabel="Enquiry sent" className="bg-bg" validate={validate} action={send} />
      </div>
      <a id="gmail" href={href} target="_blank" rel="noopener noreferrer" className="relative z-20 mt-4 inline-block rounded-full border-2 border-scarlet bg-bg px-6 py-3 font-display font-bold transition data-[filled=true]:scale-105 data-[filled=true]:bg-scarlet">Open in Gmail</a>
      <div className="relative z-20 mt-4">
        <HoldButton doneLabel="Form cleared" onConfirm={() => { setName(''); setEmail(''); setMessage(''); setSent(false); setFormKey((k) => k + 1) }}>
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
