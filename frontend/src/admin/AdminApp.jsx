import { useCallback, useEffect, useState } from 'react'
import PillTabs from '../components/ui/PillTabs'
import { api } from './adminApi'
import AuditLog from './AuditLog'
import ContentEditor from './ContentEditor'
import Enquiries from './Enquiries'
import Login from './Login'
import { button } from './styles'

const editors = {
  Projects: {
    path: '/projects', titleKey: 'title',
    fields: [
      { name: 'title', label: 'Title', required: true, max: 120 },
      { name: 'slug', label: 'Slug (small letters, numbers, hyphens)', required: true, max: 80, pattern: '[a-z0-9\\-]+' },
      { name: 'summary', label: 'Summary', required: true, max: 500 },
      { name: 'imageUrl', label: 'Image path, e.g. /work/photo.jpg', max: 500 },
      { name: 'videoUrl', label: 'Video path', max: 500 },
    ],
  },
  Services: {
    path: '/services', titleKey: 'name',
    fields: [
      { name: 'name', label: 'Name', required: true, max: 120 },
      { name: 'category', label: 'Category', options: ['Strategy', 'Design', 'Growth'] },
    ],
  },
  Clients: {
    path: '/clients', titleKey: 'name',
    fields: [
      { name: 'name', label: 'Name', required: true, max: 160 },
      { name: 'logoUrl', label: 'Logo path', max: 500 },
    ],
  },
}

export default function AdminApp() {
  const [user, setUser] = useState(undefined) // undefined = checking, null = logged out
  const [tab, setTab] = useState('Enquiries')

  // Also refreshes the CSRF cookie, which changes at login and logout
  const check = useCallback(() => api('/me').then(setUser).catch(() => setUser(null)), [])

  useEffect(() => { check() }, [check])

  const logout = async () => {
    await api('/logout', { method: 'POST' }).catch(() => {})
    await check()
  }

  if (user === undefined) return <p className="p-10">Loading…</p>
  if (!user) return <Login onLogin={check} />

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl text-scarlet">BrandKigali admin</h1>
        <button type="button" className={button} onClick={logout}>Log out</button>
      </header>
      <PillTabs tabs={['Enquiries', ...Object.keys(editors), 'Activity']} active={tab} onChange={setTab} />
      {tab === 'Enquiries' && <Enquiries />}
      {tab === 'Activity' && <AuditLog />}
      {editors[tab] && <ContentEditor key={tab} {...editors[tab]} />}
    </main>
  )
}
