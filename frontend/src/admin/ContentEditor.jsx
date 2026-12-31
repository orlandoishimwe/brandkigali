import { useState } from 'react'
import HoldButton from '../components/ui/HoldButton'
import { button, field } from './styles'
import { useList } from './useList'

// One editor for projects, services and clients; `fields` describes the form
export default function ContentEditor({ path, fields, titleKey }) {
  const { items, error, run } = useList(path)
  const [editing, setEditing] = useState(null) // null, or the values in the form

  const blank = () => ({
    ...Object.fromEntries(fields.map((f) => [f.name, f.options?.[0] ?? ''])),
    sortOrder: (items?.length ?? 0) + 1,
    published: true,
  })

  const set = (name, value) => setEditing((values) => ({ ...values, [name]: value }))

  const save = async (e) => {
    e.preventDefault()
    const { id, ...values } = editing
    const json = { ...values, sortOrder: Number(values.sortOrder) }
    const ok = await run(id ? `${path}/${id}` : path, { method: id ? 'PUT' : 'POST', json })
    if (ok) setEditing(null)
  }

  return (
    <section>
      <p role="alert">{error}</p>
      {!editing && <button type="button" className={`${button} mb-4`} onClick={() => setEditing(blank())}>Add new</button>}

      {editing && (
        <form onSubmit={save} className="mb-6 grid gap-3 rounded-2xl border-2 border-scarlet p-4">
          {fields.map((f) => (
            <label key={f.name} className="grid gap-1">
              {f.label}
              {f.options ? (
                <select className={field} value={editing[f.name]} onChange={(e) => set(f.name, e.target.value)}>
                  {f.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input className={field} value={editing[f.name] ?? ''} required={f.required} maxLength={f.max} pattern={f.pattern}
                  onChange={(e) => set(f.name, e.target.value)} />
              )}
            </label>
          ))}
          <label className="grid gap-1">
            Order
            <input className={field} type="number" value={editing.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={editing.published} onChange={(e) => set('published', e.target.checked)} />
            Show on the website
          </label>
          <div className="flex gap-3">
            <button type="submit" className={button}>Save</button>
            <button type="button" className={button} onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      {!items && !error && <p>Loading…</p>}
      {items?.map((item) => (
        <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-fg py-3">
          <span className="font-display font-bold">{item[titleKey]}{!item.published && ' (hidden)'}</span>
          <span className="flex flex-wrap gap-3">
            <button type="button" className={button} onClick={() => setEditing({ ...item })}>Edit</button>
            <HoldButton doneLabel="Deleting…" onConfirm={() => run(`${path}/${item.id}`, { method: 'DELETE' })}>Hold to delete</HoldButton>
          </span>
        </div>
      ))}
    </section>
  )
}
