/**
 * Full-viewport loading state while auth session is rehydrated from storage.
 */
export default function AuthLoading() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-zinc-50 dark:bg-zinc-950">
      <div
        className="h-9 w-9 animate-spin rounded-full border-2 border-zinc-200 border-t-blue-600 dark:border-zinc-700 dark:border-t-indigo-400"
        role="status"
        aria-label="Loading"
      />
      <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Loading session…</p>
    </div>
  )
}
