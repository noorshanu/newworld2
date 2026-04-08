import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ConversationDocument = HydratedDocument<Conversation>;

@Schema({ timestamps: true })
export class Conversation {
  /** Stable key from two user ids (hex strings), lexicographically sorted. */
  @Prop({ type: String, required: true, unique: true, index: true })
  pairKey!: string;

  @Prop({ type: [Types.ObjectId], ref: 'User', required: true })
  participants!: Types.ObjectId[];

  @Prop({ type: Date, required: false, index: true })
  lastMessageAt?: Date;

  @Prop({ type: String, required: false })
  lastMessagePreview?: string;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);
