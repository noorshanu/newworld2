export const LDP_CONTRACT_ADDRESS = '39BuN1mWvQJXJ1nKfptuCdBErn6973NRELj8sFdPYTdg'

export async function fetchLdpPriceUsd(): Promise<number | null> {
  const url = `https://api.dexscreener.com/latest/dex/tokens/${LDP_CONTRACT_ADDRESS}`
  const res = await fetch(url)
  if (!res.ok) return null
  const data = await res.json().catch(() => null)
  const price = Number(data?.pairs?.[0]?.priceUsd ?? 0)
  if (!Number.isFinite(price) || price <= 0) return null
  return price
}

export async function fetchBtcPriceUsd(): Promise<number | null> {
  const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd')
  if (!res.ok) return null
  const data = await res.json().catch(() => null)
  const price = Number(data?.bitcoin?.usd ?? 0)
  if (!Number.isFinite(price) || price <= 0) return null
  return price
}

export async function fetchUsdcPriceUsd(): Promise<number | null> {
  const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=usd-coin&vs_currencies=usd')
  if (!res.ok) return null
  const data = await res.json().catch(() => null)
  const price = Number(data?.['usd-coin']?.usd ?? 0)
  if (!Number.isFinite(price) || price <= 0) return null
  return price
}
