export function Card({ title, subtitle, children, className = '' }) {
  return (
    <section
      className={`rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 ${className}`}
    >
      {(title || subtitle) && (
        <header className="mb-3 border-b border-zinc-100 pb-3 dark:border-zinc-800">
          {title && (
            <h2 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h2>
          )}
          {subtitle && (
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          )}
        </header>
      )}
      {children}
    </section>
  )
}
