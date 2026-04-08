import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import AuthLoading from './AuthLoading.jsx'

/**
 * Renders children only when a valid session exists.
 * Redirects to /login with return location when unauthenticated.
 */
export default function RequireAuth({ children }) {
  const { isAuthenticated, isReady } = useAuth()
  const location = useLocation()

  if (!isReady) {
    return <AuthLoading />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
