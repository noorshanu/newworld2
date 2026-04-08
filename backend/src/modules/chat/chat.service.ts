import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument, UserStatus } from '@database/schemas/user.schema';
import { Conversation, ConversationDocument } from '@database/schemas/conversation.schema';
import { Message, MessageDocument } from '@database/schemas/message.schema';
import {
  ChatRequest,
  ChatRequestDocument,
  ChatRequestStatus,
} from '@database/schemas/chat-request.schema';

export function pairKey(a: string, b: string): string {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

export type ChatRequestView = {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: ChatRequestStatus;
};

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Conversation.name) private readonly conversationModel: Model<ConversationDocument>,
    @InjectModel(Message.name) private readonly messageModel: Model<MessageDocument>,
    @InjectModel(ChatRequest.name) private readonly chatRequestModel: Model<ChatRequestDocument>,
  ) {}

  async getDirectory(currentUserId: string) {
    const users = await this.userModel
      .find({
        _id: { $ne: new Types.ObjectId(currentUserId) },
        status: UserStatus.ACTIVE,
      })
      .select('email displayName isAdmin username')
      .sort({ isAdmin: -1, email: 1 })
      .limit(200)
      .lean()
      .exec();

    return (users as any[]).map((u) => ({
      id: u._id.toString(),
      email: u.email,
      displayName: u.displayName || u.username || String(u.email).split('@')[0],
      isAdmin: Boolean(u.isAdmin),
    }));
  }

  async getIncomingRequests(userId: string) {
    const reqs = await this.chatRequestModel
      .find({
        toUserId: new Types.ObjectId(userId),
        status: ChatRequestStatus.PENDING,
      })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()
      .exec();

    const fromIds = (reqs as any[]).map((r) => r.fromUserId);
    if (fromIds.length === 0) return [];
    const fromUsers = await this.userModel
      .find({ _id: { $in: fromIds } })
      .select('email displayName isAdmin username')
      .lean()
      .exec();
    const fm = new Map((fromUsers as any[]).map((u) => [u._id.toString(), u]));

    return (reqs as any[]).map((r) => {
      const from = fm.get(r.fromUserId.toString());
      return {
        id: r._id.toString(),
        fromUserId: r.fromUserId.toString(),
        fromUser: {
          displayName: from?.displayName || from?.username || from?.email?.split('@')[0] || 'User',
          email: from?.email,
          isAdmin: Boolean(from?.isAdmin),
        },
        createdAt: r.createdAt,
      };
    });
  }

  async getConversations(userId: string) {
    const uid = new Types.ObjectId(userId);
    const convs = await this.conversationModel
      .find({ participants: uid })
      .sort({ lastMessageAt: -1 })
      .limit(150)
      .lean()
      .exec();

    const items = await Promise.all(
      (convs as any[]).map(async (c) => this.toConversationSummaryLean(c, userId)),
    );

    items.sort((a, b) => {
      const ad = a.peer.isAdmin ? 1 : 0;
      const bd = b.peer.isAdmin ? 1 : 0;
      if (bd !== ad) return bd - ad;
      const at = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
      const bt = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
      return bt - at;
    });
    return items;
  }

  async getMessages(conversationId: string, userId: string) {
    const conv = await this.conversationModel.findById(conversationId).lean();
    if (!conv) throw new NotFoundException('Conversation not found');
    const pid = (conv as any).participants.map((p: Types.ObjectId) => p.toString());
    if (!pid.includes(userId)) throw new ForbiddenException('Not a participant');

    const msgs = await this.messageModel
      .find({ conversationId: new Types.ObjectId(conversationId) })
      .sort({ createdAt: 1 })
      .limit(200)
      .lean()
      .exec();

    return (msgs as any[]).map((m) => ({
      id: m._id.toString(),
      conversationId: m.conversationId.toString(),
      senderId: m.senderId.toString(),
      text: m.text,
      createdAt: m.createdAt,
    }));
  }

  async findConversationById(id: string): Promise<ConversationDocument | null> {
    return this.conversationModel.findById(id);
  }

  async getUserSnippet(userId: string) {
    const u = await this.userModel
      .findById(userId)
      .select('email displayName isAdmin username')
      .lean()
      .exec();
    if (!u) {
      return { id: userId, displayName: 'User', email: '', isAdmin: false };
    }
    const x = u as any;
    return {
      id: userId,
      displayName: x.displayName || x.username || x.email?.split('@')[0] || 'User',
      email: x.email,
      isAdmin: Boolean(x.isAdmin),
    };
  }

  async toConversationSummary(
    conv: ConversationDocument | any,
    viewerId: string,
  ): Promise<{
    id: string;
    pairKey: string;
    lastMessageAt?: Date;
    lastMessagePreview: string;
    peer: {
      id: string;
      displayName: string;
      email?: string;
      isAdmin: boolean;
    };
  }> {
    return this.toConversationSummaryLean(conv, viewerId);
  }

  private async toConversationSummaryLean(conv: any, viewerId: string) {
    const peerId = conv.participants
      .map((p: Types.ObjectId) => p.toString())
      .find((id: string) => id !== viewerId)!;
    const peer = await this.userModel.findById(peerId).lean();
    const p = peer as any;
    return {
      id: conv._id.toString(),
      pairKey: conv.pairKey,
      lastMessageAt: conv.lastMessageAt,
      lastMessagePreview: conv.lastMessagePreview ?? '',
      peer: {
        id: peerId,
        displayName: p?.displayName || p?.username || p?.email?.split('@')[0] || 'User',
        email: p?.email,
        isAdmin: Boolean(p?.isAdmin),
      },
    };
  }

  async getOrCreateConversationForPair(aId: string, bId: string): Promise<ConversationDocument> {
    const pk = pairKey(aId, bId);
    const existing = await this.conversationModel.findOne({ pairKey: pk });
    if (existing) return existing;

    const oidA = new Types.ObjectId(aId);
    const oidB = new Types.ObjectId(bId);
    const participants =
      oidA.toString() < oidB.toString() ? [oidA, oidB] : [oidB, oidA];

    return this.conversationModel.create({
      pairKey: pk,
      participants,
    });
  }

  async requestChat(
    fromUserId: string,
    toUserId: string,
  ): Promise<
    | { kind: 'conversation'; conversation: Awaited<ReturnType<ChatService['toConversationSummary']>> }
    | { kind: 'request'; request: ChatRequestView }
    | { kind: 'request_pending'; request: ChatRequestView }
  > {
    if (fromUserId === toUserId) {
      throw new BadRequestException('Cannot chat with yourself');
    }
    const from = await this.userModel.findById(fromUserId);
    const to = await this.userModel.findById(toUserId);
    if (!from || !to) throw new NotFoundException('User not found');
    if (from.status !== UserStatus.ACTIVE || to.status !== UserStatus.ACTIVE) {
      throw new BadRequestException('User is not available');
    }

    const bypass = Boolean(from.isAdmin || to.isAdmin);
    const pk = pairKey(fromUserId, toUserId);
    const existingConv = await this.conversationModel.findOne({ pairKey: pk });
    if (existingConv) {
      return {
        kind: 'conversation',
        conversation: await this.toConversationSummary(existingConv, fromUserId),
      };
    }

    if (bypass) {
      const conv = await this.getOrCreateConversationForPair(fromUserId, toUserId);
      return {
        kind: 'conversation',
        conversation: await this.toConversationSummary(conv, fromUserId),
      };
    }

    const reversePending = await this.chatRequestModel.findOne({
      fromUserId: new Types.ObjectId(toUserId),
      toUserId: new Types.ObjectId(fromUserId),
      status: ChatRequestStatus.PENDING,
    });
    if (reversePending) {
      const accepted = await this.acceptRequestByDoc(reversePending, fromUserId);
      return { kind: 'conversation', conversation: accepted };
    }

    const dup = await this.chatRequestModel.findOne({
      fromUserId: new Types.ObjectId(fromUserId),
      toUserId: new Types.ObjectId(toUserId),
      status: ChatRequestStatus.PENDING,
    });
    if (dup) {
      return {
        kind: 'request_pending',
        request: this.toRequestView(dup),
      };
    }

    const created = await this.chatRequestModel.create({
      fromUserId: new Types.ObjectId(fromUserId),
      toUserId: new Types.ObjectId(toUserId),
      status: ChatRequestStatus.PENDING,
    });
    return { kind: 'request', request: this.toRequestView(created) };
  }

  private async acceptRequestByDoc(
    req: ChatRequestDocument,
    accepterUserId: string,
  ): Promise<Awaited<ReturnType<ChatService['toConversationSummary']>>> {
    if (req.toUserId.toString() !== accepterUserId) {
      throw new ForbiddenException('Only the invited user can accept');
    }
    const fromId = req.fromUserId.toString();
    const toId = req.toUserId.toString();
    const conv = await this.getOrCreateConversationForPair(fromId, toId);
    req.status = ChatRequestStatus.ACCEPTED;
    req.conversationId = conv._id as Types.ObjectId;
    await req.save();
    return this.toConversationSummary(conv, accepterUserId);
  }

  async respondToRequest(requestId: string, userId: string, accept: boolean) {
    const req = await this.chatRequestModel.findById(requestId);
    if (!req) throw new NotFoundException('Request not found');
    if (req.toUserId.toString() !== userId) {
      throw new ForbiddenException('Only the recipient can respond');
    }
    if (req.status !== ChatRequestStatus.PENDING) {
      throw new BadRequestException('Request already handled');
    }
    if (!accept) {
      req.status = ChatRequestStatus.REJECTED;
      await req.save();
      return {
        kind: 'rejected' as const,
        fromUserId: req.fromUserId.toString(),
        requestId: req._id.toString(),
      };
    }
    const conversation = await this.acceptRequestByDoc(req, userId);
    return { kind: 'accepted' as const, conversation };
  }

  async sendMessage(conversationId: string, senderId: string, text: string) {
    const trimmed = text.trim();
    if (!trimmed) throw new BadRequestException('Empty message');
    const conv = await this.conversationModel.findById(conversationId);
    if (!conv) throw new NotFoundException('Conversation not found');
    const pids = conv.participants.map((p) => p.toString());
    if (!pids.includes(senderId)) throw new ForbiddenException('Not a participant');

    const msg = await this.messageModel.create({
      conversationId: conv._id as Types.ObjectId,
      senderId: new Types.ObjectId(senderId),
      text: trimmed.slice(0, 2000),
    });
    conv.lastMessageAt = new Date();
    conv.lastMessagePreview = trimmed.slice(0, 200);
    await conv.save();

    return {
      id: (msg._id as Types.ObjectId).toString(),
      conversationId: conv._id.toString(),
      senderId,
      text: msg.text,
      createdAt: (msg as any).createdAt as Date,
    };
  }

  private toRequestView(req: ChatRequestDocument): ChatRequestView {
    return {
      id: (req._id as Types.ObjectId).toString(),
      fromUserId: req.fromUserId.toString(),
      toUserId: req.toUserId.toString(),
      status: req.status,
    };
  }

  async assertParticipant(userId: string, conversationId: string) {
    const conv = await this.conversationModel.findById(conversationId);
    if (!conv) throw new NotFoundException('Conversation not found');
    const ok = conv.participants.some((p) => p.toString() === userId);
    if (!ok) throw new ForbiddenException('Not a participant');
    return conv;
  }
}
