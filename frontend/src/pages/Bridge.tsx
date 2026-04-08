import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { API_BASE } from '../lib/apiBase'
import { useAuth } from '../context/AuthContext'
import { fetchBtcPriceUsd, fetchLdpPriceUsd, LDP_CONTRACT_ADDRESS } from '../lib/ldpToken'

const TOKENS = ['NWC', 'USDC', 'BTC'] as const
type Token = (typeof TOKENS)[number]

export default function Bridge() {
  const { accessToken, authFetch } = useAuth()
  const [tokenBalances, setTokenBalances] = useState<Record<Token, number>>({ NWC: 0, USDC: 0, BTC: 0 })
  const [ldpBalance, setLdpBalance] = useState(0)
  const [token, setToken] = useState<Token>('NWC')
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const [ldpPriceUsd, setLdpPriceUsd] = useState<number | null>(null)
  const [btcPriceUsd, setBtcPriceUsd] = useState<number | null>(null)

  const load = async () => {
    if (!API_BASE || !accessToken) return
    const res = await (authFetch as any)(`${API_BASE}/mining/state`)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return
    setTokenBalances(data.tokenBalances ?? { NWC: Number(data.balance) || 0, USDC: 0, BTC: 0 })
    setLdpBalance(Number(data.ldpBalance) || 0)
  }

  useEffect(() => {
    load()
  }, [accessToken, authFetch])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const p = await fetchLdpPriceUsd().catch(() => null)
      const btc = await fetchBtcPriceUsd().catch(() => null)
      if (!cancelled) setLdpPriceUsd(p)
      if (!cancelled) setBtcPriceUsd(btc)
    })()
    const timer = window.setInterval(async () => {
      const p = await fetchLdpPriceUsd().catch(() => null)
      const btc = await fetchBtcPriceUsd().catch(() => null)
      if (!cancelled) setLdpPriceUsd(p)
      if (!cancelled) setBtcPriceUsd(btc)
    }, 30000)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [])

  const submit = async () => {
    const n = Number(amount)
    if (!n || n <= 0 || !API_BASE || !accessToken) return
    setBusy(true)
    try {
      const res = await (authFetch as any)(`${API_BASE}/mining/bridge`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, amount: n }),
      })
      if (res.ok) {
        const data = await res.json().catch(() => ({}))
        setTokenBalances(data.tokenBalances ?? tokenBalances)
        setLdpBalance(Number(data.ldpBalance) || 0)
        setAmount('')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Bridge to LDP</h1>
        <Link to="/mining/play" className="text-sm font-semibold text-blue-600 dark:text-blue-400">
          Back to mining
        </Link>
      </div>
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs uppercase text-zinc-500">Current LDP balance</p>
        <p className="mt-1 text-2xl font-bold text-indigo-600 dark:text-indigo-400">{ldpBalance.toLocaleString()} LDP</p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          {ldpPriceUsd ? `LDP price: $${ldpPriceUsd.toFixed(6)}` : 'LDP price: unavailable'}
        </p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          {btcPriceUsd
            ? `BTC price: $${btcPriceUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
            : 'BTC price: unavailable'}
        </p>
        <p className="mt-1 break-all text-[11px] text-zinc-500 dark:text-zinc-400">
          Contract: {LDP_CONTRACT_ADDRESS}
        </p>
      </div>
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="mb-3 text-sm font-semibold text-zinc-900 dark:text-white">Convert mined token to LDP (1:1)</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            value={token}
            onChange={(e) => setToken(e.target.value as Token)}
          >
            {TOKENS.map((t) => (
              <option key={t} value={t}>
                {t} (balance: {(tokenBalances[t] ?? 0).toLocaleString()})
              </option>
            ))}
          </select>
          <input
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount"
            type="number"
            min="0"
            step="0.0001"
          />
          <button
            type="button"
            onClick={submit}
            disabled={busy}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Converting…' : 'Convert to LDP'}
          </button>
        </div>
      </div>
    </div>
  )
}
