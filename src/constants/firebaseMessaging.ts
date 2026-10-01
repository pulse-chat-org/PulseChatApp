export const FIREBASE_MESSAGING_LOGS = {
  REGISTER_DEVICE_FAILED: 'Unable to register notification device',
  TOKEN_SYNC_FAILED: 'Unable to synchronize refreshed FCM token',
  INITIAL_NOTIFICATION_FAILED: 'Unable to read initial notification',
  DELIVERY_ACK_FAILED: 'Unable to acknowledge message delivery',
  INVALID_MESSAGE_PAYLOAD: 'Invalid realtime message payload',
  REALTIME_SYNC_FAILED: 'Unable to synchronize realtime message',
  PENDING_SYNC_STORAGE_FAILED: 'Unable to store pending realtime sync',
  NOTIFICATION_NAVIGATION_FAILED: 'Unable to process notification navigation',
  NOTIFICATION_DISMISS_FAILED: 'Unable to dismiss message notification',
} as const;

export const NOTIFICATION_DATA_KEYS = {
  EVENT_ID: 'eventId',
  EVENT_TYPE: 'eventType',
  AGGREGATE_ID: 'aggregateId',
  CONVERSATION_ID: 'conversationId',
  MESSAGE_ID: 'messageId',
  SENDER_ID: 'senderId',
  SENDER_NAME: 'senderName',
  SENDER_AVATAR_URL: 'senderAvatarUrl',
  USER_ID: 'userId',
  MESSAGE_TYPE: 'messageType',
  VERSION: 'version',
  HAS_SNAPSHOT: 'hasSnapshot',
  CLIENT_MESSAGE_ID: 'clientMessageId',
  REPLY_TO_MESSAGE_ID: 'replyToMessageId',
  CONTENT: 'content',
  STATUS: 'status',
  CREATED_AT: 'createdAt',
  EDITED_AT: 'editedAt',
  DELETED_AT: 'deletedAt',
} as const;

export const NOTIFICATION_DATA_VALUES = {
  TRUE: 'true',
} as const;

export const REALTIME_EVENT_CONFIG = {
  REGISTRY_KEY_SEPARATOR: ':',
} as const;

export const REALTIME_EVENT_OPERATIONS = {
  DEFAULT: 'event',
  ACKNOWLEDGE: 'acknowledge',
  QUERY_SYNC: 'query-sync',
} as const;
