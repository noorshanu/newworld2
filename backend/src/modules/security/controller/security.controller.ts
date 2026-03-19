import { Controller, Get } from '@nestjs/common';
import { SecurityStatusResponseDto } from '@modules/security/dto/security.dto';

@Controller('security')
export class SecurityController {
  @Get('status')
  getStatus(): SecurityStatusResponseDto {
    return { ok: true, service: 'newworldchat-backend' };
  }
}

