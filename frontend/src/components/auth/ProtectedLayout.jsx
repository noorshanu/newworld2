import AppLayout from '../layout/AppLayout'
import RequireAuth from './RequireAuth.jsx'

/**
 * App shell + navigation, only available with a valid session.
 */
export default function ProtectedLayout() {
  return (
    <RequireAuth>
      <AppLayout />
    </RequireAuth>
  )
}
