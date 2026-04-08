import React from 'react'
import { BiTransfer } from 'react-icons/bi'
import { BsChatDots } from 'react-icons/bs'
import { FiChevronRight, FiPhone, FiPlus } from 'react-icons/fi'
import { HiArrowPath, HiOutlineSquares2X2, HiOutlineUsers } from 'react-icons/hi2'
import {
  MdOutlineAccountBalanceWallet,
  MdOutlineBarChart,
  MdOutlineHistory,
  MdTrendingUp,
} from 'react-icons/md'
import { TbWorld } from 'react-icons/tb'
import { Link } from 'react-router-dom'

const QUICK_ACTIONS = [
  { label: 'Goals', Icon: FiPlus, href: '/prediction' },
  { label: 'Invest', Icon: HiArrowPath, href: '/staking' },
  { label: 'Quick transfer', Icon: MdOutlineHistory, href: '/transfer' },
  { label: 'Chats', Icon: BsChatDots, href: '/chat' },
] as const

/** Staking snapshot — dashboard summary */
const STAKING = {
  totalStaked: '$8,420.00',
  estRewards: '+$124.50',
  avgApy: '12.4%',
  activePositions: 3,
  nextUnlock: 'Jun 12, 2026',
  topAsset: 'ETH · 90d pool',
}

/** Other app areas — short copy + deep link */
const MODULE_CARDS = [
  {
    to: '/wallet',
    title: 'Wallet',
    desc: 'Custodial balances across BTC, ETH, USDT & more. Send, receive, and review history.',
    Icon: MdOutlineAccountBalanceWallet,
  },
  {
    to: '/transfer',
    title: 'Transfer',
    desc: 'Internal P2P transfers by username. Instant settlement on the ledger.',
    Icon: BiTransfer,
  },
  {
    to: '/staking',
    title: 'Staking',
    desc: 'Lock tokens for fixed durations, earn APY, and track unlocks in one place.',
    Icon: TbWorld,
  },
  {
    to: '/mining',
    title: 'Mining',
    desc: 'Start/stop mining, activate boosters, and view rewards history.',
    Icon: MdOutlineBarChart,
  },
  {
    to: '/prediction',
    title: 'Prediction',
    desc: 'Yes/No markets on price and events. Bets, timers, and leaderboards.',
    Icon: MdTrendingUp,
  },
  {
    to: '/calls',
    title: 'Calls',
    desc: 'Audio & video calls with history. Screen share ready for meetings.',
    Icon: FiPhone,
  },
  {
    to: '/groups',
    title: 'Groups',
    desc: 'Group chats with members, roles, and admin controls.',
    Icon: HiOutlineUsers,
  },
  {
    to: '/ecosystem',
    title: 'Ecosystem',
    desc: 'News, featured projects, guides, and product announcements.',
    Icon: HiOutlineSquares2X2,
  },
] as const

const TX_ROWS = [
  { initials: 'SC', name: 'Sarah Chen', time: '6 seconds ago', amount: '-$120.00', tone: 'negative' as const },
  { initials: 'MW', name: 'Marcus Webb', time: '2 hours ago', amount: '+$2,400.00', tone: 'positive' as const },
  { initials: 'S', name: 'Support', time: 'Yesterday', amount: '+$50.00', tone: 'positive' as const },
]

const CHAT_PREVIEW = [
  { name: 'Alice', preview: 'Transfer received — thanks!', badge: '3', color: 'from-violet-500 to-purple-600' },
  { name: 'Bob', preview: 'Can you confirm the stake?', badge: '10', color: 'from-blue-500 to-cyan-500' },
  { name: 'Team Alpha', preview: 'Meeting at 3pm UTC', badge: '1', color: 'from-emerald-500 to-teal-600' },
]

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Main Panel</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Overview, staking, wallet, and shortcuts to every module
        </p>
      </div>

      {/* Balance card — indigo/violet premium */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-indigo-500/25 dark:from-indigo-600 dark:via-violet-600 dark:to-purple-700 dark:shadow-indigo-900/40">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white/80">Balance Card</p>
            <p className="mt-3 text-4xl font-bold tracking-tight tabular-nums">$12,500.00</p>
            <p className="mt-2 text-sm font-medium text-emerald-200/95">+12,603.00</p>
          </div>
          <span className="rounded-full bg-white/20 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm">
            Balance
          </span>
        </div>
      </section>

      {/* Staking overview */}
      <section className="rounded-2xl border border-indigo-200/60 bg-gradient-to-br from-indigo-50/90 to-violet-50/80 p-5 shadow-sm dark:border-indigo-500/20 dark:from-indigo-950/40 dark:to-violet-950/30">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TbWorld className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden />
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Staking overview</h2>
            </div>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              Active positions & rewards — all settlements are ledger-backed.
            </p>
          </div>
          <Link
            to="/staking"
            className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Manage stakes
            <FiChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-white/60 bg-white/70 px-3 py-3 dark:border-white/10 dark:bg-zinc-900/50">
            <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Total staked
            </dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-zinc-900 dark:text-white">
              {STAKING.totalStaked}
            </dd>
          </div>
          <div className="rounded-xl border border-white/60 bg-white/70 px-3 py-3 dark:border-white/10 dark:bg-zinc-900/50">
            <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Est. rewards
            </dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {STAKING.estRewards}
            </dd>
          </div>
          <div className="rounded-xl border border-white/60 bg-white/70 px-3 py-3 dark:border-white/10 dark:bg-zinc-900/50">
            <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Avg APY
            </dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-indigo-600 dark:text-indigo-300">
              {STAKING.avgApy}
            </dd>
          </div>
          <div className="rounded-xl border border-white/60 bg-white/70 px-3 py-3 dark:border-white/10 dark:bg-zinc-900/50">
            <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Positions
            </dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-zinc-900 dark:text-white">
              {STAKING.activePositions}
            </dd>
          </div>
          <div className="rounded-xl border border-white/60 bg-white/70 px-3 py-3 dark:border-white/10 dark:bg-zinc-900/50">
            <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Next unlock
            </dt>
            <dd className="mt-1 text-sm font-semibold text-zinc-800 dark:text-zinc-200">{STAKING.nextUnlock}</dd>
          </div>
          <div className="rounded-xl border border-white/60 bg-white/70 px-3 py-3 dark:border-white/10 dark:bg-zinc-900/50">
            <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Highlight
            </dt>
            <dd className="mt-1 text-sm font-semibold text-zinc-800 dark:text-zinc-200">{STAKING.topAsset}</dd>
          </div>
        </dl>
      </section>

      {/* Quick actions — circular icon buttons */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#1a1c1e]">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Quick Actions</h2>
        <div className="mt-5 flex flex-wrap justify-between gap-4 sm:justify-start sm:gap-8">
          {QUICK_ACTIONS.map(({ label, Icon, href }) => (
            <Link
              key={label}
              to={href}
              className="group flex flex-col items-center gap-2 text-center"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-700 shadow-sm transition group-hover:border-indigo-300 group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:group-hover:border-indigo-500/40 dark:group-hover:bg-indigo-950/50 dark:group-hover:text-indigo-300">
                <Icon className="h-6 w-6" aria-hidden />
              </span>
              <span className="max-w-[80px] text-[11px] font-medium leading-tight text-zinc-600 dark:text-zinc-400">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Explore — all other pages */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#1a1c1e]">
        <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-3 dark:border-white/10">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Explore the platform</h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Wallet, transfers, mining, social, and ecosystem — tap a card to open.
            </p>
          </div>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {MODULE_CARDS.map(({ to, title, desc, Icon }) => (
            <li key={to}>
              <Link
                to={to}
                className="flex h-full flex-col rounded-xl border border-zinc-100 bg-zinc-50/80 p-4 transition hover:border-indigo-200 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-zinc-900/40 dark:hover:border-indigo-500/30 dark:hover:bg-zinc-900"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">{title}</span>
                <span className="mt-1 flex-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{desc}</span>
                <span className="mt-3 inline-flex items-center gap-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Open
                  <FiChevronRight className="h-3.5 w-3.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Bottom grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent transactions */}
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#1a1c1e]">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-white/10">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Recent Transactions</h2>
            <Link
              to="/wallet"
              className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
              aria-label="View wallet and transactions"
            >
              <FiChevronRight className="h-5 w-5" />
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-zinc-100 dark:divide-white/10">
            {TX_ROWS.map((row) => (
              <li key={row.name} className="flex items-center gap-3 py-3 first:pt-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-zinc-600 to-zinc-800 text-xs font-bold text-white dark:from-zinc-600 dark:to-zinc-700">
                  {row.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-zinc-900 dark:text-white">{row.name}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{row.time}</p>
                </div>
                <span
                  className={`shrink-0 text-sm font-semibold tabular-nums ${
                    row.tone === 'positive'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-zinc-700 dark:text-zinc-200'
                  }`}
                >
                  {row.amount}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Chats preview */}
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#1a1c1e]">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-white/10">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Chats Preview</h2>
            <Link
              to="/chat"
              className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
              aria-label="Open chat"
            >
              <FiChevronRight className="h-5 w-5" />
            </Link>
          </div>
          <ul className="mt-3 space-y-3">
            {CHAT_PREVIEW.map((c) => (
              <li
                key={c.name}
                className="flex items-center gap-3 rounded-xl border border-zinc-100 p-2 transition hover:border-zinc-200 dark:border-white/5 dark:hover:border-white/10"
              >
                <div
                  className={`h-10 w-10 shrink-0 rounded-full bg-gradient-to-br ${c.color}`}
                  role="img"
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-zinc-900 dark:text-white">{c.name}</p>
                  <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{c.preview}</p>
                </div>
                <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[10px] font-bold text-white dark:bg-indigo-500">
                  {c.badge}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
