import { API_BASE } from './apiBase'

/**
 * @param {(url: string, init?: RequestInit) => Promise<Response>} authFetch
 */
export async function fetchCustodialOverview(authFetch) {
  if (!API_BASE) return { ok: false, error: 'no_api' }
  const res = await authFetch(`${API_BASE}/wallet/custodial`)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return {
      ok: false,
      error: Array.isArray(data?.message) ? data.message.join(', ') : data?.message || 'Failed to load wallets',
    }
  }
  return { ok: true, data }
}

/**
 * @param {(url: string, init?: RequestInit) => Promise<Response>} authFetch
 * @param {'evm' | 'solana'} chain
 */
export async function createCustodialWallet(authFetch, chain) {
  if (!API_BASE) return { ok: false, error: 'no_api' }
  const res = await authFetch(`${API_BASE}/wallet/custodial`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ chain }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return {
      ok: false,
      error: Array.isArray(data?.message) ? data.message.join(', ') : data?.message || 'Could not create wallet',
    }
  }
  return { ok: true, data }
}
