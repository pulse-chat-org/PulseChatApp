export type AuthTokensResponse = {
  idToken?: string;
  refreshToken?: string;
};

export type AuthRefreshResponse = {
  idToken: string;
  refreshToken: string;
};

export type UserProfileResponse = {
  id: string;
  username: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  avatarUrl: string | null;
  createdAt: string;
};

export type PublicUserProfileResponse = {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  online: boolean;
  lastSeenAt: string | null;
};

export type MessageResponse = {
  id: string;
  conversationId: string;
  senderId: string;
  replyToMessageId: string | null;
  clientMessageId: string;
  messageType: (typeof MESSAGE_TYPES)[keyof typeof MESSAGE_TYPES];
  content: string | null;
  status: (typeof MESSAGE_STATUS)[keyof typeof MESSAGE_STATUS];
  version: number;
  transfer: MessageTransferSummary | null;
  recipientTransferStatus:
    | (typeof MESSAGE_TRANSFER_STATUS)[keyof typeof MESSAGE_TRANSFER_STATUS]
    | null;
  createdAt: string;
  editedAt: string | null;
  deletedAt: string | null;
  sentByCurrentUser: boolean;
};

export type MessageTransferSummary = {
  status: (typeof MESSAGE_TRANSFER_STATUS)[keyof typeof MESSAGE_TRANSFER_STATUS];
  recipientCount: number;
  deliveredCount: number;
  readCount: number;
};

export type CursorPageResponse<T> = {
  previousCursor?: string | null;
  hasPrevious?: boolean;
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type MessagePageResponse = CursorPageResponse<MessageResponse> & {
  previousCursor?: string | null;
  hasNewer?: boolean;
};

export type SearchPageResponse<T> = {
  items: T[];
  nextPage: number | null;
  hasMore: boolean;
};

export type ConversationResponse = {
  id: string;
  type: (typeof CONVERSATION_TYPES)[keyof typeof CONVERSATION_TYPES];
  title: string | null;
  otherUserId: string | null;
  otherUsername: string | null;
  otherFirstName: string | null;
  otherLastName: string | null;
  otherAvatarUrl: string | null;
  otherUserOnline: boolean;
  otherUserLastSeenAt: string | null;
  lastMessage: MessageResponse | null;
  unreadCount: number;
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ContactResponse = {
  id: string;
  contactUserId: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  alias: string | null;
  online: boolean;
  lastSeenAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ContactRelationshipResponse = {
  contact: ContactResponse | null;
};

export type ContactRecommendationResponse = {
  userId: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  online: boolean;
  lastSeenAt: string | null;
};
import type {
  CONVERSATION_TYPES,
  MESSAGE_TRANSFER_STATUS,
  MESSAGE_STATUS,
  MESSAGE_TYPES,
} from '../../constants/messages';
export type UserPresenceResponse = {
  userId: string;
  online: boolean;
  lastSeenAt: string | null;
};
