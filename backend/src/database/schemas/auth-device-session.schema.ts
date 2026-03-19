import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AuthDeviceSessionDocument =
  HydratedDocument<AuthDeviceSession>;

@Schema({ timestamps: { createdAt: true, updatedAt: true } })
export class AuthDeviceSession {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  sessionId!: string; // `sid` embedded in JWT

  @Prop({ type: String, required: false, index: true })
  deviceId?: string;

  @Prop({ type: String, required: true, index: true })
  ip!: string;

  @Prop({ type: String, required: false })
  userAgent?: string;

  @Prop({ type: Date, required: false, index: true })
  revokedAt?: Date;

  @Prop({ type: String, required: false })
  lastJti?: string;
}

export const AuthDeviceSessionSchema =
  SchemaFactory.createForClass(AuthDeviceSession);

