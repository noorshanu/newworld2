export type WalletAsset = 'USDT' | 'BTC' | 'ETH' | 'LDP';

export interface WalletBalance {
  asset: WalletAsset;
  available: string;
  locked: string;
  total: string;
}

