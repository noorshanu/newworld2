import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type MiningConfigDocument = HydratedDocument<MiningConfig>;

@Schema({ timestamps: true })
export class MiningConfig {
  @Prop({
    type: {
      NWC: { type: Number, required: true, default: 1 },
      USDC: { type: Number, required: true, default: 0.0034 },
      BTC: { type: Number, required: true, default: 0.0034 },
    },
    required: true,
    default: () => ({ NWC: 1, USDC: 0.0034, BTC: 0.0034 }),
  })
  perTap!: {
    NWC: number;
    USDC: number;
    BTC: number;
  };
}

export const MiningConfigSchema = SchemaFactory.createForClass(MiningConfig);
