import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RefreshTokenGrantDocument = HydratedDocument<RefreshTokenGrant>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class RefreshTokenGrant {
  @Prop({ type: String, required: true, unique: true, index: true })
  jti!: string;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, required: true })
  sid!: string;

  @Prop({ type: String, required: false })
  deviceId?: string;

  /** MongoDB TTL: documents are removed shortly after this instant. */
  @Prop({ type: Date, required: true })
  expiresAt!: Date;
}

export const RefreshTokenGrantSchema = SchemaFactory.createForClass(RefreshTokenGrant);

RefreshTokenGrantSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
