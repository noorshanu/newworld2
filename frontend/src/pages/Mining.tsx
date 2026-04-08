import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { API_BASE } from '../lib/apiBase'
import { useAuth } from '../context/AuthContext'
import { fetchBtcPriceUsd, fetchLdpPriceUsd } from '../lib/ldpToken'

const COPY = {
  en: {
    subtitle: 'Status · boosters · rewards',
    miningNote:
      'Mine BTC, USDC, or NWC. Convert your earnings to LDP via Bridge. Starting from 1000 BTC or 1000 USDC mined, direct withdrawal is available.',
  },
  fr: {
    subtitle: 'Statut · boosters · récompenses',
    miningNote:
      'Minez du BTC, USDC ou NWC. Convertissez vos gains en LDP via le Bridge. À partir de 1000 BTC ou 1000 USDC minés, le retrait direct est disponible.',
  },
} as const

export default function Mining() {
  const { accessToken, authFetch } = useAuth()
  const [lang, setLang] = useState<'en' | 'fr'>('en')
  const [balance, setBalance] = useState(0)
  const [tokenBalances, setTokenBalances] = useState<{ NWC: number; USDC: number; BTC: number }>({ NWC: 0, USDC: 0, BTC: 0 })
  const [ldpBalance, setLdpBalance] = useState(0)
  const [ownedTier, setOwnedTier] = useState(0)
  const [boosterBonus, setBoosterBonus] = useState(0)
  const [rankBonus, setRankBonus] = useState(0)
  const [rankTier, setRankTier] = useState<{ name: string; minMinedBalance: number } | null>(null)
  const [activeBooster, setActiveBooster] = useState<{ name: string; expiresAt: string } | null>(null)
  const [boosters, setBoosters] = useState<
    { id: string; name: string; bonusPerTap: number; cost: number; durationHours: number; isActive: boolean }[]
  >([])
  const [loading, setLoading] = useState(false)
  const [ldpPriceUsd, setLdpPriceUsd] = useState<number | null>(null)
  const [btcPriceUsd, setBtcPriceUsd] = useState<number | null>(null)

  useEffect(() => {
    if (!API_BASE || !accessToken) return
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const [res, boostersRes] = await Promise.all([
          (authFetch as any)(`${API_BASE}/mining/state`),
          (authFetch as any)(`${API_BASE}/mining/boosters`),
        ])
        const data = await res.json().catch(() => ({}))
        const boostersData = await boostersRes.json().catch(() => [])
        if (!res.ok || cancelled) return
        setBalance(Number(data.balance) || 0)
        setTokenBalances(data.tokenBalances ?? { NWC: Number(data.balance) || 0, USDC: 0, BTC: 0 })
        setLdpBalance(Number(data.ldpBalance) || 0)
        setOwnedTier(Number(data.ownedTier) || 0)
        setBoosterBonus(Number(data.boosterBonus) || 0)
        setRankBonus(Number(data.rankBonusPerTap) || 0)
        setRankTier(data.rankTier ? { name: data.rankTier.name, minMinedBalance: data.rankTier.minMinedBalance } : null)
        setActiveBooster(data.activeBooster ?? null)
        setBoosters(Array.isArray(boostersData) ? boostersData : [])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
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

  const perTap = 1 + ownedTier + rankBonus + boosterBonus

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Mining</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{COPY[lang].subtitle}</p>
        </div>
        <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`rounded-md px-2 py-1 text-xs font-semibold ${lang === 'en' ? 'bg-blue-600 text-white' : 'text-zinc-600 dark:text-zinc-300'}`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang('fr')}
            className={`rounded-md px-2 py-1 text-xs font-semibold ${lang === 'fr' ? 'bg-blue-600 text-white' : 'text-zinc-600 dark:text-zinc-300'}`}
          >
            FR
          </button>
        </div>
      </div>

      <Card title="Mining status" subtitle="Overview · open tap mode below">
        <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50/80 p-3 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          {COPY[lang].miningNote}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">Current rate</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-zinc-900 dark:text-white">+{perTap} / tap</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">Total mined</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
              {loading ? 'Loading…' : `${balance.toLocaleString()} NWC`}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">Rank (by balance)</p>
            <p className="mt-1 text-lg font-bold text-zinc-900 dark:text-white">
              {loading ? '…' : rankTier ? `${rankTier.name} (+${rankBonus})` : '—'}
            </p>
            {rankTier && (
              <p className="mt-0.5 text-xs text-zinc-500">From {rankTier.minMinedBalance.toLocaleString()} NWC mined</p>
            )}
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">LDP Price</p>
            <p className="mt-1 text-lg font-bold text-indigo-600 dark:text-indigo-400">
              {ldpPriceUsd ? `$${ldpPriceUsd.toFixed(6)}` : 'Unavailable'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">BTC Price</p>
            <p className="mt-1 text-lg font-bold text-amber-600 dark:text-amber-400">
              {btcPriceUsd ? `$${btcPriceUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : 'Unavailable'}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/mining/play"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 dark:bg-blue-500 dark:hover:bg-blue-400"
          >
            Start mining
          </Link>
          <button
            type="button"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold dark:border-zinc-700 dark:text-zinc-200"
          >
            Stop
          </button>
          <Link
            to="/bridge"
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Bridge to LDP
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-zinc-200 p-2 text-xs dark:border-zinc-700">NWC: {tokenBalances.NWC.toLocaleString()}</div>
          <div className="rounded-lg border border-zinc-200 p-2 text-xs dark:border-zinc-700">USDC: {tokenBalances.USDC.toLocaleString()}</div>
          <div className="rounded-lg border border-zinc-200 p-2 text-xs dark:border-zinc-700">BTC: {tokenBalances.BTC.toLocaleString()}</div>
          <div className="rounded-lg border border-zinc-200 p-2 text-xs dark:border-zinc-700">LDP: {ldpBalance.toLocaleString()}</div>
        </div>
      </Card>

      <Card title="Boosters" subtitle="Horizontal scroll on mobile">
        <div className="flex gap-3 overflow-x-auto pb-2">
          {boosters.filter((b) => b.isActive).map((b) => (
            <div
              key={b.id}
              className="min-w-[200px] shrink-0 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50"
            >
              <p className="font-semibold text-zinc-900 dark:text-white">{b.name}</p>
              <p className="text-sm text-blue-600 dark:text-blue-400">+{b.bonusPerTap} / tap</p>
              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                {b.cost} NWC · {b.durationHours}h
              </p>
            </div>
          ))}
        </div>
        {activeBooster && (
          <p className="mt-3 text-xs text-emerald-700 dark:text-emerald-300">
            Active: {activeBooster.name} until {new Date(activeBooster.expiresAt).toISOString().slice(0, 16).replace('T', ' ')} UTC
          </p>
        )}
      </Card>

      <Card title="Rewards history" subtitle="Recent payouts">
        <ul className="text-sm text-zinc-700 dark:text-zinc-300">
          <li className="border-b border-zinc-100 py-2 dark:border-zinc-800">Mar 22 · +42 LDP · Bonus</li>
          <li className="border-b border-zinc-100 py-2 dark:border-zinc-800">Mar 21 · +30 LDP · Base</li>
          <li className="py-2">Mar 20 · +12 LDP · Base</li>
        </ul>
      </Card>
    </div>
  )
}
