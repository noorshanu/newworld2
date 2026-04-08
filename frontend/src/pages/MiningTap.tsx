import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowLeft, FiZap } from 'react-icons/fi'
import { API_BASE } from '../lib/apiBase'
import { useAuth } from '../context/AuthContext'
import { fetchBtcPriceUsd, fetchLdpPriceUsd } from '../lib/ldpToken'
const TOKENS = ['NWC', 'USDC', 'BTC'] as const
type Token = (typeof TOKENS)[number]

type FloatPop = { id: number; value: string; x: number; y: number }
type Booster = {
  id: string
  name: string
  bonusPerTap: number
  cost: number
  durationHours: number
  isActive: boolean
}

type RankTier = {
  id: string
  name: string
  minMinedBalance: number
  bonusPerTap: number
  sortOrder: number
}

function formatTokenAmount(value: number): string {
  if (!Number.isFinite(value)) return '0'
  if (Math.abs(value) >= 1) return value.toLocaleString(undefined, { maximumFractionDigits: 4 })
  return value.toLocaleString(undefined, { maximumFractionDigits: 8 })
}

function resolveRankForBalance(balance: number, tiers: RankTier[]): RankTier | null {
  const sorted = [...tiers].sort((a, b) => {
    if (b.minMinedBalance !== a.minMinedBalance) return b.minMinedBalance - a.minMinedBalance
    if (b.sortOrder !== a.sortOrder) return b.sortOrder - a.sortOrder
    return b.bonusPerTap - a.bonusPerTap
  })
  return sorted.find((t) => balance >= t.minMinedBalance) ?? null
}

export default function MiningTap() {
  const { accessToken, authFetch } = useAuth()
  const [selectedToken, setSelectedToken] = useState<Token>('NWC')
  const [tokenBalances, setTokenBalances] = useState<Record<Token, number>>({ NWC: 0, USDC: 0, BTC: 0 })
  const [ldpBalance, setLdpBalance] = useState(0)
  const [perTapConfig, setPerTapConfig] = useState<Record<Token, number>>({ NWC: 1, USDC: 0.0034, BTC: 0.0034 })
  const [tapCount, setTapCount] = useState(0)
  const [ownedTier, setOwnedTier] = useState(0)
  const [boosterBonus, setBoosterBonus] = useState(0)
  const [activeBooster, setActiveBooster] = useState<{ id: string; name: string; expiresAt: string } | null>(null)
  const [purchasedBoosterIds, setPurchasedBoosterIds] = useState<string[]>([])
  const [boosters, setBoosters] = useState<Booster[]>([])
  const [rankTiers, setRankTiers] = useState<RankTier[]>([])
  const [pops, setPops] = useState<FloatPop[]>([])
  const [nextPopId, setNextPopId] = useState(0)
  const [syncStatus, setSyncStatus] = useState<'idle' | 'loading' | 'saving' | 'saved' | 'error'>('idle')
  const [ldpPriceUsd, setLdpPriceUsd] = useState<number | null>(null)
  const [btcPriceUsd, setBtcPriceUsd] = useState<number | null>(null)
  const hydratedRef = useRef(false)
  const saveTimerRef = useRef<number | null>(null)

  const balance = tokenBalances[selectedToken] ?? 0
  const rankMatch = useMemo(() => resolveRankForBalance(tokenBalances.NWC ?? 0, rankTiers), [tokenBalances.NWC, rankTiers])
  const rankBonus = rankMatch?.bonusPerTap ?? 0
  const perTapByToken = useMemo(
    () => ({
      NWC: (perTapConfig.NWC ?? 1) + ownedTier + rankBonus + boosterBonus,
      USDC: (perTapConfig.USDC ?? 0.0034) + ownedTier + rankBonus + boosterBonus,
      BTC: (perTapConfig.BTC ?? 0.0034) + ownedTier + rankBonus + boosterBonus,
    }),
    [perTapConfig, ownedTier, rankBonus, boosterBonus],
  )
  const perTap = perTapByToken[selectedToken]

  const handleTap = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const id = nextPopId
      setNextPopId((n) => n + 1)
      setPops((prev) => [...prev.slice(-12), { id, value: `+${formatTokenAmount(perTap)}`, x, y }])
      setTimeout(() => {
        setPops((prev) => prev.filter((p) => p.id !== id))
      }, 650)
      setTokenBalances((prev) => ({ ...prev, [selectedToken]: (prev[selectedToken] ?? 0) + perTap }))
      setTapCount((t) => t + 1)
    },
    [nextPopId, perTap, selectedToken],
  )

  const buyBooster = async (boosterId: string) => {
    if (!API_BASE || !accessToken) return
    const res = await (authFetch as any)(`${API_BASE}/mining/boosters/${boosterId}/buy`, { method: 'PUT' })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return
    setTokenBalances(data.tokenBalances ?? { NWC: Number(data.balance) || 0, USDC: 0, BTC: 0 })
    setLdpBalance(Number(data.ldpBalance) || 0)
    setTapCount(Number(data.tapCount) || 0)
    setOwnedTier(Number(data.ownedTier) || 0)
    setBoosterBonus(Number(data.boosterBonus) || 0)
    setActiveBooster(data.activeBooster ?? null)
    setPurchasedBoosterIds(Array.isArray(data.purchasedBoosterIds) ? data.purchasedBoosterIds : [])
  }

  const activateBooster = async (boosterId: string) => {
    if (!API_BASE || !accessToken) return
    const res = await (authFetch as any)(`${API_BASE}/mining/boosters/${boosterId}/activate`, { method: 'PUT' })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return
    setTokenBalances(data.tokenBalances ?? { NWC: Number(data.balance) || 0, USDC: 0, BTC: 0 })
    setLdpBalance(Number(data.ldpBalance) || 0)
    setTapCount(Number(data.tapCount) || 0)
    setOwnedTier(Number(data.ownedTier) || 0)
    setBoosterBonus(Number(data.boosterBonus) || 0)
    setActiveBooster(data.activeBooster ?? null)
    setPurchasedBoosterIds(Array.isArray(data.purchasedBoosterIds) ? data.purchasedBoosterIds : [])
  }

  useEffect(() => {
    if (!API_BASE || !accessToken) return
    let cancelled = false
    ;(async () => {
      setSyncStatus('loading')
      try {
        const [res, boostersRes, ranksRes, configRes] = await Promise.all([
          (authFetch as any)(`${API_BASE}/mining/state`),
          (authFetch as any)(`${API_BASE}/mining/boosters`),
          (authFetch as any)(`${API_BASE}/mining/ranks`),
          (authFetch as any)(`${API_BASE}/mining/config`),
        ])
        const data = await res.json().catch(() => ({}))
        const boostersData = await boostersRes.json().catch(() => [])
        const ranksData = await ranksRes.json().catch(() => [])
        const configData = await configRes.json().catch(() => ({}))
        if (!res.ok) {
          if (!cancelled) setSyncStatus('error')
          return
        }
        if (!cancelled) {
          setTokenBalances(data.tokenBalances ?? { NWC: Number(data.balance) || 0, USDC: 0, BTC: 0 })
          setLdpBalance(Number(data.ldpBalance) || 0)
          setTapCount(Number(data.tapCount) || 0)
          setOwnedTier(Number(data.ownedTier) || 0)
          setBoosterBonus(Number(data.boosterBonus) || 0)
          setActiveBooster(data.activeBooster ?? null)
          setPurchasedBoosterIds(Array.isArray(data.purchasedBoosterIds) ? data.purchasedBoosterIds : [])
          setBoosters(Array.isArray(boostersData) ? boostersData : [])
          setRankTiers(Array.isArray(ranksData) ? ranksData : [])
          setPerTapConfig({
            NWC: Number(configData?.NWC ?? 1),
            USDC: Number(configData?.USDC ?? 0.0034),
            BTC: Number(configData?.BTC ?? 0.0034),
          })
          hydratedRef.current = true
          setSyncStatus('saved')
        }
      } catch {
        if (!cancelled) setSyncStatus('error')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [accessToken, authFetch])

  useEffect(() => {
    if (!API_BASE || !accessToken || !hydratedRef.current) return
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
    setSyncStatus('saving')
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        const res = await (authFetch as any)(`${API_BASE}/mining/state`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tokenBalances, ldpBalance, tapCount, ownedTier }),
        })
        if (!res.ok) {
          setSyncStatus('error')
          return
        }
        const data = await res.json().catch(() => ({}))
        if (data.tokenBalances) setTokenBalances(data.tokenBalances)
        if (typeof data.ldpBalance === 'number') setLdpBalance(data.ldpBalance)
        if (typeof data.tapCount === 'number') setTapCount(data.tapCount)
        if (typeof data.ownedTier === 'number') setOwnedTier(data.ownedTier)
        if (typeof data.boosterBonus === 'number') setBoosterBonus(data.boosterBonus)
        setActiveBooster(data.activeBooster ?? null)
        setPurchasedBoosterIds(Array.isArray(data.purchasedBoosterIds) ? data.purchasedBoosterIds : [])
        setSyncStatus('saved')
      } catch {
        setSyncStatus('error')
      }
    }, 500)
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
    }
  }, [tokenBalances, ldpBalance, tapCount, ownedTier, accessToken, authFetch])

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

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          to="/mining"
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 shadow-sm transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          <FiArrowLeft className="h-4 w-4" />
          Mining hub
        </Link>
        <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
          Tap mode
        </span>
      </div>
      {API_BASE && accessToken ? (
        <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
          Progress sync:{' '}
          {syncStatus === 'loading'
            ? 'Loading…'
            : syncStatus === 'saving'
              ? 'Saving…'
              : syncStatus === 'saved'
                ? 'Saved'
                : syncStatus === 'error'
                  ? 'Sync failed'
                  : 'Idle'}
        </p>
      ) : (
        <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
          Local mode only. Sign in with API to persist mining progress.
        </p>
      )}

      <div className="mb-4 grid grid-cols-3 gap-2">
        {TOKENS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSelectedToken(t)}
            className={`rounded-xl border px-3 py-2 text-sm font-semibold ${
              selectedToken === t
                ? 'border-blue-500 bg-blue-600 text-white'
                : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Balance</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-zinc-900 dark:text-white">
            {balance.toLocaleString()} <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">{selectedToken}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Per tap</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">+{perTap.toFixed(4)}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Taps</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-zinc-900 dark:text-white">{tapCount.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Rank</p>
          <p className="mt-1 text-sm font-bold leading-tight text-zinc-900 dark:text-white">
            {rankMatch ? `${rankMatch.name} (+${rankBonus})` : 'No rank'}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-500">By total mined balance</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Timed booster</p>
          <p className="mt-1 text-sm font-bold leading-tight text-zinc-900 dark:text-white">
            {activeBooster ? `${activeBooster.name} (+${boosterBonus})` : 'None active'}
          </p>
        </div>
      </div>

      {/* Tap zone */}
      <div className="relative flex flex-1 flex-col items-center justify-center py-6">
        <p className="mb-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Tap to mine — rank tiers (by balance), drill upgrades, and timed boosters all add to each tap.
        </p>

        <div className="relative">
          {pops.map((p) => (
            <span
              key={p.id}
              className="animate-float-pop pointer-events-none absolute z-10 text-lg font-black text-emerald-400 drop-shadow-md"
              style={{ left: p.x, top: p.y, transform: 'translate(-50%, -100%)' }}
            >
              {p.value}
            </span>
          ))}
          <button
            type="button"
            onClick={handleTap}
            className="relative flex h-56 w-56 items-center justify-center rounded-full bg-linear-to-br from-cyan-500 via-blue-600 to-indigo-700 text-white shadow-[0_0_60px_rgba(59,130,246,0.45)] ring-4 ring-blue-400/30 transition active:scale-95 active:shadow-inner md:h-64 md:w-64"
            aria-label="Tap to mine"
          >
            <span className="absolute inset-4 rounded-full bg-white/10 blur-2xl" />
            <span className="relative text-center">
              <FiZap className="mx-auto mb-2 h-12 w-12 opacity-90 md:h-14 md:w-14" />
              <span className="block text-lg font-black tracking-wide">TAP</span>
              <span className="mt-1 block text-sm font-semibold text-white/90">+{perTap.toFixed(4)} {selectedToken}</span>
            </span>
          </button>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
        <div>
          <p className="text-xs uppercase text-zinc-500">Bridge balance</p>
          <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{ldpBalance.toLocaleString()} LDP</p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {ldpPriceUsd ? `LDP: $${ldpPriceUsd.toFixed(6)}` : 'LDP price unavailable'}
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {btcPriceUsd
              ? `BTC: $${btcPriceUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
              : 'BTC price unavailable'}
          </p>
        </div>
        <Link
          to="/bridge"
          className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          Open bridge
        </Link>
      </div>

      {/* Boosters shop */}
      <div className="mt-auto border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <h2 className="mb-3 text-sm font-bold text-zinc-900 dark:text-white">Buy boosters — increase tokens per tap</h2>
        <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
          Per tap = <strong className="text-zinc-700 dark:text-zinc-300">1</strong> + drill tier + rank bonus + active timed booster.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {boosters.filter((b) => b.isActive).map((b) => {
            const purchased = purchasedBoosterIds.includes(b.id)
            const affordable = balance >= b.cost
            const isCurrent = activeBooster?.id === b.id
            return (
              <div
                key={b.id}
                className={[
                  'rounded-2xl border p-4 transition',
                  isCurrent
                    ? 'border-emerald-300 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/40'
                    : 'border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50',
                ].join(' ')}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-zinc-900 dark:text-white">{b.name}</p>
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400">+{b.bonusPerTap} NWC / tap</p>
                  </div>
                  {isCurrent && (
                    <span className="shrink-0 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">Owned</span>
                  )}
                </div>
                <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                  Cost: {b.cost.toLocaleString()} NWC · Duration: {b.durationHours}h
                </p>
                {!purchased ? (
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => buyBooster(b.id)}
                    className="mt-3 w-full rounded-xl bg-zinc-900 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-indigo-600 dark:hover:bg-indigo-500 disabled:dark:bg-zinc-800"
                  >
                    {!affordable ? 'Not enough NWC' : 'Buy booster'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => activateBooster(b.id)}
                    className="mt-3 w-full rounded-xl bg-emerald-700 py-2.5 text-xs font-bold text-white dark:bg-emerald-600"
                  >
                    {isCurrent ? 'Active now' : 'Activate'}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <style>{`
        @keyframes float-pop {
          0% { opacity: 1; transform: translate(-50%, -100%) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -180%) scale(1.1); }
        }
        .animate-float-pop {
          animation: float-pop 0.65s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
