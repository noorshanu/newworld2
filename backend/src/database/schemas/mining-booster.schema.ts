import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type MiningBoosterDocument = HydratedDocument<MiningBooster>;

@Schema({ timestamps: { createdAt: true, updatedAt: true } })
export class MiningBooster {
  @Prop({ type: String, required: true, trim: true, maxlength: 80 })
  name!: string;

  @Prop({ type: Number, required: true, min: 1 })
  bonusPerTap!: number;

  @Prop({ type: Number, required: true, min: 0 })
  cost!: number;

  @Prop({ type: Number, required: true, min: 1 })
  durationHours!: number;

  @Prop({ type: Boolean, required: true, default: true, index: true })
  isActive!: boolean;
}

export const MiningBoosterSchema = SchemaFactory.createForClass(MiningBooster);
