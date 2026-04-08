import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum ChatRequestStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export type ChatRequestDocument = HydratedDocument<ChatRequest>;

@Schema({ timestamps: true })
export class ChatRequest {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  fromUserId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  toUserId!: Types.ObjectId;

  @Prop({
    type: String,
    enum: ChatRequestStatus,
    required: true,
    default: ChatRequestStatus.PENDING,
    index: true,
  })
  status!: ChatRequestStatus;

  @Prop({ type: Types.ObjectId, ref: 'Conversation', required: false })
  conversationId?: Types.ObjectId;
}

export const ChatRequestSchema = SchemaFactory.createForClass(ChatRequest);

ChatRequestSchema.index({ fromUserId: 1, toUserId: 1, status: 1 });
