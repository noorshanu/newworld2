export function assertWalletAsset(asset: string): asset is 'USDT' | 'BTC' | 'ETH' | 'LDP' {
  return ['USDT', 'BTC', 'ETH', 'LDP'].includes(asset);
}

