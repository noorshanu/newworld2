import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CustodialChain = 'evm' | 'solana';

export type CustodialWalletDocument = HydratedDocument<CustodialWallet>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class CustodialWallet {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  userId!: Types.ObjectId;

  /** One row per chain per user. */
  @Prop({ type: String, required: true, enum: ['evm', 'solana'] })
  chain!: CustodialChain;

  /** Public deposit address (EVM checksummed, Solana base58). */
  @Prop({ type: String, required: true })
  address!: string;

  /**
   * AES-256-GCM encrypted secret (EVM: hex private key; Solana: base64 of 64-byte secret key).
   * Never exposed via API.
   */
  @Prop({ type: String, required: true })
  encryptedSecret!: string;
}

export const CustodialWalletSchema = SchemaFactory.createForClass(CustodialWallet);

CustodialWalletSchema.index({ userId: 1, chain: 1 }, { unique: true });
