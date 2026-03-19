import { UserStatus } from '@database/schemas/user.schema';

export { UserStatus };

export interface UserPublicView {
  id: string;
  email: string;
  username?: string;
  avatarUrl?: string;
  status: UserStatus;
  referralCode?: string;
}

