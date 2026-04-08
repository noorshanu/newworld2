import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import jwt from 'jsonwebtoken';
import { Server, Socket } from 'socket.io';
import { env } from '@common/config/env';
import type { JwtAccessPayload } from '@modules/auth/interfaces/auth.interfaces';
import { ChatService } from './chat.service';

@WebSocketGateway({
  namespace: '/chat',
  cors: { origin: true, credentials: true },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;

  constructor(private readonly chatService: ChatService) {}

  private verifyToken(token: unknown): string {
    if (typeof token !== 'string' || !token) {
      throw new Error('NO_TOKEN');
    }
    const p = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      issuer: env.JWT_ISSUER,
    }) as JwtAccessPayload;
    if (p.typ !== 'access' || !p.sub) throw new Error('invalid');
    return p.sub;
  }

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ??
        (typeof client.handshake.query?.token === 'string' ? client.handshake.query.token : undefined);
      const userId = this.verifyToken(token);
      (client.data as { userId?: string }).userId = userId;
      await client.join(`user:${userId}`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(_client: Socket) {}

  @SubscribeMessage('chat:request')
  async onRequest(@ConnectedSocket() client: Socket, @MessageBody() body: { toUserId: string }) {
    const fromUserId = (client.data as { userId: string }).userId;
    const result = await this.chatService.requestChat(fromUserId, body.toUserId);
    if (result.kind === 'conversation') {
      const conv = await this.chatService.findConversationById(result.conversation.id);
      if (conv) {
        for (const p of conv.participants.map((x) => x.toString())) {
          const summary = await this.chatService.toConversationSummary(conv, p);
          this.server.to(`user:${p}`).emit('chat:conversation:ready', { conversation: summary });
        }
      }
    } else if (result.kind === 'request') {
      const from = await this.chatService.getUserSnippet(fromUserId);
      this.server.to(`user:${body.toUserId}`).emit('chat:request:incoming', {
        request: result.request,
        fromUser: from,
      });
    }
    return result;
  }

  @SubscribeMessage('chat:respond')
  async onRespond(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { requestId: string; accept: boolean },
  ) {
    const userId = (client.data as { userId: string }).userId;
    const result = await this.chatService.respondToRequest(body.requestId, userId, body.accept);
    if (result.kind === 'accepted') {
      const conv = await this.chatService.findConversationById(result.conversation.id);
      if (conv) {
        for (const p of conv.participants.map((x) => x.toString())) {
          const summary = await this.chatService.toConversationSummary(conv, p);
          this.server.to(`user:${p}`).emit('chat:conversation:ready', { conversation: summary });
        }
      }
    } else {
      this.server.to(`user:${result.fromUserId}`).emit('chat:request:rejected', {
        requestId: result.requestId,
      });
    }
    return result;
  }

  @SubscribeMessage('chat:join')
  async onJoin(@ConnectedSocket() client: Socket, @MessageBody() body: { conversationId: string }) {
    const userId = (client.data as { userId: string }).userId;
    await this.chatService.assertParticipant(userId, body.conversationId);
    await client.join(`conv:${body.conversationId}`);
    return { ok: true };
  }

  @SubscribeMessage('message:send')
  async onMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { conversationId: string; text: string },
  ) {
    const userId = (client.data as { userId: string }).userId;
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
}
