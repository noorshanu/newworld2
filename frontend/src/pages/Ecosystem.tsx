/** Dummy images — abstract / tech aesthetic (Unsplash) */
const IMG = {
  feat1:
    'https://images.unsplash.com/photo-1639322537504-6427a16b0a28?w=800&q=80&auto=format&fit=crop',
  feat2:
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80&auto=format&fit=crop',
  feat3:
    'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=800&q=80&auto=format&fit=crop',
  side1:
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900&q=80&auto=format&fit=crop',
  side2:
    'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=900&q=80&auto=format&fit=crop',
  mini1:
    'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400&q=80&auto=format&fit=crop',
  mini2:
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80&auto=format&fit=crop',
  mini3:
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18dd?w=400&q=80&auto=format&fit=crop',
}

const NEWS = [
  {
    tag: 'MARKET NEWS AND UPDATES',
    title: 'Institutional flows shift toward L2 ecosystems',
    snippet:
      'Custodial and retail platforms report renewed appetite for rollup-native assets as fee markets mature and cross-chain messaging improves.',
    source: 'ChainWire',
    time: '11 hours ago',
  },
  {
    tag: 'PRODUCT',
    title: 'NEWWORLDCHAT V3: ledger-first transfers roll out',
    snippet:
      'Every balance movement is now recorded on the internal ledger with atomic updates—setting the stage for staking, mining, and prediction markets.',
    source: 'Official',
    time: '1 day ago',
  },
  {
    tag: 'COMMUNITY',
    title: 'Validator & booster programs: what to expect',
    snippet:
      'Early participants will see phased rewards, anti-abuse guardrails, and transparent rate limits across chat and wallet actions.',
    source: 'Forum',
    time: '2 days ago',
  },
]

const FEATURED_PROJECTS = [
  { label: 'Tokenize', img: IMG.mini1 },
  { label: 'Finance', img: IMG.mini2 },
  { label: 'NFTs', img: IMG.mini3 },
]

const SIDEBAR_FEATURED = [
  {
    img: IMG.side1,
    caption: 'Orbital liquidity routes — explore cross-venue settlement in one dashboard.',
  },
  {
    img: IMG.side2,
    caption: 'Deep space analytics: monitor network health and reward curves in real time.',
  },
]

const GUIDES = [
  'How internal transfers settle on the ledger',
  'Securing your custodial wallet & sessions',
  'Staking durations, APY, and unlock mechanics',
  'Prediction markets: rules, resolution, and limits',
]

function DocIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  )
}

export default function Ecosystem() {
  return (
    <div className="eco-page">
      {/* Page title — premium typography */}
      <header className="mb-8 lg:mb-10">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white md:text-3xl">
          Ecosystem Hub
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-[#848e9c]">
          News, featured projects, and guides — curated for NEWWORLDCHAT V3.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* ——— Main column (~65%) ——— */}
        <div className="space-y-8 lg:col-span-8">
          {/* News feed */}
          <section aria-label="News and updates" className="space-y-4">
            {NEWS.map((item) => (
              <article
                key={item.title}
                className="eco-card group cursor-pointer rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md dark:border-white/6 dark:bg-[#1e2329] dark:shadow-none dark:hover:border-cyan-500/25 dark:hover:shadow-[0_8px_30px_-12px_rgba(34,211,238,0.15)]"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-[#848e9c]">
                  {item.tag}
                </p>
                <h2 className="mt-2 text-lg font-semibold leading-snug text-slate-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-[#848e9c]">
                  {item.snippet}
                </p>
                <p className="mt-4 text-xs text-slate-400 dark:text-[#5e6673]">
                  {item.source} <span className="text-slate-300 dark:text-[#3d4450]">·</span> {item.time}
                </p>
              </article>
            ))}
          </section>

          {/* Featured project — horizontal showcase */}
          <section
            aria-label="Featured projects"
            className="eco-card rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/6 dark:bg-[#1e2329] dark:shadow-none"
          >
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Featured project</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#848e9c]">Partner dApps & integrations</p>
            <div className="mt-5 flex gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {FEATURED_PROJECTS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="group flex w-36 shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 text-left transition duration-300 hover:border-blue-300 hover:shadow-md dark:border-white/6 dark:bg-[#0b0e11] dark:hover:border-cyan-500/30"
                >
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={p.img}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent opacity-80" />
                  </div>
                  <span className="px-3 py-2.5 text-center text-xs font-semibold text-slate-800 dark:text-white">
                    {p.label}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* ——— Sidebar (~35%) ——— */}
        <aside className="space-y-8 lg:col-span-4">
          <section aria-label="Featured">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Featured</h3>
            <div className="mt-4 space-y-5">
              {SIDEBAR_FEATURED.map((block, i) => (
                <article
                  key={i}
                  className="group cursor-pointer overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg dark:border-white/6 dark:bg-[#1e2329] dark:hover:border-cyan-500/25 dark:hover:shadow-[0_12px_40px_-16px_rgba(6,182,212,0.2)]"
                >
                  <div className="relative aspect-4/3 overflow-hidden">
                    <img
                      src={block.img}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-[#0b0e11] via-[#0b0e11]/20 to-transparent dark:from-[#0b0e11] dark:via-transparent" />
                  </div>
                  <p className="border-t border-slate-100 p-4 text-sm leading-relaxed text-slate-700 dark:border-white/6 dark:text-slate-200">
                    {block.caption}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section aria-label="Guides" className="eco-card rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/6 dark:bg-[#1e2329]">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Guides</h3>
            <ul className="mt-4 space-y-0 divide-y divide-slate-100 dark:divide-white/6">
              {GUIDES.map((title) => (
                <li key={title}>
                  <a
                    href="#"
                    className="flex items-start gap-3 py-3.5 transition first:pt-0 last:pb-0 hover:bg-slate-50/80 dark:hover:bg-white/3"
                    onClick={(e) => e.preventDefault()}
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 dark:border-white/8 dark:bg-[#0b0e11] dark:text-[#848e9c]">
                      <DocIcon />
                    </span>
                    <span className="text-sm font-medium leading-snug text-slate-800 dark:text-slate-100">{title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}
