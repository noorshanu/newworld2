import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '@common/auth/jwt-auth.guard';
import { ChatService } from './chat.service';

type JwtUser = { userId: string; sid: string; jti: string };

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('directory')
  @UseGuards(JwtAuthGuard)
  directory(@Req() req: Request & { user: JwtUser }) {
    return this.chatService.getDirectory(req.user.userId);
  }

  @Get('requests/incoming')
  @UseGuards(JwtAuthGuard)
  incoming(@Req() req: Request & { user: JwtUser }) {
    return this.chatService.getIncomingRequests(req.user.userId);
  }

  @Get('conversations')
  @UseGuards(JwtAuthGuard)
  conversations(@Req() req: Request & { user: JwtUser }) {
    return this.chatService.getConversations(req.user.userId);
  }

  @Get('conversations/:id/messages')
  @UseGuards(JwtAuthGuard)
  messages(@Param('id') id: string, @Req() req: Request & { user: JwtUser }) {
    return this.chatService.getMessages(id, req.user.userId);
  }
}
