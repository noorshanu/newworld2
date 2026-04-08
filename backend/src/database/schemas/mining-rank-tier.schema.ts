import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type MiningRankTierDocument = HydratedDocument<MiningRankTier>;

/** Global promotion tiers: users match the highest tier where mined balance >= minMinedBalance. */
@Schema({ timestamps: { createdAt: true, updatedAt: true } })
export class MiningRankTier {
  @Prop({ type: String, required: true, trim: true, maxlength: 64 })
  name!: string;

  /** Minimum total mined balance (LDP) required to earn this rank. */
  @Prop({ type: Number, required: true, min: 0, index: true })
  minMinedBalance!: number;

  /** Extra LDP per tap from this rank (additive on top of 1 + drill tier). */
  @Prop({ type: Number, required: true, min: 0 })
  bonusPerTap!: number;

  /** When two tiers share the same threshold, higher sortOrder wins. */
  @Prop({ type: Number, required: true, default: 0 })
  sortOrder!: number;

  @Prop({ type: Boolean, required: true, default: true, index: true })
  isActive!: boolean;
}

export const MiningRankTierSchema = SchemaFactory.createForClass(MiningRankTier);
