import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FiAlertCircle, FiEye, FiEyeOff, FiLock, FiMail } from 'react-icons/fi'
import AuthPageShell, { authFieldClass, authLabelClass, authPrimaryButtonClass } from '../components/auth/AuthPageShell'
import AuthSidePanel from '../components/auth/AuthSidePanel'
import { useAuth } from '../context/AuthContext'
import { postAuthRedirectPath } from '../lib/authRedirect'
import { API_BASE } from '../lib/apiBase'

const SIDE_BULLETS = ['Chat in real time', 'Your data stays encrypted in transit']

export default function Login() {
  const { login, loginWithApi } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = postAuthRedirectPath(location.state)
  const notice = location.state?.notice

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const result = API_BASE
        ? await loginWithApi({ email: email.trim(), password })
        : login({ email: email.trim(), password })
      if (!result.ok) {
        setError(result.error || 'Something went wrong. Try again.')
        return
      }
      navigate(returnTo, { replace: true })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPageShell
      title="Sign in"
      subtitle={API_BASE ? 'Enter the email and password you signed up with.' : 'Try the app locally — no account server.'}
      sidePanel={<AuthSidePanel headline="Good to see you again." bullets={SIDE_BULLETS} />}
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div className="min-h-13 space-y-3" role="status" aria-live="polite" aria-relevant="additions text">
          {notice && (
            <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/35 dark:bg-emerald-950/40 dark:text-emerald-100">
              {notice}
            </div>
          )}
          {error && (
            <div className="flex gap-2.5 rounded-2xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/45 dark:bg-red-950/35 dark:text-red-100">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500 dark:text-red-400" aria-hidden />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="login-email" className={authLabelClass}>
            Email
          </label>
          <div className="relative">
            <FiMail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
              aria-hidden
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${authFieldClass} pl-11`}
              placeholder="you@email.com"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="login-password" className={`${authLabelClass} mb-0`}>
              Password
            </label>
            <Link
              to="/auth/verify-email"
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Need to verify?
            </Link>
          </div>
          <div className="relative">
            <FiLock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
              aria-hidden
            />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${authFieldClass} pl-11 pr-12`}
              placeholder="Your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-200/80 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <FiEyeOff className="h-4 w-4" aria-hidden /> : <FiEye className="h-4 w-4" aria-hidden />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={submitting} className={authPrimaryButtonClass}>
          {submitting ? (
            <>
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                aria-hidden
              />
              Signing in…
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-zinc-500 dark:text-zinc-400">
        New here?{' '}
        <Link
          to="/signup"
          state={location.state}
          className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          Create an account
        </Link>
      </p>
    </AuthPageShell>
  )
}
