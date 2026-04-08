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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const socket_io_1 = require("socket.io");
const env_1 = require("../../common/config/env");
const chat_service_1 = require("./chat.service");
let ChatGateway = class ChatGateway {
    constructor(chatService) {
        this.chatService = chatService;
    }
    verifyToken(token) {
        if (typeof token !== 'string' || !token) {
            throw new Error('NO_TOKEN');
        }
        const p = jsonwebtoken_1.default.verify(token, env_1.env.JWT_ACCESS_SECRET, {
            issuer: env_1.env.JWT_ISSUER,
        });
        if (p.typ !== 'access' || !p.sub)
            throw new Error('invalid');
        return p.sub;
    }
    async handleConnection(client) {
        try {
            const token = client.handshake.auth?.token ??
                (typeof client.handshake.query?.token === 'string' ? client.handshake.query.token : undefined);
            const userId = this.verifyToken(token);
            client.data.userId = userId;
            await client.join(`user:${userId}`);
        }
        catch {
            client.disconnect();
        }
    }
    handleDisconnect(_client) { }
    async onRequest(client, body) {
        const fromUserId = client.data.userId;
        const result = await this.chatService.requestChat(fromUserId, body.toUserId);
        if (result.kind === 'conversation') {
            const conv = await this.chatService.findConversationById(result.conversation.id);
            if (conv) {
                for (const p of conv.participants.map((x) => x.toString())) {
                    const summary = await this.chatService.toConversationSummary(conv, p);
                    this.server.to(`user:${p}`).emit('chat:conversation:ready', { conversation: summary });
                }
            }
        }
        else if (result.kind === 'request') {
            const from = await this.chatService.getUserSnippet(fromUserId);
            this.server.to(`user:${body.toUserId}`).emit('chat:request:incoming', {
                request: result.request,
                fromUser: from,
            });
        }
        return result;
    }
    async onRespond(client, body) {
        const userId = client.data.userId;
        const result = await this.chatService.respondToRequest(body.requestId, userId, body.accept);
        if (result.kind === 'accepted') {
            const conv = await this.chatService.findConversationById(result.conversation.id);
            if (conv) {
                for (const p of conv.participants.map((x) => x.toString())) {
                    const summary = await this.chatService.toConversationSummary(conv, p);
                    this.server.to(`user:${p}`).emit('chat:conversation:ready', { conversation: summary });
                }
            }
        }
        else {
            this.server.to(`user:${result.fromUserId}`).emit('chat:request:rejected', {
                requestId: result.requestId,
            });
        }
        return result;
    }
    async onJoin(client, body) {
        const userId = client.data.userId;
        await this.chatService.assertParticipant(userId, body.conversationId);
        await client.join(`conv:${body.conversationId}`);
        return { ok: true };
    }
    async onMessage(client, body) {
        const userId = client.data.userId;
        const msg = await this.chatService.sendMessage(body.conversationId, userId, body.text);
        this.server.to(`conv:${body.conversationId}`).emit('message:new', msg);
        const conv = await this.chatService.findConversationById(body.conversationId);
        if (conv) {
            for (const p of conv.participants.map((x) => x.toString())) {
                this.server.to(`user:${p}`).emit('chat:conversation:updated', {
                    conversationId: body.conversationId,
                });
            }
        }
        return { ok: true, message: msg };
    }
};
exports.ChatGateway = ChatGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ChatGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('chat:request'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "onRequest", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('chat:respond'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "onRespond", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('chat:join'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "onJoin", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('message:send'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "onMessage", null);
exports.ChatGateway = ChatGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        namespace: '/chat',
        cors: { origin: true, credentials: true },
    }),
    __metadata("design:paramtypes", [chat_service_1.ChatService])
], ChatGateway);
//# sourceMappingURL=chat.gateway.js.map