export type AuthTokensResponse = {
  idToken?: string;
  refreshToken?: string;
};

export type AuthRefreshResponse = {
  idToken: string;
  refreshToken: string;
};

export type MessageResponse = {
  id: string;
  conversationId: string;
  senderId: string;
  replyToMessageId: string | null;
  clientMessageId: string;
  messageType: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
  content: string | null;
  status: 'ACTIVE' | 'EDITED' | 'DELETED';
  createdAt: string;
  editedAt: string | null;
  deletedAt: string | null;
  sentByCurrentUser: boolean;
};

export type MessagePageResponse = {
  items: MessageResponse[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type ConversationResponse = {
  id: string;
  type: 'DIRECT' | 'GROUP';
  title: string | null;
  otherUserId: string | null;
  otherUsername: string | null;
  otherFirstName: string | null;
  otherLastName: string | null;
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
  alias: string | null;
  createdAt: string;
  updatedAt: string;
};
