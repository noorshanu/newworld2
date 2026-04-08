import { Card } from '../components/ui/Card'

export default function Transfer() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Internal transfer</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Send to user by username or ID</p>
      </div>

      <div className="mx-auto max-w-lg">
        <Card title="Send to user" subtitle="Username / internal ID">
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Recipient
              </label>
              <input
                type="text"
                placeholder="@username or user ID"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Amount
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm tabular-nums text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Token
                </label>
                <select className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100">
                  <option>USDT</option>
                  <option>BTC</option>
                  <option>ETH</option>
                  <option>LDP</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Note (optional)
              </label>
              <input
                type="text"
                placeholder="Add a memo"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
            >
              Send
            </button>
          </form>
        </Card>
      </div>

      <Card title="Recent internal transfers" subtitle="Last 10">
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {['→ @alice · 50 USDT', '→ @bob · 0.01 ETH', '→ @team · 100 LDP'].map((line, i) => (
            <li key={i} className="py-2 text-sm text-zinc-700 dark:text-zinc-300">
              {line}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
