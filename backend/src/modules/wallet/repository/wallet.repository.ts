import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  CustodialChain,
  CustodialWallet,
  CustodialWalletDocument,
} from '@database/schemas/custodial-wallet.schema';

@Injectable()
export class WalletRepository {
  constructor(
    @InjectModel(CustodialWallet.name)
    private readonly custodialWalletModel: Model<CustodialWalletDocument>,
  ) {}

  async findByUser(userId: Types.ObjectId): Promise<CustodialWalletDocument[]> {
    return this.custodialWalletModel.find({ userId }).sort({ chain: 1 }).exec();
  }

  async findByUserAndChain(
    userId: Types.ObjectId,
    chain: CustodialChain,
  ): Promise<CustodialWalletDocument | null> {
    return this.custodialWalletModel.findOne({ userId, chain }).exec();
  }

  async createCustodial(params: {
    userId: Types.ObjectId;
    chain: CustodialChain;
    address: string;
    encryptedSecret: string;
  }): Promise<CustodialWalletDocument> {
    return this.custodialWalletModel.create({
      userId: params.userId,
      chain: params.chain,
      address: params.address,
      encryptedSecret: params.encryptedSecret,
    });
  }
}
