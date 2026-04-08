"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
exports.pairKey = pairKey;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("../../database/schemas/user.schema");
const conversation_schema_1 = require("../../database/schemas/conversation.schema");
const message_schema_1 = require("../../database/schemas/message.schema");
const chat_request_schema_1 = require("../../database/schemas/chat-request.schema");
function pairKey(a, b) {
    return a < b ? `${a}:${b}` : `${b}:${a}`;
}
let ChatService = class ChatService {
    constructor(userModel, conversationModel, messageModel, chatRequestModel) {
        this.userModel = userModel;
        this.conversationModel = conversationModel;
        this.messageModel = messageModel;
        this.chatRequestModel = chatRequestModel;
    }
    async getDirectory(currentUserId) {
        const users = await this.userModel
            .find({
            _id: { $ne: new mongoose_2.Types.ObjectId(currentUserId) },
            status: user_schema_1.UserStatus.ACTIVE,
        })
            .select('email displayName isAdmin username')
            .sort({ isAdmin: -1, email: 1 })
            .limit(200)
            .lean()
            .exec();
        return users.map((u) => ({
            id: u._id.toString(),
            email: u.email,
            displayName: u.displayName || u.username || String(u.email).split('@')[0],
            isAdmin: Boolean(u.isAdmin),
        }));
    }
    async getIncomingRequests(userId) {
        const reqs = await this.chatRequestModel
            .find({
            toUserId: new mongoose_2.Types.ObjectId(userId),
            status: chat_request_schema_1.ChatRequestStatus.PENDING,
        })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean()
            .exec();
        const fromIds = reqs.map((r) => r.fromUserId);
        if (fromIds.length === 0)
            return [];
        const fromUsers = await this.userModel
            .find({ _id: { $in: fromIds } })
            .select('email displayName isAdmin username')
            .lean()
            .exec();
        const fm = new Map(fromUsers.map((u) => [u._id.toString(), u]));
        return reqs.map((r) => {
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
    async getConversations(userId) {
        const uid = new mongoose_2.Types.ObjectId(userId);
        const convs = await this.conversationModel
            .find({ participants: uid })
            .sort({ lastMessageAt: -1 })
            .limit(150)
            .lean()
            .exec();
        const items = await Promise.all(convs.map(async (c) => this.toConversationSummaryLean(c, userId)));
        items.sort((a, b) => {
            const ad = a.peer.isAdmin ? 1 : 0;
            const bd = b.peer.isAdmin ? 1 : 0;
            if (bd !== ad)
                return bd - ad;
            const at = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
            const bt = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
            return bt - at;
        });
        return items;
    }
    async getMessages(conversationId, userId) {
        const conv = await this.conversationModel.findById(conversationId).lean();
        if (!conv)
            throw new common_1.NotFoundException('Conversation not found');
        const pid = conv.participants.map((p) => p.toString());
        if (!pid.includes(userId))
            throw new common_1.ForbiddenException('Not a participant');
        const msgs = await this.messageModel
            .find({ conversationId: new mongoose_2.Types.ObjectId(conversationId) })
            .sort({ createdAt: 1 })
            .limit(200)
            .lean()
            .exec();
        return msgs.map((m) => ({
            id: m._id.toString(),
            conversationId: m.conversationId.toString(),
            senderId: m.senderId.toString(),
            text: m.text,
            createdAt: m.createdAt,
        }));
    }
    async findConversationById(id) {
        return this.conversationModel.findById(id);
    }
    async getUserSnippet(userId) {
        const u = await this.userModel
            .findById(userId)
            .select('email displayName isAdmin username')
            .lean()
            .exec();
        if (!u) {
            return { id: userId, displayName: 'User', email: '', isAdmin: false };
        }
        const x = u;
        return {
            id: userId,
            displayName: x.displayName || x.username || x.email?.split('@')[0] || 'User',
            email: x.email,
            isAdmin: Boolean(x.isAdmin),
        };
    }
    async toConversationSummary(conv, viewerId) {
        return this.toConversationSummaryLean(conv, viewerId);
    }
    async toConversationSummaryLean(conv, viewerId) {
        const peerId = conv.participants
            .map((p) => p.toString())
            .find((id) => id !== viewerId);
        const peer = await this.userModel.findById(peerId).lean();
        const p = peer;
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
    async getOrCreateConversationForPair(aId, bId) {
        const pk = pairKey(aId, bId);
        const existing = await this.conversationModel.findOne({ pairKey: pk });
        if (existing)
            return existing;
        const oidA = new mongoose_2.Types.ObjectId(aId);
        const oidB = new mongoose_2.Types.ObjectId(bId);
        const participants = oidA.toString() < oidB.toString() ? [oidA, oidB] : [oidB, oidA];
        return this.conversationModel.create({
            pairKey: pk,
            participants,
        });
    }
    async requestChat(fromUserId, toUserId) {
        if (fromUserId === toUserId) {
            throw new common_1.BadRequestException('Cannot chat with yourself');
        }
        const from = await this.userModel.findById(fromUserId);
        const to = await this.userModel.findById(toUserId);
        if (!from || !to)
            throw new common_1.NotFoundException('User not found');
        if (from.status !== user_schema_1.UserStatus.ACTIVE || to.status !== user_schema_1.UserStatus.ACTIVE) {
            throw new common_1.BadRequestException('User is not available');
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
            fromUserId: new mongoose_2.Types.ObjectId(toUserId),
            toUserId: new mongoose_2.Types.ObjectId(fromUserId),
            status: chat_request_schema_1.ChatRequestStatus.PENDING,
        });
        if (reversePending) {
            const accepted = await this.acceptRequestByDoc(reversePending, fromUserId);
            return { kind: 'conversation', conversation: accepted };
        }
        const dup = await this.chatRequestModel.findOne({
            fromUserId: new mongoose_2.Types.ObjectId(fromUserId),
            toUserId: new mongoose_2.Types.ObjectId(toUserId),
            status: chat_request_schema_1.ChatRequestStatus.PENDING,
        });
        if (dup) {
            return {
                kind: 'request_pending',
                request: this.toRequestView(dup),
            };
        }
        const created = await this.chatRequestModel.create({
            fromUserId: new mongoose_2.Types.ObjectId(fromUserId),
            toUserId: new mongoose_2.Types.ObjectId(toUserId),
            status: chat_request_schema_1.ChatRequestStatus.PENDING,
        });
        return { kind: 'request', request: this.toRequestView(created) };
    }
    async acceptRequestByDoc(req, accepterUserId) {
        if (req.toUserId.toString() !== accepterUserId) {
            throw new common_1.ForbiddenException('Only the invited user can accept');
        }
        const fromId = req.fromUserId.toString();
        const toId = req.toUserId.toString();
        const conv = await this.getOrCreateConversationForPair(fromId, toId);
        req.status = chat_request_schema_1.ChatRequestStatus.ACCEPTED;
        req.conversationId = conv._id;
        await req.save();
        return this.toConversationSummary(conv, accepterUserId);
    }
    async respondToRequest(requestId, userId, accept) {
        const req = await this.chatRequestModel.findById(requestId);
        if (!req)
            throw new common_1.NotFoundException('Request not found');
        if (req.toUserId.toString() !== userId) {
            throw new common_1.ForbiddenException('Only the recipient can respond');
        }
        if (req.status !== chat_request_schema_1.ChatRequestStatus.PENDING) {
            throw new common_1.BadRequestException('Request already handled');
        }
        if (!accept) {
            req.status = chat_request_schema_1.ChatRequestStatus.REJECTED;
            await req.save();
            return {
                kind: 'rejected',
                fromUserId: req.fromUserId.toString(),
                requestId: req._id.toString(),
            };
        }
        const conversation = await this.acceptRequestByDoc(req, userId);
        return { kind: 'accepted', conversation };
    }
    async sendMessage(conversationId, senderId, text) {
        const trimmed = text.trim();
        if (!trimmed)
            throw new common_1.BadRequestException('Empty message');
        const conv = await this.conversationModel.findById(conversationId);
        if (!conv)
            throw new common_1.NotFoundException('Conversation not found');
        const pids = conv.participants.map((p) => p.toString());
        if (!pids.includes(senderId))
            throw new common_1.ForbiddenException('Not a participant');
        const msg = await this.messageModel.create({
            conversationId: conv._id,
            senderId: new mongoose_2.Types.ObjectId(senderId),
            text: trimmed.slice(0, 2000),
        });
        conv.lastMessageAt = new Date();
        conv.lastMessagePreview = trimmed.slice(0, 200);
        await conv.save();
        return {
            id: msg._id.toString(),
            conversationId: conv._id.toString(),
            senderId,
            text: msg.text,
            createdAt: msg.createdAt,
        };
    }
    toRequestView(req) {
        return {
            id: req._id.toString(),
            fromUserId: req.fromUserId.toString(),
            toUserId: req.toUserId.toString(),
            status: req.status,
        };
    }
    async assertParticipant(userId, conversationId) {
        const conv = await this.conversationModel.findById(conversationId);
        if (!conv)
            throw new common_1.NotFoundException('Conversation not found');
        const ok = conv.participants.some((p) => p.toString() === userId);
        if (!ok)
            throw new common_1.ForbiddenException('Not a participant');
        return conv;
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(conversation_schema_1.Conversation.name)),
    __param(2, (0, mongoose_1.InjectModel)(message_schema_1.Message.name)),
    __param(3, (0, mongoose_1.InjectModel)(chat_request_schema_1.ChatRequest.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], ChatService);
//# sourceMappingURL=chat.service.js.map