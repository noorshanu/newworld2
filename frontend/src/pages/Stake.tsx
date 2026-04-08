import React, { useMemo, useState, useEffect } from 'react'
import { FiInfo, FiLock, FiTrendingUp, FiZap } from 'react-icons/fi'
import { Card } from '../components/ui/Card'
import { API_BASE } from '../lib/apiBase'
import { useAuth } from '../context/AuthContext'

type Plan = { id: string; name: string; asset: 'NWC' | 'USDC' | 'BTC'; durationDays: number; apy: number; minAmount: number; isActive: boolean }
type Position = { id: string; planId: string; asset: 'NWC' | 'USDC' | 'BTC'; amount: number; status: string; unlockAt: string; createdAt?: string }

export default function Stake() {
  const { accessToken, authFetch } = useAuth()
  const [plans, setPlans] = useState<Plan[]>([])
  const [positions, setPositions] = useState<Position[]>([])
  const [balances, setBalances] = useState<{ NWC: number; USDC: number; BTC: number }>({ NWC: 0, USDC: 0, BTC: 0 })
  const [planId, setPlanId] = useState('')
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!API_BASE || !accessToken) return
    ;(async () => {
      const [plansRes, posRes, stateRes] = await Promise.all([
        (authFetch as any)(`${API_BASE}/staking/plans`),
        (authFetch as any)(`${API_BASE}/staking/positions`),
        (authFetch as any)(`${API_BASE}/mining/state`),
      ])
      const plansData = await plansRes.json().catch(() => [])
      const posData = await posRes.json().catch(() => [])
      const stateData = await stateRes.json().catch(() => ({}))
      if (plansRes.ok) {
        const p = Array.isArray(plansData) ? plansData : []
        setPlans(p)
        if (p[0]?.id) setPlanId((x) => x || p[0].id)
      }
      if (posRes.ok) setPositions(Array.isArray(posData) ? posData : [])
      if (stateRes.ok) {
        setBalances({
          NWC: Number(stateData?.tokenBalances?.NWC ?? stateData?.balance ?? 0),
          USDC: Number(stateData?.tokenBalances?.USDC ?? 0),
          BTC: Number(stateData?.tokenBalances?.BTC ?? 0),
        })
      }
    })()
  }, [accessToken, authFetch])

  const selectedPlan = useMemo(() => plans.find((p) => p.id === planId) ?? null, [plans, planId])
  const selectedApy = selectedPlan?.apy ?? 0

  const createStake = async () => {
    if (!API_BASE || !accessToken || !selectedPlan) return
    setSaving(true)
    try {
      const res = await (authFetch as any)(`${API_BASE}/staking/positions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: selectedPlan.id, amount: Number(amount || 0) }),
      })
      if (!res.ok) return
      const created = await res.json().catch(() => null)
      if (created?.id) setPositions((prev) => [created, ...prev])
      setBalances((b) => ({ ...b, [selectedPlan.asset]: Math.max(0, (b[selectedPlan.asset] ?? 0) - Number(amount || 0)) }))
      setAmount('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Staking</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Stake directly from your mined wallet balances.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <FiZap className="h-3.5 w-3.5" />
          Rewards accrue daily
        </span>
      </div>

      {/* Portfolio summary */}
      <section className="overflow-hidden rounded-2xl bg-linear-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 text-white shadow-xl dark:from-indigo-700 dark:via-violet-700 dark:to-purple-900">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-white/70">Total staked</p>
            <p className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">{positions.length}</p>
            <p className="mt-1 text-xs text-white/60">Positions submitted</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-white/70">Rewards pending</p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-200 sm:text-3xl">{plans.length}</p>
            <p className="mt-1 text-xs text-white/60">Active decentralized plans</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-white/70">Active positions</p>
            <p className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">{positions.filter((p) => p.status === 'ACTIVE').length}</p>
            <p className="mt-1 text-xs text-white/60">Approved active positions</p>
          </div>
        </div>
      </section>
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-900">NWC balance: <strong>{balances.NWC.toLocaleString()}</strong></div>
        <div className="rounded-xl border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-900">USDC balance: <strong>{balances.USDC.toLocaleString()}</strong></div>
        <div className="rounded-xl border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-900">BTC balance: <strong>{balances.BTC.toLocaleString()}</strong></div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Token picker */}
        <Card title="Choose staking plan" subtitle="Managed by admin panel" className="lg:col-span-4">
          <div className="space-y-2">
            {plans.map((t) => {
              const active = planId === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPlanId(t.id)}
                  className={[
                    'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition',
                    active
                      ? `border-transparent bg-zinc-100 ring-2 dark:bg-zinc-900 ring-indigo-500/40`
                      : 'border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:hover:bg-zinc-900/50',
                  ].join(' ')}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-zinc-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.asset} · {t.durationDays}d · APY {t.apy}%</p>
                  </div>
                  {active && (
                    <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-indigo-500">
                      Selected
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </Card>

        {/* Stake form */}
        <Card title="Create decentralized stake" subtitle={`${selectedPlan?.asset ?? '-'} · ${selectedPlan?.durationDays ?? 0} days`} className="lg:col-span-8">
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault()
              createStake()
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Amount</label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-zinc-200 bg-white py-3 pl-3 pr-16 text-lg font-semibold tabular-nums text-zinc-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-zinc-400">
                    {selectedPlan?.asset ?? '-'}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-zinc-500">Minimum: {selectedPlan?.minAmount ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-zinc-100 bg-zinc-50 p-4 dark:border-white/10 dark:bg-zinc-900/60">
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <FiTrendingUp className="h-4 w-4 text-emerald-500" />
                  Estimated yield
                </div>
                <p className="mt-2 text-3xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">{selectedApy}%</p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">APY before fees · compounding rules apply</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
              <FiInfo className="h-4 w-4 shrink-0" />
              Staking uses your internal mined wallet balance. Amount is locked instantly if balance is sufficient.
            </div>

            <button
              type="submit"
              disabled={saving || !selectedPlan}
              className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-900/25 transition hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 sm:w-auto sm:px-10"
            >
              {saving ? 'Staking…' : 'Stake now'}
            </button>
          </form>
        </Card>
      </div>

      {/* Active stakes */}
      <Card title="Active stakes" subtitle="Progress toward unlock · claim rules in pool docs">
        <div className="space-y-4 md:hidden">
          {positions.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-4 dark:border-white/10 dark:bg-zinc-900/40"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-zinc-950">
                    <span className="text-xs font-bold">{s.asset}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-900 dark:text-white">
                      {s.amount} {s.asset}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{s.status}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:text-right">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">Rewards</p>
                    <p className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">pending</p>
                  </div>
                  <div className="flex items-center gap-1.5 sm:justify-end">
                    <FiLock className="h-3.5 w-3.5 text-zinc-400" />
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">Unlock</p>
                      <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{new Date(s.unlockAt).toISOString().slice(0, 10)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs uppercase text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                <th className="pb-2">Token</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Rewards</th>
                <th className="pb-2">Unlock</th>
              </tr>
            </thead>
            <tbody className="text-zinc-700 dark:text-zinc-300">
              {positions.map((s) => (
                <tr key={s.id} className="border-b border-zinc-100 dark:border-white/5">
                  <td className="py-2 font-medium">{s.asset}</td>
                  <td className="py-2 tabular-nums">
                    {s.amount} {s.asset}
                  </td>
                  <td className="py-2 tabular-nums text-emerald-600 dark:text-emerald-400">{s.status}</td>
                  <td className="py-2 text-xs">{new Date(s.unlockAt).toISOString().slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
