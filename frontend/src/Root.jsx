import { lazy, Suspense } from 'react'
import App from './App'

// The admin code is downloaded only on /admin
const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function Root() {
  if (!window.location.pathname.startsWith('/admin')) return <App />
  return <Suspense fallback={null}><AdminApp /></Suspense>
}
