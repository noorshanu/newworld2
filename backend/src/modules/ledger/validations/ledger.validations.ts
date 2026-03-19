export const SUPPORTED_ASSETS = ['USDT', 'BTC', 'ETH', 'LDP'] as const;

export type SupportedAsset = (typeof SUPPORTED_ASSETS)[number];

export function isSupportedAsset(asset: string): asset is SupportedAsset {
  return (SUPPORTED_ASSETS as readonly string[]).includes(asset);
}

