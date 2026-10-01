import type {
  MESSAGE_EVENT_TYPES,
  MESSAGE_STATUS,
  MESSAGE_TYPES,
} from '../../constants/messages';

export type MessageEventType =
  (typeof MESSAGE_EVENT_TYPES)[keyof typeof MESSAGE_EVENT_TYPES];

export type RealtimeMessageSnapshot = {
  clientMessageId: string;
  replyToMessageId: string | null;
  content: string | null;
  messageType: (typeof MESSAGE_TYPES)[keyof typeof MESSAGE_TYPES];
  status: (typeof MESSAGE_STATUS)[keyof typeof MESSAGE_STATUS];
  createdAt: string;
  editedAt: string | null;
  deletedAt: string | null;
};

export type MessageNotificationData = {
  eventId: string;
  eventType: MessageEventType;
  aggregateId: string;
  conversationId: string;
  messageId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string | null;
  notificationContent: string | null;
  userId: string;
  messageType: string;
  version: number;
  snapshot: RealtimeMessageSnapshot | null;
};
