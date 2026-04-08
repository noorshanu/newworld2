import { Link } from 'react-router-dom'
import { FiMoon, FiSun } from 'react-icons/fi'
import { useTheme } from '../../context/ThemeContext'

/** Inputs: soft fill, clear focus */
export const authFieldClass =
  'w-full rounded-2xl border-0 bg-zinc-100/90 px-4 py-3.5 pl-11 text-sm text-zinc-900 shadow-inner shadow-zinc-950/[0.04] ring-1 ring-zinc-900/5 placeholder:text-zinc-400 transition duration-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/80 dark:bg-zinc-800/80 dark:text-zinc-100 dark:ring-white/10 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900 dark:focus:ring-blue-400/70'

export const authLabelClass =
  'mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300'

/** Select / fields without a left icon */
export const authSelectClass =
  'w-full rounded-2xl border-0 bg-zinc-100/90 px-4 py-3.5 text-sm text-zinc-900 shadow-inner shadow-zinc-950/[0.04] ring-1 ring-zinc-900/5 transition duration-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/80 dark:bg-zinc-800/80 dark:text-zinc-100 dark:ring-white/10 dark:focus:bg-zinc-900 dark:focus:ring-blue-400/70'

export const authPrimaryButtonClass =
  'relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-blue-600 via-blue-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:from-blue-500 hover:via-blue-500 hover:to-indigo-500 hover:shadow-blue-600/30 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50 dark:from-blue-500 dark:via-indigo-600 dark:to-violet-600 dark:shadow-indigo-950/40 dark:hover:from-blue-400 dark:hover:via-indigo-500 dark:hover:to-violet-500'

/**
 * Split layout: hero (lg+) + form card.
 */
export default function AuthPageShell({ title, subtitle, children, sidePanel }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="flex min-h-dvh flex-col bg-zinc-100 dark:bg-zinc-950 lg:flex-row">
      {sidePanel ? (
        <aside className="relative hidden overflow-hidden bg-zinc-950 lg:flex lg:min-h-dvh lg:w-[42%] xl:w-[38%] lg:shrink-0">
          {sidePanel}
        </aside>
      ) : null}

      <div className="relative flex min-h-dvh flex-1 flex-col">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_-20%,rgba(59,130,246,0.06),transparent)] dark:bg-[radial-gradient(ellipse_90%_70%_at_50%_-20%,rgba(99,102,241,0.1),transparent)]"
          aria-hidden
        />

        <header className="relative z-10 flex items-center justify-between px-4 py-4 sm:px-8">
          <Link
            to="/"
            className="text-base font-bold tracking-tight text-zinc-900 transition hover:opacity-80 sm:text-lg dark:text-white"
          >
            <span className="bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text font-extrabold text-transparent dark:from-blue-400 dark:to-violet-400">
              NEW
            </span>
            WORLDCHAT
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200/90 bg-white px-3 py-2 text-xs font-medium text-zinc-600 shadow-sm transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {theme === 'dark' ? (
              <>
                <FiSun className="h-3.5 w-3.5 text-amber-400" aria-hidden />
                Light
              </>
            ) : (
              <>
                <FiMoon className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
                Dark
              </>
            )}
          </button>
        </header>

        <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-10 pt-0 sm:px-8">
          <div className="w-full max-w-[400px]">
            <div className="overflow-hidden rounded-[1.75rem] border border-zinc-200/80 bg-white shadow-xl shadow-zinc-900/8 ring-1 ring-zinc-950/4 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/50 dark:ring-white/6">
              <div className="h-1 bg-linear-to-r from-blue-500 via-indigo-500 to-violet-500" aria-hidden />
              <div className="px-6 py-8 sm:px-8 sm:py-9">
                <div className="mb-7 text-center">
                  <h1 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl dark:text-white">
                    {title}
                  </h1>
                  {subtitle ? (
                    <p className="mx-auto mt-2 max-w-[280px] text-sm leading-snug text-zinc-500 dark:text-zinc-400">
                      {subtitle}
                    </p>
                  ) : null}
                </div>
                {children}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
