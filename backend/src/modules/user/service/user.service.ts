import { Injectable, NotImplementedException } from '@nestjs/common';
import { UserPublicView } from '@modules/user/interfaces/user.interfaces';

@Injectable()
export class UserService {
  async getMe(): Promise<UserPublicView> {
    throw new NotImplementedException('User module not implemented yet');
  }

  async updateMe(): Promise<UserPublicView> {
    throw new NotImplementedException('User module not implemented yet');
  }

  async getByUsername(): Promise<UserPublicView> {
    throw new NotImplementedException('User module not implemented yet');
  }
}

