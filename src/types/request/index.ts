export type AuthLoginRequest = {
  username: string;
  password: string;
};

export type AuthRegisterRequest = {
  email: string;
  password: string;
  username: string;
  firstName: string;
  lastName: string;
};

export type AuthRefreshRequest = {
  refreshToken: string;
};

export type MessageCreateRequest = {
  clientMessageId: string;
  content: string;
  messageType?: (typeof MESSAGE_TYPES)[keyof typeof MESSAGE_TYPES];
  replyToMessageId?: string;
};
import type { MESSAGE_TYPES } from '../../constants/messages';
