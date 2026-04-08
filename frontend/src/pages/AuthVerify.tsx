import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { FiAlertCircle, FiCheckCircle } from 'react-icons/fi'
import { API_BASE } from '../lib/apiBase'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

type Status = 'idle' | 'loading' | 'success' | 'error'

export default function AuthVerify() {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const { applyAuthResponse } = useAuth()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const tokenFromUrl = searchParams.get('token') || ''

  const emailFromState = (location.state as { email?: string } | null)?.email ?? ''
  const emailFromQuery = searchParams.get('email') || ''
  const [email, setEmail] = useState(emailFromState || emailFromQuery || '')
  const [otp, setOtp] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const linkVerifyStarted = useRef(false)

  const verifyWithBody = useCallback(
    async (body: Record<string, string>) => {
      if (!API_BASE) {
        setStatus('error')
        setMessage('VITE_API_URL is not set. Add it in frontend/.env to verify with the server.')
        return
      }
      setStatus('loading')
      setMessage('')
      try {
        const res = await fetch(`${API_BASE}/auth/verify-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          const msg =
            Array.isArray(data?.message) ? data.message.join(', ') : data?.message || 'Verification failed.'
          setStatus('error')
          setMessage(msg)
          return
        }
        if (applyAuthResponse(data)) {
          navigate('/', { replace: true })
          return
        }
        setStatus('success')
        setMessage(data.message || 'Email verified. You can sign in.')
      } catch {
        setStatus('error')
        setMessage('Network error. Try again.')
      }
    },
    [applyAuthResponse, navigate],
  )

  useEffect(() => {
    if (!tokenFromUrl || !API_BASE || linkVerifyStarted.current) return
    linkVerifyStarted.current = true
    verifyWithBody({ token: tokenFromUrl })
  }, [tokenFromUrl, verifyWithBody])

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = email.trim().toLowerCase()
    if (!trimmed || !/^\d{6}$/.test(otp)) {
      setStatus('error')
      setMessage('Enter the email you registered with and the 6-digit code from your inbox.')
      return
    }
    verifyWithBody({ email: trimmed, otp })
  }

  const showOtpForm = !tokenFromUrl || status === 'error'
  const autoVerifying = Boolean(tokenFromUrl && API_BASE && status === 'loading' && !showOtpForm)

  return (
    <div className="flex min-h-dvh flex-col bg-zinc-50 dark:bg-zinc-950">
      <header className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <Link to="/" className="font-bold text-zinc-900 dark:text-white">
          <span className="text-blue-600 dark:text-blue-400">NEW</span>WORLDCHAT
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
        >
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h1 className="text-center text-xl font-bold text-zinc-900 dark:text-white">Verify your email</h1>
          <p className="mt-2 text-center text-sm text-zinc-500 dark:text-zinc-400">
            We sent a <strong>6-digit code</strong> and a link. Use either one below.
          </p>

          {autoVerifying && (
            <p className="mt-6 flex items-center justify-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600/30 border-t-blue-600" />
              Confirming link…
            </p>
          )}

          {status === 'success' && (
            <div
              className="mt-6 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
              role="status"
            >
              <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {message}
            </div>
          )}

          {status === 'error' && message && (
            <div
              className="mt-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
              role="alert"
            >
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {message}
            </div>
          )}

          {showOtpForm && (
            <form className="mt-8 space-y-4" onSubmit={handleOtpSubmit} noValidate>
              <div>
                <label htmlFor="verify-email" className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Email
                </label>
                <input
                  id="verify-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label htmlFor="verify-otp" className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  6-digit code
                </label>
                <input
                  id="verify-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  pattern="\d{6}"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-center font-mono text-lg tracking-[0.35em] text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  placeholder="000000"
                />
              </div>
              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-500"
              >
                {status === 'loading' ? 'Verifying…' : 'Verify with code'}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
            <Link to="/login" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Sign in
            </Link>
            {' · '}
            <Link to="/signup" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Back to signup
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
