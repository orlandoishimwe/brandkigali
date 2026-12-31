import HoldButton from '../components/ui/HoldButton'
import { field } from './styles'
import { useList } from './useList'

export default function Enquiries() {
  const { items, error, run } = useList('/enquiries')

  return (
    <section>
      <p role="alert">{error}</p>
      {!items && !error && <p>Loading…</p>}
      {items?.length === 0 && <p>No enquiries yet.</p>}
      {items?.map((q) => (
        <article key={q.id} className="mb-4 rounded-2xl border-2 border-fg p-4">
          <h2 className="text-xl">{q.name}</h2>
          <p><a className="underline" href={`mailto:${q.email}`}>{q.email}</a> · {new Date(q.createdAt).toLocaleString()}</p>
          <p className="my-3 whitespace-pre-wrap break-words">{q.message}</p>
          <div className="flex flex-wrap items-center gap-3">
            <select className={`${field} max-w-40`} value={q.status} aria-label={`Status of enquiry from ${q.name}`}
              onChange={(e) => run(`/enquiries/${q.id}`, { method: 'PUT', json: { status: e.target.value } })}>
              <option value="NEW">New</option>
              <option value="READ">Read</option>
              <option value="ANSWERED">Answered</option>
            </select>
            <HoldButton doneLabel="Deleting…" onConfirm={() => run(`/enquiries/${q.id}`, { method: 'DELETE' })}>Hold to delete</HoldButton>
          </div>
        </article>
      ))}
    </section>
  )
}
