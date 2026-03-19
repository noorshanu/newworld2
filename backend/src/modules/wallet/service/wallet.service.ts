import { Injectable, NotImplementedException } from '@nestjs/common';
import { WalletBalance } from '@modules/wallet/interfaces/wallet.interfaces';

@Injectable()
export class WalletService {
  async getBalance(): Promise<WalletBalance[]> {
    throw new NotImplementedException('Wallet module not implemented yet');
  }

  async getAssets(): Promise<string[]> {
    throw new NotImplementedException('Wallet module not implemented yet');
  }
}

