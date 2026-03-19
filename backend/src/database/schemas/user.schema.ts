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

  @Prop({ type: Date, required: false })
  emailVerifiedAt?: Date;

  @Prop({ type: Boolean, required: true, default: false })
  twoFAEnabled!: boolean;

  @Prop({ type: String, required: false })
  twoFASecretEncrypted?: string;

  // createdAt is auto-managed by timestamps
}

export const UserSchema = SchemaFactory.createForClass(User);

