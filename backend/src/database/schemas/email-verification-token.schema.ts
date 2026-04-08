import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type EmailVerificationTokenDocument =
  HydratedDocument<EmailVerificationToken>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class EmailVerificationToken {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, required: true, index: true, unique: true })
  tokenHash!: string;

  /** SHA-256 hex of the 6-digit OTP (scoped per user; not globally unique). */
  @Prop({ type: String, required: true, index: true })
  otpHash!: string;

  @Prop({ type: Date, required: true, index: true })
  expiresAt!: Date;

  @Prop({ type: Date, required: false })
  usedAt?: Date;
}

export const EmailVerificationTokenSchema =
  SchemaFactory.createForClass(EmailVerificationToken);

