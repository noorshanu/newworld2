import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type StakingPlanDocument = HydratedDocument<StakingPlan>;

@Schema({ timestamps: true })
export class StakingPlan {
  @Prop({ type: String, required: true, trim: true, maxlength: 80 })
  name!: string;

  @Prop({ type: String, required: true, enum: ['NWC', 'USDC', 'BTC'] })
  asset!: 'NWC' | 'USDC' | 'BTC';

  @Prop({ type: Number, required: true, min: 1 })
  durationDays!: number;

  @Prop({ type: Number, required: true, min: 0 })
  apy!: number;

  @Prop({ type: Number, required: true, min: 0, default: 0 })
  minAmount!: number;

  @Prop({ type: Boolean, required: true, default: true })
  isActive!: boolean;
}

export const StakingPlanSchema = SchemaFactory.createForClass(StakingPlan);
