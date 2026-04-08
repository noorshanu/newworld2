import React, { useMemo, useState } from 'react'
import { FiChevronDown, FiSearch, FiTrendingUp } from 'react-icons/fi'
import { SiBinance, SiBitcoin, SiEthereum, SiSolana } from 'react-icons/si'

type Category = 'all' | 'btc' | 'eth' | 'defi' | 'alt'

type PredictionItem = {
  id: string
  asset: 'BTC' | 'ETH' | 'SOL' | 'BNB'
  category: Exclude<Category, 'all'>
  question: string
  blurb: string
  currentPrice: string
  targetPrice: string
  endsIn: string
  volume: string
  /** millions USDT — for sorting */
  volumeM: number
  highlight?: boolean
}

const PREDICTIONS: PredictionItem[] = [
  {
    id: '1',
    asset: 'BTC',
    category: 'btc',
    question: 'BTC > $70k?',
    blurb: 'Resolves YES if BTC spot closes above $70,000 on the reference exchange on the settlement date.',
    currentPrice: '$67,240',
    targetPrice: '$70,000',
    endsIn: '2d 04h',
    volume: '12.4M',
    volumeM: 12.4,
  },
  {
    id: '2',
    asset: 'ETH',
    category: 'eth',
    question: 'ETH > $4k?',
    blurb: 'Tracks ETH/USD — YES if daily close exceeds $4,000 before market end.',
    currentPrice: '$3,180',
    targetPrice: '$4,000',
    endsIn: '18h 22m',
    volume: '8.1M',
    volumeM: 8.1,
    highlight: true,
  },
  {
    id: '3',
    asset: 'SOL',
    category: 'alt',
    question: 'SOL > $200?',
    blurb: 'Solana spot price oracle — settlement uses 24h TWAP.',
    currentPrice: '$142',
    targetPrice: '$200',
    endsIn: '5d 11h',
    volume: '3.2M',
    volumeM: 3.2,
  },
  {
    id: '4',
    asset: 'BNB',
    category: 'defi',
    question: 'BNB > $600?',
    blurb: 'Binance ecosystem index — see rules for oracle sources.',
    currentPrice: '$580',
    targetPrice: '$600',
    endsIn: '1d 09h',
    volume: '1.9M',
    volumeM: 1.9,
    highlight: true,
  },
  {
    id: '5',
    asset: 'BTC',
    category: 'btc',
    question: 'BTC dominance > 58%?',
    blurb: 'BTC market cap / total crypto cap on CoinGecko at resolution time.',
    currentPrice: '54.2%',
    targetPrice: '58%',
    endsIn: '3d 00h',
    volume: '900k',
    volumeM: 0.9,
  },
  {
    id: '6',
    asset: 'ETH',
    category: 'defi',
    question: 'ETH staking > 28%?',
    blurb: 'Beacon chain staking ratio from official consensus clients.',
    currentPrice: '26.1%',
    targetPrice: '28%',
    endsIn: '7d 14h',
    volume: '640k',
    volumeM: 0.64,
  },
]

const ASSET_ICON: Record<PredictionItem['asset'], React.ReactNode> = {
  BTC: <SiBitcoin className="h-6 w-6 text-orange-400" />,
  ETH: <SiEthereum className="h-6 w-6 text-indigo-400" />,
  SOL: <SiSolana className="h-6 w-6 text-violet-400" />,
  BNB: <SiBinance className="h-6 w-6 text-amber-400" />,
}

const FILTERS: { id: Category; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'btc', label: 'BTC' },
  { id: 'eth', label: 'ETH' },
  { id: 'alt', label: 'Altcoins' },
  { id: 'defi', label: 'DeFi' },
]

type SortKey = 'soon' | 'volume' | 'newest'

const LEADERBOARD = [
  { rank: 1, name: 'whale_1', vol: '201m', icon: 'btc' as const },
  { rank: 2, name: 'alpha_eth', vol: '164m', icon: 'eth' as const },
  { rank: 3, name: 'sol_max', vol: '98m', icon: 'sol' as const },
  { rank: 4, name: 'defi_dan', vol: '72m', icon: 'bnb' as const },
  { rank: 5, name: 'you', vol: '—', icon: 'eth' as const },
]

export default function Prediction() {
  const [category, setCategory] = useState<Category>('all')
  const [sort, setSort] = useState<SortKey>('soon')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    let list = [...PREDICTIONS]
    if (category !== 'all') list = list.filter((p) => p.category === category)
    const q = query.trim().toLowerCase()
    if (q) list = list.filter((p) => p.question.toLowerCase().includes(q) || p.asset.toLowerCase().includes(q))
    if (sort === 'volume') list.sort((a, b) => b.volumeM - a.volumeM)
    if (sort === 'newest') list = [...list].reverse()
    return list
  }, [category, sort, query])

  const featured = PREDICTIONS.find((p) => p.asset === 'ETH' && p.question.includes('4k')) ?? PREDICTIONS[1]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Crypto predictions</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Active markets
            </span>
            <span className="hidden sm:inline">· Bet YES/NO with USDT</span>
          </p>
        </div>
        <button
          type="button"
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-900/30 transition hover:bg-violet-500 dark:bg-violet-600 dark:hover:bg-violet-500"
        >
          Active predictions
        </button>
      </div>

      {/* User stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Your stake (USDT)', value: '2,450', sub: 'Across open positions' },
          { label: 'Total won', value: '+420', sub: 'All-time settled' },
          { label: 'PnL (30d)', value: '+18.2%', sub: 'vs. starting bankroll' },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1a1c1e]"
          >
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{s.label}</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-zinc-900 dark:text-white">{s.value}</p>
            <p className="mt-0.5 text-[11px] text-zinc-400 dark:text-zinc-500">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Search + filters + sort */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative max-w-md flex-1">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search markets, e.g. BTC, ETH…"
            className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Sort</span>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="appearance-none rounded-xl border border-zinc-200 bg-white py-2 pl-3 pr-9 text-sm font-medium text-zinc-800 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="soon">Ending soonest</option>
              <option value="volume">Highest volume</option>
              <option value="newest">Newest</option>
            </select>
            <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setCategory(f.id)}
            className={[
              'rounded-full px-4 py-1.5 text-xs font-semibold transition',
              category === f.id
                ? 'bg-violet-600 text-white shadow-md dark:bg-violet-600'
                : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800',
            ].join(' ')}
          >
            {f.label}
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-zinc-400 dark:text-zinc-500">
        {filtered.length} market{filtered.length !== 1 ? 's' : ''} · reference time 01 NOV · 1:07 PM (demo)
      </p>

      <div className="grid gap-6 lg:grid-cols-[1fr_min(100%,320px)] xl:gap-8">
        {/* Main grid */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <article
              key={p.id}
              className="relative flex flex-col rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1a1c1e]"
            >
              {p.highlight && (
                <span
                  className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                  title="Hot market"
                />
              )}
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-900">
                  {ASSET_ICON[p.asset]}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-zinc-900 dark:text-white">{p.question}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{p.blurb}</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-zinc-50 px-3 py-2 text-xs dark:bg-zinc-950/80">
                <div>
                  <span className="text-zinc-500 dark:text-zinc-500">Current</span>
                  <p className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">{p.currentPrice}</p>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-500">Target</span>
                  <p className="font-mono font-semibold text-violet-600 dark:text-violet-400">{p.targetPrice}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-500">
                <span className="flex items-center gap-1">
                  <FiTrendingUp className="h-3.5 w-3.5" />
                  Vol {p.volume}
                </span>
                <span>Ends {p.endsIn}</span>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  Yes
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-500 dark:bg-red-600 dark:hover:bg-red-500"
                >
                  No
                </button>
              </div>
              <label className="mt-3 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Stake (USDT)
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-sm tabular-nums text-zinc-900 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                />
              </label>
            </article>
          ))}
        </div>

        {/* Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1a1c1e]">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 dark:bg-indigo-500/20">
                <SiEthereum className="h-8 w-8 text-indigo-400" />
              </div>
              <div>
                <p className="font-semibold text-zinc-900 dark:text-white">{featured.question}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Featured · high liquidity</p>
              </div>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400" />
            </div>
            <p className="mt-3 text-xs font-medium text-zinc-500 dark:text-zinc-400">Countdown</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-zinc-900 dark:text-white">
              {featured.endsIn}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">Resolves at oracle snapshot · not financial advice</p>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1a1c1e]">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Leaderboard</h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">By 30d volume</p>
            <ul className="mt-4 space-y-2">
              {LEADERBOARD.map((row) => (
                <li
                  key={row.rank}
                  className={[
                    'flex items-center gap-3 rounded-xl px-2 py-2',
                    row.rank === 1 ? 'bg-violet-500/10 dark:bg-violet-500/15' : '',
                  ].join(' ')}
                >
                  <span className="w-5 text-center text-xs font-bold text-zinc-400">{row.rank}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                    {row.icon === 'btc' && <SiBitcoin className="h-5 w-5 text-orange-400" />}
                    {row.icon === 'eth' && <SiEthereum className="h-5 w-5 text-indigo-400" />}
                    {row.icon === 'sol' && <SiSolana className="h-5 w-5 text-violet-400" />}
                    {row.icon === 'bnb' && <SiBinance className="h-5 w-5 text-amber-400" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">{row.name}</p>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-zinc-600 dark:text-zinc-300">{row.vol}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {filtered.length === 0 && (
        <p className="rounded-2xl border border-dashed border-zinc-300 py-12 text-center text-sm text-zinc-500 dark:border-white/20 dark:text-zinc-400">
          No markets match your filters. Try &quot;All&quot; or clear search.
        </p>
      )}
    </div>
  )
}
