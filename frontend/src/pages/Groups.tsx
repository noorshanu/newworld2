import { Card } from '../components/ui/Card'

export default function Groups() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Groups</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Group chat + admin controls</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Groups list" className="lg:col-span-1">
          <ul className="space-y-1">
            {['Group A', 'Group B', 'Announcements'].map((g) => (
              <li key={g}>
                <button
                  type="button"
                  className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800/80"
                >
                  {g}
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Group chat" subtitle="Messages + media" className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Group A · 24 members</span>
            <button
              type="button"
              className="rounded-lg border border-zinc-200 px-2 py-1 text-xs font-medium dark:border-zinc-700 dark:text-zinc-300"
            >
              Admin ▾
            </button>
          </div>
          <div className="min-h-[180px] rounded-lg border border-zinc-100 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Group messages…</p>
          </div>
        </Card>
      </div>

      <Card title="Members & roles" subtitle="Add / remove / promote">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white dark:bg-blue-500"
          >
            Add member
          </button>
          <button
            type="button"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium dark:border-zinc-700 dark:text-zinc-200"
          >
            Remove
          </button>
          <button
            type="button"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium dark:border-zinc-700 dark:text-zinc-200"
          >
            Promote to admin
          </button>
        </div>
      </Card>
    </div>
  )
}
