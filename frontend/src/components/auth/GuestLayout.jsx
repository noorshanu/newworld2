import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import AuthLoading from './AuthLoading.jsx'

/**
 * For login / signup only: blocks authenticated users (redirects to app home).
 */
export default function GuestLayout() {
  const { isAuthenticated, isReady } = useAuth()

  if (!isReady) {
    return <AuthLoading />
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
