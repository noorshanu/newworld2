import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FiAlertCircle, FiEye, FiEyeOff } from 'react-icons/fi'
import AuthPageShell, { authFieldClass, authLabelClass, authPrimaryButtonClass } from '../components/auth/AuthPageShell'
import { API_BASE } from '../lib/apiBase'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const tokenFromUrl = searchParams.get('token') || ''

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!API_BASE) {
      setError('VITE_API_URL is not set.')
      return
    }
    if (password.length < 10 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      setError('Password: at least 10 characters with a letter and a number.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    const body = { password }
    if (tokenFromUrl.trim()) {
      body.token = tokenFromUrl.trim()
    } else {
      if (!email.trim() || !/^\d{6}$/.test(otp)) {
        setError('Enter your email and the 6-digit code from the reset email, or open the reset link from your mail.')
        return
      }
      body.email = email.trim().toLowerCase()
      body.otp = otp
    }

    setSubmitting(true)
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const msg =
          Array.isArray(data?.message) ? data.message.join(', ') : data?.message || 'Reset failed.'
        setError(msg)
        return
      }
      setSuccess(data.message || 'Password updated. You can sign in.')
    } catch {
      setError('Network error.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPageShell
      title="Reset password"
      subtitle={
        tokenFromUrl
          ? 'Choose a new password (link from your email).'
          : 'Use the 6-digit code from your email plus your account email.'
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div className="min-h-13 space-y-3" role="status" aria-live="polite">
          {error && (
            <div className="flex gap-3 rounded-2xl border border-red-200/90 bg-red-50/90 px-4 py-3 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-100">
              <FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500 dark:text-red-400" aria-hidden />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}
          {success && (
            <div className="rounded-2xl border border-emerald-200/80 bg-linear-to-br from-emerald-50 to-teal-50/80 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/40 dark:from-emerald-950/50 dark:to-teal-950/30 dark:text-emerald-100">
              {success}
            </div>
          )}
        </div>

        {!tokenFromUrl && (
          <>
            <div>
              <label htmlFor="reset-email" className={authLabelClass}>
                Email
              </label>
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={authFieldClass}
              />
            </div>
            <div>
              <label htmlFor="reset-otp" className={authLabelClass}>
                6-digit code
              </label>
              <input
                id="reset-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className={`${authFieldClass} text-center font-mono text-lg tracking-[0.35em]`}
                placeholder="000000"
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor="reset-password" className={authLabelClass}>
            New password
          </label>
          <div className="relative">
            <input
              id="reset-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${authFieldClass} pr-12`}
              placeholder="10+ chars, letter & number"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="reset-confirm" className={authLabelClass}>
            Confirm password
          </label>
          <input
            id="reset-confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={authFieldClass}
          />
        </div>

        <button type="submit" disabled={submitting} className={authPrimaryButtonClass}>
          {submitting ? 'Updating…' : 'Update password'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        <Link
          to="/login"
          className="font-semibold text-blue-600 transition hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
        >
          Sign in
        </Link>
      </p>
    </AuthPageShell>
  )
}
