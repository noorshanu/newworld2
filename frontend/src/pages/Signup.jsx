import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { FiAlertCircle, FiEye, FiEyeOff, FiGift, FiLock, FiMail, FiUser } from 'react-icons/fi'
import AuthPageShell, {
  authFieldClass,
  authLabelClass,
  authPrimaryButtonClass,
  authSelectClass,
} from '../components/auth/AuthPageShell'
import AuthSidePanel from '../components/auth/AuthSidePanel'
import { useAuth } from '../context/AuthContext'
import { API_BASE } from '../lib/apiBase'

const GENDERS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
  { value: 'unspecified', label: 'Prefer not to say' },
]

const SIDE_BULLETS = ['Quick email check', 'Then you’re ready to chat']

const API_PASSWORD_REGEX = /^(?=.*[a-zA-Z])(?=.*\d).{10,}$/

export default function Signup() {
  const { signup, signupWithApi } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [gender, setGender] = useState('unspecified')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [referral, setReferral] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) {
      setError('Please add your name (at least 2 characters).')
      return
    }
    if (API_BASE) {
      if (!API_PASSWORD_REGEX.test(password)) {
        setError('Password needs 10+ characters, with at least one letter and one number.')
        return
      }
    } else if (password.length < 8) {
      setError('Password should be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Those passwords don’t match.')
      return
    }
    setSubmitting(true)
    try {
      if (API_BASE) {
        const result = await signupWithApi({
          name: name.trim(),
          email: email.trim(),
          password,
          referral: referral.trim() || undefined,
        })
        if (!result.ok) {
          setError(result.error || 'Couldn’t create your account.')
          return
        }
        navigate('/auth/verify-email', {
          replace: true,
          state: { email: email.trim().toLowerCase() },
        })
        return
      }
      const result = signup({
        name: name.trim(),
        email: email.trim(),
        gender,
        password,
        referral: referral.trim() || undefined,
      })
      if (!result.ok) {
        setError(result.error || 'Couldn’t create your account.')
        return
      }
      navigate('/', { replace: true })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPageShell
      title="Create account"
      subtitle={
        API_BASE
          ? 'We’ll email you a code to confirm takes a few seconds.'
          : 'Saved only on this device for testing.'
      }
      sidePanel={<AuthSidePanel headline="Let’s get you started." bullets={SIDE_BULLETS} />}
    >
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="min-h-13" role="status" aria-live="polite">
          {error && (
            <div className="flex gap-2.5 rounded-2xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/45 dark:bg-red-950/35 dark:text-red-100">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500 dark:text-red-400" aria-hidden />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="signup-name" className={authLabelClass}>
            Name
          </label>
          <div className="relative">
            <FiUser
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
              aria-hidden
            />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`${authFieldClass} pl-11`}
              placeholder="What should we call you?"
            />
          </div>
        </div>

        <div>
          <label htmlFor="signup-email" className={authLabelClass}>
            Email
          </label>
          <div className="relative">
            <FiMail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
              aria-hidden
            />
            <input
              id="signup-email"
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

        {!API_BASE && (
          <div>
            <label htmlFor="signup-gender" className={authLabelClass}>
              Gender
            </label>
            <select
              id="signup-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className={authSelectClass}
            >
              {GENDERS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="signup-password" className={authLabelClass}>
            Password
          </label>
          <div className="relative">
            <FiLock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
              aria-hidden
            />
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${authFieldClass} pl-11 pr-12`}
              placeholder={API_BASE ? '10+ chars, letter & number' : '8+ characters'}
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

        <div>
          <label htmlFor="signup-confirm" className={authLabelClass}>
            Confirm password
          </label>
          <div className="relative">
            <FiLock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
              aria-hidden
            />
            <input
              id="signup-confirm"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`${authFieldClass} pl-11 pr-12`}
              placeholder="Same as above"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-200/80 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showConfirmPassword ? (
                <FiEyeOff className="h-4 w-4" aria-hidden />
              ) : (
                <FiEye className="h-4 w-4" aria-hidden />
              )}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="signup-referral" className={authLabelClass}>
            Referral code <span className="font-normal text-zinc-400">— optional</span>
          </label>
          <div className="relative">
            <FiGift
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
              aria-hidden
            />
            <input
              id="signup-referral"
              type="text"
              value={referral}
              onChange={(e) => setReferral(e.target.value)}
              className={`${authFieldClass} pl-11`}
              placeholder="If someone invited you"
            />
          </div>
        </div>

        <button type="submit" disabled={submitting} className={`${authPrimaryButtonClass} mt-1`}>
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden />
              One moment…
            </>
          ) : (
            'Continue'
          )}
        </button>
      </form>



      <p className="mt-5 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Have an account?{' '}
        <Link
          to="/login"
          state={location.state}
          className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          Sign in
        </Link>
      </p>
    </AuthPageShell>
  )
}
