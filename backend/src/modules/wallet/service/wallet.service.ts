import { ConflictException, Injectable } from '@nestjs/common';
import { Wallet, getAddress } from 'ethers';
import { Keypair } from '@solana/web3.js';
import { Types } from 'mongoose';
import { env } from '@common/config/env';
import { CustodialChain } from '@database/schemas/custodial-wallet.schema';
import { WalletRepository } from '@modules/wallet/repository/wallet.repository';
import { encryptWalletSecret } from '@modules/wallet/utils/wallet-crypto.utils';
import { WalletBalance } from '@modules/wallet/interfaces/wallet.interfaces';

@Injectable()
export class WalletService {
  constructor(private readonly walletRepository: WalletRepository) {}

  async getBalance(): Promise<WalletBalance[]> {
    return [];
  }

  async getAssets(): Promise<string[]> {
    return [];
  }

  getTreasuryPublic() {
    return {
      evm: env.TREASURY_EVM_ADDRESS ?? null,
      solana: env.TREASURY_SOL_ADDRESS ?? null,
    };
  }

  async listCustodial(userId: string) {
    const rows = await this.walletRepository.findByUser(new Types.ObjectId(userId));
    return rows.map((r) => ({
      chain: r.chain,
      address: r.address,
      createdAt: (r as { createdAt?: Date }).createdAt?.toISOString?.() ?? undefined,
    }));
  }

  async createCustodial(userId: string, chain: CustodialChain) {
    const uid = new Types.ObjectId(userId);
    const existing = await this.walletRepository.findByUserAndChain(uid, chain);
    if (existing) {
      throw new ConflictException(`You already have a ${chain.toUpperCase()} deposit wallet.`);
    }

    let address: string;
    let secretPlain: string;

    if (chain === 'evm') {
      const w = Wallet.createRandom();
      address = getAddress(w.address);
      secretPlain = w.privateKey;
    } else {
      const kp = Keypair.generate();
      address = kp.publicKey.toBase58();
      secretPlain = Buffer.from(kp.secretKey).toString('base64');
    }

    const encryptedSecret = encryptWalletSecret(secretPlain);

    const doc = await this.walletRepository.createCustodial({
      userId: uid,
      chain,
      address,
      encryptedSecret,
    });

    return {
      chain: doc.chain,
      address: doc.address,
      createdAt: (doc as { createdAt?: Date }).createdAt?.toISOString?.(),
    };
  }
}
