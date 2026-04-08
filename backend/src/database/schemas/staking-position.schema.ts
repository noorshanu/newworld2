import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type StakingPositionDocument = HydratedDocument<StakingPosition>;

@Schema({ timestamps: true })
export class StakingPosition {
  @Prop({ type: Types.ObjectId, required: true, index: true, ref: 'User' })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true, ref: 'StakingPlan' })
  planId!: Types.ObjectId;

  @Prop({ type: String, required: true, enum: ['NWC', 'USDC', 'BTC'] })
  asset!: 'NWC' | 'USDC' | 'BTC';

  @Prop({ type: Number, required: true, min: 0 })
  amount!: number;

  @Prop({ type: String, required: true, trim: true })
  walletAddress!: string;

  @Prop({ type: String, required: true, trim: true })
  txHash!: string;

  @Prop({ type: String, required: true, enum: ['PENDING', 'ACTIVE', 'REJECTED', 'UNSTAKED'], default: 'PENDING' })
  status!: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'UNSTAKED';

  @Prop({ type: Date, required: true })
  unlockAt!: Date;
}

export const StakingPositionSchema = SchemaFactory.createForClass(StakingPosition);
