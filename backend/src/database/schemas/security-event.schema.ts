import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SecurityEventDocument = HydratedDocument<SecurityEvent>;

export enum SecurityEventType {
  RATE_LIMITED = 'RATE_LIMITED',
  LOGIN_FAILED = 'LOGIN_FAILED',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
}

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class SecurityEvent {
  @Prop({ type: String, enum: SecurityEventType, index: true })
  type!: SecurityEventType;

  @Prop({ type: String, index: true, required: false })
  userId?: string;

  @Prop({ type: String, required: true })
  ip!: string;

  @Prop({ type: String, required: false })
  userAgent?: string;

  @Prop({ type: Object, required: false })
  metadata?: Record<string, unknown>;

  @Prop({ type: Date, required: false })
  createdAt?: Date;
}

export const SecurityEventSchema = SchemaFactory.createForClass(SecurityEvent);

