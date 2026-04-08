import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { FiCopy, FiShield, FiX } from 'react-icons/fi'
import { HiOutlineKey, HiOutlineQrCode } from 'react-icons/hi2'
import { MdOutlineHistory, MdOutlineSwapHoriz } from 'react-icons/md'
import { QRCodeSVG } from 'qrcode.react'
import { SiBitcoin, SiEthereum, SiSolana, SiTether } from 'react-icons/si'
import { Card } from '../components/ui/Card'
import { useAuth } from '../context/AuthContext'
import { API_BASE } from '../lib/apiBase'
import { createCustodialWallet, fetchCustodialOverview } from '../lib/walletApi'
import { fetchBtcPriceUsd, fetchLdpPriceUsd, fetchUsdcPriceUsd } from '../lib/ldpToken'

const NETWORKS = [
  { id: 'btc', label: 'Bitcoin', chain: 'Bitcoin' },
  { id: 'eth', label: 'Ethereum', chain: 'ERC-20' },
  { id: 'sol', label: 'Solana', chain: 'SPL' },
  { id: 'usdt-eth', label: 'USDT (Ethereum)', chain: 'ERC-20' },
] as const

/** Dummy deposit addresses per network (custodial) */
const DEPOSIT_ADDRESSES: Record<string, string> = {
  btc: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
  eth: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1',
  sol: 'DYw8jCTfwHNRJhhmFcbQvJQaV6ZwzQbNqJ9vQqYvQqYv',
  'usdt-eth': '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1',
}

const TX_ROWS = [
  { date: 'Mar 22', type: 'Withdrawal', amount: '0.05 BTC', status: 'Pending' },
  { date: 'Mar 21', type: 'Deposit', amount: '500 USDT', status: 'Confirmed' },
  { date: 'Mar 20', type: 'Swap', amount: 'ETH → USDT', status: 'Confirmed' },
]

function ModalBackdrop({
  children,
  onClose,
  title,
}: {
  children: React.ReactNode
  onClose: () => void
  title: string
}) {
  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
    >
      <button type="button" className="absolute inset-0 bg-transparent" aria-label="Close" onClick={onClose} />
      <div
        className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#1a1c1e]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-white/10">
          <h2 id="wallet-modal-title" className="text-lg font-semibold text-zinc-900 dark:text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-100 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Close"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[min(85vh,520px)] overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  )
}

export default function Wallet() {
  const { accessToken, authFetch } = useAuth()
  const [sendOpen, setSendOpen] = useState(false)
  const [receiveOpen, setReceiveOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [copyFlash, setCopyFlash] = useState(false)

  const [sendNetwork, setSendNetwork] = useState<string>(NETWORKS[1].id)
  const [sendAddress, setSendAddress] = useState('')
  const [sendAmount, setSendAmount] = useState('')

  const [receiveNetwork, setReceiveNetwork] = useState<string>(NETWORKS[1].id)

  const [custodial, setCustodial] = useState<{
    wallets: Array<{ chain: string; address: string }>
    treasury: { evm: string | null; solana: string | null }
    explanation?: string
  } | null>(null)
  const [custodialErr, setCustodialErr] = useState('')
  const [custodialLoading, setCustodialLoading] = useState(false)
  const [creatingChain, setCreatingChain] = useState<'evm' | 'solana' | null>(null)
  const [balances, setBalances] = useState<{ NWC: number; USDC: number; BTC: number; LDP: number }>({
    NWC: 0,
    USDC: 0,
    BTC: 0,
    LDP: 0,
  })
  const [prices, setPrices] = useState<{ LDP: number | null; BTC: number | null; USDC: number | null }>({
    LDP: null,
    BTC: null,
    USDC: null,
  })

  const loadCustodial = useCallback(async () => {
    if (!API_BASE || !accessToken) {
      setCustodial(null)
      return
    }
    setCustodialLoading(true)
    setCustodialErr('')
    const r = await fetchCustodialOverview(authFetch)
    setCustodialLoading(false)
    if (!r.ok) {
      if (r.error !== 'no_api') setCustodialErr(typeof r.error === 'string' ? r.error : 'Could not load wallets')
      return
    }
    setCustodial(r.data)
  }, [accessToken, authFetch])

  useEffect(() => {
    loadCustodial()
  }, [loadCustodial])

  useEffect(() => {
    if (!API_BASE || !accessToken) return
    ;(async () => {
      const res = await (authFetch as any)(`${API_BASE}/mining/state`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) return
      setBalances({
        NWC: Number(data?.tokenBalances?.NWC ?? data?.balance ?? 0),
        USDC: Number(data?.tokenBalances?.USDC ?? 0),
        BTC: Number(data?.tokenBalances?.BTC ?? 0),
        LDP: Number(data?.ldpBalance ?? 0),
      })
    })()
  }, [accessToken, authFetch])

  useEffect(() => {
    let cancelled = false
    const loadPrices = async () => {
      const [ldp, btc, usdc] = await Promise.all([
        fetchLdpPriceUsd().catch(() => null),
        fetchBtcPriceUsd().catch(() => null),
        fetchUsdcPriceUsd().catch(() => null),
      ])
      if (!cancelled) setPrices({ LDP: ldp, BTC: btc, USDC: usdc })
    }
    loadPrices()
    const t = window.setInterval(loadPrices, 30000)
    return () => {
      cancelled = true
      window.clearInterval(t)
    }
  }, [])

  const totalUsd =
    (prices.LDP ?? 0) * balances.LDP +
    (prices.BTC ?? 0) * balances.BTC +
    (prices.USDC ?? 0) * balances.USDC +
    (prices.LDP ?? 0) * balances.NWC

  const createWallet = async (chain: 'evm' | 'solana') => {
    if (!accessToken) return
    setCreatingChain(chain)
    setCustodialErr('')
    const r = await createCustodialWallet(authFetch, chain)
    setCreatingChain(null)
    if (!r.ok) {
      setCustodialErr(typeof r.error === 'string' ? r.error : 'Create failed')
      return
    }
    await loadCustodial()
  }

  const depositAddress = useMemo(() => {
    const evm = custodial?.wallets?.find((w) => w.chain === 'evm')?.address
    const sol = custodial?.wallets?.find((w) => w.chain === 'solana')?.address
    if (receiveNetwork === 'sol' && sol) return sol
    if ((receiveNetwork === 'eth' || receiveNetwork === 'usdt-eth') && evm) return evm
    return DEPOSIT_ADDRESSES[receiveNetwork] ?? DEPOSIT_ADDRESSES.eth
  }, [custodial, receiveNetwork])

  const copyAddress = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(depositAddress)
      setCopyFlash(true)
      window.setTimeout(() => setCopyFlash(false), 2000)
    } catch {
      // ignore
    }
  }, [depositAddress])

  const [twoFA, setTwoFA] = useState(false)
  const [withdrawConfirm, setWithdrawConfirm] = useState(true)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Custodial wallet</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Wallet balances and live prices (LDP / BTC / USDC)
        </p>
      </div>

      {API_BASE && accessToken ? (
        <Card
          title="Your deposit wallets"
          subtitle="Unique addresses — keys are encrypted on the server. Use only supported assets per chain."
        >
          {custodialLoading && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
          )}
          {custodialErr && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
              {custodialErr}
            </p>
          )}
          {!custodialLoading && custodial && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {!custodial.wallets?.some((w) => w.chain === 'evm') && (
                  <button
                    type="button"
                    disabled={creatingChain !== null}
                    onClick={() => createWallet('evm')}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500"
                  >
                    {creatingChain === 'evm' ? 'Creating…' : 'Create Ethereum wallet'}
                  </button>
                )}
                {!custodial.wallets?.some((w) => w.chain === 'solana') && (
                  <button
                    type="button"
                    disabled={creatingChain !== null}
                    onClick={() => createWallet('solana')}
                    className="inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-900 transition hover:bg-violet-100 disabled:opacity-50 dark:border-violet-700 dark:bg-violet-950/50 dark:text-violet-100 dark:hover:bg-violet-900/50"
                  >
                    {creatingChain === 'solana' ? 'Creating…' : 'Create Solana wallet'}
                  </button>
                )}
              </div>
              <ul className="space-y-3">
                {custodial.wallets?.map((w) => (
                  <li
                    key={w.chain}
                    className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-white/10 dark:bg-zinc-900/50"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                      {w.chain === 'evm' ? 'Ethereum (EVM)' : 'Solana'}
                    </p>
                    <p className="mt-1 break-all font-mono text-sm text-zinc-900 dark:text-zinc-100">{w.address}</p>
                  </li>
                ))}
              </ul>
              {(custodial.treasury?.evm || custodial.treasury?.solana) && (
                <div className="rounded-xl border border-amber-200/80 bg-amber-50/80 p-3 text-sm text-amber-950 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-100">
                  <p className="font-semibold">Platform treasury (settlement)</p>
                  <p className="mt-1 text-xs opacity-90">
                    Funds are periodically consolidated here—same idea as an exchange hot wallet. Sweep jobs are server-side.
                  </p>
                  {custodial.treasury.evm && (
                    <p className="mt-2 break-all font-mono text-xs">EVM: {custodial.treasury.evm}</p>
                  )}
                  {custodial.treasury.solana && (
                    <p className="mt-1 break-all font-mono text-xs">SOL: {custodial.treasury.solana}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </Card>
      ) : (
        <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-400">
          Sign in with the server (API URL configured) to create live EVM and Solana deposit wallets.
        </p>
      )}

      {/* Summary card */}
      <section className="overflow-hidden rounded-2xl border border-blue-400/30 bg-linear-to-r from-blue-700 via-blue-600 to-blue-500 p-5 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Valeur totale estimee</p>
        <p className="mt-1 text-4xl font-black tabular-nums tracking-tight">
          ${totalUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        </p>
        <p className="mt-1 text-xs text-white/80">
          ≈ {balances.LDP.toLocaleString()} LDP · 1 NWC = 1.0000 LDP
        </p>
        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-white/10 px-3 py-2 backdrop-blur-sm">
            <p className="text-[10px] font-semibold uppercase text-cyan-200">USDC</p>
            <p className="text-base font-bold tabular-nums">{balances.USDC.toLocaleString()}</p>
            <p className="text-[10px] text-white/70">
              {prices.USDC ? `+${(balances.USDC * prices.USDC).toLocaleString(undefined, { maximumFractionDigits: 2 })}$` : '...'}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2 backdrop-blur-sm">
            <p className="text-[10px] font-semibold uppercase text-amber-200">BTC</p>
            <p className="text-base font-bold tabular-nums">{balances.BTC.toLocaleString(undefined, { maximumFractionDigits: 8 })}</p>
            <p className="text-[10px] text-white/70">
              {prices.BTC ? `+${(balances.BTC * prices.BTC).toLocaleString(undefined, { maximumFractionDigits: 2 })}$` : '...'}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2 backdrop-blur-sm">
            <p className="text-[10px] font-semibold uppercase text-indigo-200">NWC</p>
            <p className="text-base font-bold tabular-nums">{balances.NWC.toLocaleString()}</p>
            <p className="text-[10px] text-white/70">
              {prices.LDP ? `+${(balances.NWC * prices.LDP).toLocaleString(undefined, { maximumFractionDigits: 2 })}$` : '...'}
            </p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-[#07142b] px-4 py-3 text-xs text-zinc-300">
        <p>
          <span className="font-bold text-blue-300">NWC</span> est convertible en <span className="font-bold text-green-300">LDP</span> via le Bridge.
        </p>
        <div className="text-right">
          <p className="text-[10px] uppercase text-zinc-500">Prix NWC</p>
          <p className="font-bold text-blue-300">
            {prices.LDP ? `$${prices.LDP.toLocaleString(undefined, { maximumFractionDigits: 6 })}` : '...'}
          </p>
        </div>
      </section>

      {/* Balances */}
      <Card title="Balances" subtitle="Total + separate asset balances with live prices">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { sym: 'NWC', bal: balances.NWC, price: prices.LDP, Icon: SiSolana, color: 'text-violet-400' },
            { sym: 'USDC', bal: balances.USDC, price: prices.USDC, Icon: SiTether, color: 'text-emerald-500' },
            { sym: 'BTC', bal: balances.BTC, price: prices.BTC, Icon: SiBitcoin, color: 'text-orange-500' },
            { sym: 'LDP', bal: balances.LDP, price: prices.LDP, Icon: SiEthereum, color: 'text-indigo-400' },
          ].map((t) => (
            <div
              key={t.sym}
              className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-white/10 dark:bg-zinc-900/50"
            >
              <div className="flex items-center gap-2">
                <t.Icon className={`h-5 w-5 ${t.color}`} aria-hidden />
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {t.sym}
                </p>
              </div>
              <p className="mt-2 text-lg font-bold tabular-nums text-zinc-900 dark:text-white">{t.bal.toLocaleString()} {t.sym}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.price ? `$${(t.bal * t.price).toLocaleString(undefined, { maximumFractionDigits: 2 })}` : 'Price unavailable'}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Actions */}
      <Card title="Actions" subtitle="Send opens a secure form · Receive shows address & QR">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSendOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Send
          </button>
          <button
            type="button"
            onClick={() => setReceiveOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <HiOutlineQrCode className="h-4 w-4" aria-hidden />
            Receive
          </button>
          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-400 opacity-70 dark:border-zinc-700"
            title="Coming soon"
          >
            <MdOutlineSwapHoriz className="h-5 w-5" aria-hidden />
            Swap
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <FiShield className="h-4 w-4" aria-hidden />
            Settings
          </button>
        </div>
      </Card>

      {/* History */}
      <Card title="Transaction history" subtitle="Date · Type · Amount · Status">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[400px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-100 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="pb-2">Date</th>
                <th className="pb-2">Type</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody className="text-zinc-700 dark:text-zinc-300">
              {TX_ROWS.map((row) => (
                <tr key={`${row.date}-${row.type}`} className="border-b border-zinc-50 dark:border-zinc-800/80">
                  <td className="py-2.5 pr-2">{row.date}</td>
                  <td className="py-2.5 pr-2">{row.type}</td>
                  <td className="py-2.5 pr-2 tabular-nums">{row.amount}</td>
                  <td className="py-2.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        row.status === 'Confirmed'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Send modal */}
      {sendOpen && (
        <ModalBackdrop title="Send crypto" onClose={() => setSendOpen(false)}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              setSendOpen(false)
              setSendAddress('')
              setSendAmount('')
            }}
          >
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Network</label>
              <select
                value={sendNetwork}
                onChange={(e) => setSendNetwork(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              >
                {NETWORKS.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label} — {n.chain}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Recipient address
              </label>
              <input
                type="text"
                value={sendAddress}
                onChange={(e) => setSendAddress(e.target.value)}
                placeholder="Paste wallet address"
                autoComplete="off"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 font-mono text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Amount</label>
              <input
                type="text"
                inputMode="decimal"
                value={sendAmount}
                onChange={(e) => setSendAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm tabular-nums text-zinc-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                Est. network fee: ~0.0005 ETH · Final amount may vary
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSendOpen(false)}
                className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-600 dark:text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500"
              >
                Review & send
              </button>
            </div>
          </form>
        </ModalBackdrop>
      )}

      {/* Receive modal */}
      {receiveOpen && (
        <ModalBackdrop title="Receive" onClose={() => setReceiveOpen(false)}>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Network</label>
              <select
                value={receiveNetwork}
                onChange={(e) => setReceiveNetwork(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              >
                {NETWORKS.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Send only {NETWORKS.find((n) => n.id === receiveNetwork)?.label ?? 'this asset'} to this address. Wrong
              network may cause loss of funds.
            </p>
            <div className="flex flex-col items-center rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-950">
              <QRCodeSVG value={depositAddress} size={180} level="M" includeMargin className="rounded-lg" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Your address</label>
              <div className="flex gap-2">
                <div className="min-w-0 flex-1 break-all rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 font-mono text-xs text-zinc-900 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200">
                  {depositAddress}
                </div>
                <button
                  type="button"
                  onClick={copyAddress}
                  className="group flex shrink-0 items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
                >
                  <FiCopy className="h-4 w-4" aria-hidden />
                  {copyFlash ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReceiveOpen(false)}
              className="w-full rounded-xl bg-zinc-900 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-zinc-900"
            >
              Done
            </button>
          </div>
        </ModalBackdrop>
      )}

      {/* Settings modal */}
      {settingsOpen && (
        <ModalBackdrop title="Wallet settings" onClose={() => setSettingsOpen(false)}>
          <div className="space-y-6">
            <section>
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
                <FiShield className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden />
                Security
              </div>
              <ul className="mt-3 space-y-3">
                <li className="flex items-center justify-between rounded-xl border border-zinc-100 px-3 py-2.5 dark:border-white/10">
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">Two-factor authentication (2FA)</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={twoFA}
                    onClick={() => setTwoFA(!twoFA)}
                    className={`relative h-7 w-12 rounded-full transition ${
                      twoFA ? 'bg-indigo-600' : 'bg-zinc-300 dark:bg-zinc-600'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
                        twoFA ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </li>
                <li className="flex items-center justify-between rounded-xl border border-zinc-100 px-3 py-2.5 dark:border-white/10">
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">Confirm withdrawals by email</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={withdrawConfirm}
                    onClick={() => setWithdrawConfirm(!withdrawConfirm)}
                    className={`relative h-7 w-12 rounded-full transition ${
                      withdrawConfirm ? 'bg-indigo-600' : 'bg-zinc-300 dark:bg-zinc-600'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
                        withdrawConfirm ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </li>
              </ul>
            </section>

            <section>
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
                <HiOutlineKey className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden />
                Backup & recovery
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                Custodial accounts use server-side recovery. For linked external wallets, export keys only from the
                official provider. Never share your backup phrase with anyone.
              </p>
              <button
                type="button"
                className="mt-3 w-full rounded-xl border border-amber-200/80 bg-amber-50 px-3 py-2 text-left text-sm font-medium text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200"
              >
                Request recovery assistance — support will verify your identity
              </button>
            </section>

            <section>
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
                <MdOutlineHistory className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden />
                Activity
              </div>
              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                Full history is listed below on this page. Export CSV will be available in a future release.
              </p>
            </section>

            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white dark:bg-indigo-500"
            >
              Close
            </button>
          </div>
        </ModalBackdrop>
      )}
    </div>
  )
}
