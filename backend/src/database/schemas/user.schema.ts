import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  SUSPENDED = 'SUSPENDED',
  BLOCKED = 'BLOCKED',
}

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class User {
  // Mongo _id provides the `id` concept for the application.

  @Prop({
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    index: true,
  })
  email!: string;

  @Prop({ type: String, required: true })
  password!: string; // bcrypt hash

  @Prop({
    type: String,
    required: false,
    unique: true,
    sparse: true,
    trim: true,
    index: true,
  })
  username?: string;

  @Prop({
    type: String,
    required: true,
    enum: UserStatus,
    default: UserStatus.PENDING_VERIFICATION,
    index: true,
  })
  status!: UserStatus;

  @Prop({ type: String, required: false })
  referralCode?: string;

  @Prop({ type: String, required: false })
  avatarUrl?: string;

  @Prop({ type: String, required: false, trim: true })
  displayName?: string;

  @Prop({ type: Boolean, required: true, default: false, index: true })
  isAdmin!: boolean;

  @Prop({ type: Date, required: false })
  emailVerifiedAt?: Date;

  @Prop({ type: Boolean, required: true, default: false })
  twoFAEnabled!: boolean;

  @Prop({ type: String, required: false })
  twoFASecretEncrypted?: string;

  @Prop({
    type: {
      balance: { type: Number, required: true, default: 0 },
      tokenBalances: {
        type: {
          NWC: { type: Number, required: true, default: 0 },
          USDC: { type: Number, required: true, default: 0 },
          BTC: { type: Number, required: true, default: 0 },
        },
        required: true,
        default: () => ({ NWC: 0, USDC: 0, BTC: 0 }),
      },
      ldpBalance: { type: Number, required: true, default: 0 },
      tapCount: { type: Number, required: true, default: 0 },
      ownedTier: { type: Number, required: true, default: 0 },
      purchasedBoosterIds: { type: [String], required: true, default: [] },
      activeBoosterId: { type: String, required: false },
      activeBoosterExpiresAt: { type: Date, required: false },
      updatedAt: { type: Date, required: true, default: () => new Date() },
    },
    required: true,
    default: () => ({
      balance: 0,
      tokenBalances: { NWC: 0, USDC: 0, BTC: 0 },
      ldpBalance: 0,
      tapCount: 0,
      ownedTier: 0,
      purchasedBoosterIds: [],
      updatedAt: new Date(),
    }),
  })
  mining!: {
    balance: number;
    tokenBalances?: { NWC: number; USDC: number; BTC: number };
    ldpBalance?: number;
    tapCount: number;
    ownedTier: number;
    purchasedBoosterIds: string[];
    activeBoosterId?: string;
    activeBoosterExpiresAt?: Date;
    updatedAt: Date;
  };

  // createdAt is auto-managed by timestamps
}

export const UserSchema = SchemaFactory.createForClass(User);

