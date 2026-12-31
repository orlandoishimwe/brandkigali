import { useState } from 'react'
import { api } from './adminApi'
import { button, field } from './styles'

export default function Login({ onLogin }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const data = new FormData(e.target)
    setBusy(true)
    setError('')
    try {
      await api('/login', { method: 'POST', form: { username: data.get('email'), password: data.get('password') } })
      await onLogin()
    } catch (err) {
      setError(err.status === 401 ? 'Wrong email or password' : err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-24 grid max-w-sm gap-3 px-5">
      <h1 className="text-3xl text-scarlet">BrandKigali admin</h1>
      <input className={field} name="email" type="email" required autoComplete="username" placeholder="Email" aria-label="Email" />
      <input className={field} name="password" type="password" required autoComplete="current-password" placeholder="Password" aria-label="Password" />
      <button type="submit" className={button} disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      <p role="alert">{error}</p>
    </form>
  )
}
