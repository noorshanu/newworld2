import { Body, Controller, Get, Param, Patch, Req } from '@nestjs/common';
import type { Request } from 'express';
import { UpdateUserDto } from '@modules/user/dto/user.dto';
import { UserService } from '@modules/user/service/user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  getMe(@Req() _req: Request) {
    return this.userService.getMe();
  }

  @Patch('update')
  updateMe(@Body() _dto: UpdateUserDto, @Req() _req: Request) {
    return this.userService.updateMe();
  }

  @Get(':username')
  getByUsername(@Param('username') _username: string) {
    return this.userService.getByUsername();
  }
}

