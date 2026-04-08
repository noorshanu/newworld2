/**
 * Left column (desktop): short headline + a few perks.
 */
export default function AuthSidePanel({ headline, bullets = [] }) {
  return (
    <div className="relative flex h-full min-h-[280px] flex-col justify-between overflow-hidden px-10 py-12 lg:px-12 lg:py-14">
      <div
        className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-blue-500/20 blur-[88px] dark:bg-indigo-500/25"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-12 h-72 w-72 rounded-full bg-violet-500/12 blur-[80px] dark:bg-fuchsia-500/18"
        aria-hidden
      />

      <div className="relative">
        <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white lg:text-[2rem] lg:leading-tight">
          {headline}
        </h2>
        {bullets.length > 0 && (
          <ul className="mt-8 space-y-3">
            {bullets.map((text) => (
              <li key={text} className="flex items-center gap-2.5 text-sm text-zinc-400">
                <span
                  className="flex h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400/90"
                  aria-hidden
                />
                {text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
