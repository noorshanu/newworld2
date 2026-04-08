import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiLogOut, FiUser } from 'react-icons/fi'
import { Card } from '../components/ui/Card'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return null
  }

  const initial = user.name?.charAt(0)?.toUpperCase() || '?'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Profile</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Your account details</p>
      </div>

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-indigo-600 text-2xl font-bold text-white shadow-lg">
          {initial}
        </div>
        <div>
          <p className="text-lg font-semibold text-zinc-900 dark:text-white">{user.name}</p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{user.email}</p>
        </div>
      </div>

      <Card title="Account" subtitle="Information from signup">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800">
            <dt className="text-zinc-500 dark:text-zinc-400">Name</dt>
            <dd className="font-medium text-zinc-900 dark:text-white">{user.name}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800">
            <dt className="text-zinc-500 dark:text-zinc-400">Email</dt>
            <dd className="break-all font-medium text-zinc-900 dark:text-white">{user.email}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800">
            <dt className="text-zinc-500 dark:text-zinc-400">Gender</dt>
            <dd className="font-medium capitalize text-zinc-900 dark:text-white">{user.gender}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-zinc-500 dark:text-zinc-400">Referral</dt>
            <dd className="font-medium text-zinc-900 dark:text-white">
              {user.referral || '—'}
            </dd>
          </div>
        </dl>
      </Card>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            logout()
            navigate('/login', { replace: true })
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <FiLogOut className="h-4 w-4" />
          Log out
        </button>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-semibold dark:border-zinc-700"
        >
          <FiUser className="h-4 w-4" />
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}
