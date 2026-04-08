import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BiTransfer } from 'react-icons/bi'
import { FiBell, FiMenu, FiMoon, FiPhone, FiSearch, FiSun } from 'react-icons/fi'
import { HiOutlineSquares2X2, HiOutlineUsers } from 'react-icons/hi2'
import { IoChatbubbleOutline } from 'react-icons/io5'
import {
  MdOutlineAccountBalanceWallet,
  MdOutlineBarChart,
  MdOutlinePerson,
  MdOutlineSpaceDashboard,
  MdTrendingUp,
} from 'react-icons/md'
import { TbWorld } from 'react-icons/tb'
import { useAuth } from '../../context/AuthContext.jsx'
import { useTheme } from '../../context/ThemeContext'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true, Icon: MdOutlineSpaceDashboard },
  { to: '/wallet', label: 'Wallet', Icon: MdOutlineAccountBalanceWallet },
  { to: '/transfer', label: 'Transfer', Icon: BiTransfer },
  { to: '/chat', label: 'Chat', Icon: IoChatbubbleOutline },
  { to: '/calls', label: 'Calls', Icon: FiPhone },
  { to: '/groups', label: 'Groups', Icon: HiOutlineUsers },
  { to: '/mining', label: 'Mining', Icon: MdOutlineBarChart },
  { to: '/staking', label: 'Staking', Icon: TbWorld },
  { to: '/prediction', label: 'Prediction', Icon: MdTrendingUp },
  { to: '/ecosystem', label: 'Ecosystem', Icon: HiOutlineSquares2X2 },
  { to: '/profile', label: 'Profile', Icon: MdOutlinePerson },
]

const MOBILE_NAV = [
  { to: '/', label: 'Home', end: true, Icon: MdOutlineSpaceDashboard },
  { to: '/wallet', label: 'Wallet', Icon: MdOutlineAccountBalanceWallet },
  { to: '/chat', label: 'Chat', Icon: IoChatbubbleOutline },
  { to: '/staking', label: 'Stake', Icon: TbWorld },
  { to: '/ecosystem', label: 'Hub', Icon: HiOutlineSquares2X2 },
]

function sidebarLinkClass({ isActive }) {
  return [
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-blue-600 text-white shadow-sm dark:bg-indigo-600 dark:text-white'
      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
  ].join(' ')
}

export default function AppLayout() {
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const navigate = useNavigate()

  const NavList = ({ onNavigate } = {}) => (
    <nav className="flex flex-col gap-0.5 p-2">
      {NAV_ITEMS.map((item) => {
        const Icon = item.Icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={sidebarLinkClass}
            onClick={() => onNavigate?.()}
          >
            <Icon className="h-5 w-5 shrink-0 opacity-95" aria-hidden />
            <span>{item.label}</span>
          </NavLink>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-zinc-200 bg-white px-3 dark:border-zinc-800 dark:bg-zinc-950 md:pl-[17rem]">
        <button
          type="button"
          className="rounded-lg p-2 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 md:hidden"
          aria-label="Open menu"
          onClick={() => setDrawerOpen(true)}
        >
          <FiMenu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="truncate font-bold tracking-tight text-zinc-900 dark:text-white">
            <span className="text-blue-600 dark:text-blue-400">NEW</span>
            WORLDCHAT
            <span className="ml-1 text-xs font-normal text-zinc-500 dark:text-zinc-400">V3</span>
          </span>
        </div>

        <div className="hidden max-w-xs flex-1 md:flex">
          <label className="relative flex w-full items-center">
            <span className="pointer-events-none absolute left-3 text-zinc-400">
              <FiSearch className="h-4 w-4" />
            </span>
            <input
              type="search"
              placeholder="Search…"
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            aria-label="Notifications"
          >
            <FiBell className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <FiSun className="h-5 w-5" /> : <FiMoon className="h-5 w-5" />}
          </button>
          <>
            <button
              type="button"
              onClick={() => {
                logout()
                navigate('/login', { replace: true })
              }}
              className="hidden rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 sm:inline-flex"
            >
              Log out
            </button>
            <NavLink
              to="/profile"
              className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white sm:flex"
              title={user?.name}
              aria-label="Profile"
            >
              {user?.name?.charAt(0)?.toUpperCase() || '?'}
            </NavLink>
          </>
        </div>
      </header>

      {/* Desktop sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-full w-64 flex-col border-r border-zinc-200 bg-white pt-14 dark:border-zinc-800 dark:bg-[#1a1c1e] md:flex">
        <div className="border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Menu</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavList />
        </div>
        <div className="border-t border-zinc-100 p-3 dark:border-zinc-800">
          <div className="flex flex-col gap-2">
            <NavLink
              to="/profile"
              className="flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-center text-sm font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-zinc-900"
            >
              {user?.name || 'Profile'}
            </NavLink>
            <button
              type="button"
              onClick={() => {
                logout()
                navigate('/login', { replace: true })
              }}
              className="rounded-lg border border-zinc-200 px-3 py-2 text-center text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-[min(18rem,85vw)] flex-col bg-white shadow-xl dark:bg-[#1a1c1e]">
            <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-3 dark:border-zinc-800">
              <span className="font-semibold text-zinc-900 dark:text-white">Navigation</span>
              <button
                type="button"
                className="rounded-lg p-2 text-zinc-600 dark:text-zinc-400"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <NavList onNavigate={() => setDrawerOpen(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Main */}
      <main className="min-h-[calc(100dvh-3.5rem)] px-3 pb-20 pt-4 md:ml-64 md:px-6 md:pb-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-zinc-200 bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95 md:hidden">
        {MOBILE_NAV.map((item) => {
          const Icon = item.Icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold tracking-tight',
                  isActive
                    ? 'text-blue-600 dark:text-indigo-400'
                    : 'text-zinc-500 dark:text-zinc-400',
                ].join(' ')
              }
            >
              <Icon className="h-5 w-5" aria-hidden />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
