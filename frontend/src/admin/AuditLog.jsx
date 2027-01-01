import { useState } from 'react'
import { button } from './styles'
import { useList } from './useList'

const LABELS = {
  LOGIN: 'Logged in', LOGIN_FAILED: 'Failed login', LOGOUT: 'Logged out',
  CREATE: 'Added', UPDATE: 'Changed', DELETE: 'Deleted',
}

// Read only: entries cannot be edited or removed
function Page({ page }) {
  const { items, error } = useList(`/audit?page=${page}`)

  if (error) return <p role="alert">{error}</p>
  if (!items) return <p>Loading…</p>
  if (!items.length) return <p>No activity on this page.</p>

  return (
    <ul>
      {items.map((e) => (
        <li key={e.id} className="border-b border-fg py-3 break-words">
          <p className="font-display font-bold">
            {LABELS[e.action] ?? e.action}
            {e.targetType && ` ${e.targetType} #${e.targetId}`}
            {e.detail && `: ${e.detail}`}
          </p>
          <p className="text-sm">{e.actor} · {new Date(e.createdAt).toLocaleString()} · {e.ipAddress}</p>
        </li>
      ))}
    </ul>
  )
}

export default function AuditLog() {
  const [page, setPage] = useState(0)

  return (
    <section>
      <Page key={page} page={page} />
      <div className="mt-4 flex gap-3">
        <button type="button" className={button} disabled={page === 0} onClick={() => setPage(page - 1)}>Newer</button>
        <button type="button" className={button} onClick={() => setPage(page + 1)}>Older</button>
      </div>
    </section>
  )
}
