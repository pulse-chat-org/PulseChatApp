import type { RemoteMessage } from '@react-native-firebase/messaging';
import {
  NOTIFICATION_DATA_KEYS,
  NOTIFICATION_DATA_VALUES,
} from '../../constants/firebaseMessaging';
import {
  MESSAGE_EVENT_TYPES,
  MESSAGE_STATUS,
  MESSAGE_TYPES,
} from '../../constants/messages';
import type {
  MessageEventType,
  MessageNotificationData,
  RealtimeMessageSnapshot,
} from '../../types/notification';

const MESSAGE_EVENT_TYPE_VALUES = Object.values(
  MESSAGE_EVENT_TYPES,
) as MessageEventType[];
const MESSAGE_TYPE_VALUES = Object.values(MESSAGE_TYPES);
const MESSAGE_STATUS_VALUES = Object.values(MESSAGE_STATUS);

function isMessageEventType(value: unknown): value is MessageEventType {
  return (
    typeof value === 'string' &&
    MESSAGE_EVENT_TYPE_VALUES.includes(value as MessageEventType)
  );
}

function isRequiredString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function optionalString(value: unknown): string | null {
  return isRequiredString(value) ? value : null;
}

function parseSnapshot(
  data: NonNullable<RemoteMessage['data']>,
): RealtimeMessageSnapshot | null {
  if (
    data[NOTIFICATION_DATA_KEYS.HAS_SNAPSHOT] !== NOTIFICATION_DATA_VALUES.TRUE
  ) {
    return null;
  }

  const clientMessageId = data[NOTIFICATION_DATA_KEYS.CLIENT_MESSAGE_ID];
  const messageType = data[NOTIFICATION_DATA_KEYS.MESSAGE_TYPE];
  const status = data[NOTIFICATION_DATA_KEYS.STATUS];
  const createdAt = data[NOTIFICATION_DATA_KEYS.CREATED_AT];
  const content = optionalString(data[NOTIFICATION_DATA_KEYS.CONTENT]);

  if (
    !isRequiredString(clientMessageId) ||
    !MESSAGE_TYPE_VALUES.includes(
      messageType as (typeof MESSAGE_TYPE_VALUES)[number],
    ) ||
    !MESSAGE_STATUS_VALUES.includes(
      status as (typeof MESSAGE_STATUS_VALUES)[number],
    ) ||
    !isRequiredString(createdAt) ||
    (status !== MESSAGE_STATUS.DELETED && content === null)
  ) {
    return null;
  }

  return {
    clientMessageId,
    replyToMessageId: optionalString(
      data[NOTIFICATION_DATA_KEYS.REPLY_TO_MESSAGE_ID],
    ),
    content,
    messageType: messageType as RealtimeMessageSnapshot['messageType'],
    status: status as RealtimeMessageSnapshot['status'],
    createdAt,
    editedAt: optionalString(data[NOTIFICATION_DATA_KEYS.EDITED_AT]),
    deletedAt: optionalString(data[NOTIFICATION_DATA_KEYS.DELETED_AT]),
  };
}

export function parseMessageEvent(
  remoteMessage: RemoteMessage,
): MessageNotificationData | null {
  const data = remoteMessage.data;

  if (!data) {
    return null;
  }

  const eventId = data[NOTIFICATION_DATA_KEYS.EVENT_ID];
  const eventType = data[NOTIFICATION_DATA_KEYS.EVENT_TYPE];
  const aggregateId = data[NOTIFICATION_DATA_KEYS.AGGREGATE_ID];
  const conversationId = data[NOTIFICATION_DATA_KEYS.CONVERSATION_ID];
  const messageId = data[NOTIFICATION_DATA_KEYS.MESSAGE_ID];
  const senderId = data[NOTIFICATION_DATA_KEYS.SENDER_ID];
  const senderName = data[NOTIFICATION_DATA_KEYS.SENDER_NAME];
  const notificationContent = optionalString(
    data[NOTIFICATION_DATA_KEYS.CONTENT],
  );
  const senderAvatarUrl = optionalString(
    data[NOTIFICATION_DATA_KEYS.SENDER_AVATAR_URL],
  );
  const userId = data[NOTIFICATION_DATA_KEYS.USER_ID];
  const messageType = data[NOTIFICATION_DATA_KEYS.MESSAGE_TYPE];
  const rawVersion = data[NOTIFICATION_DATA_KEYS.VERSION];
  const version = Number(rawVersion);

  if (
    !isRequiredString(eventId) ||
    !isMessageEventType(eventType) ||
    !isRequiredString(aggregateId) ||
    !isRequiredString(conversationId) ||
    !isRequiredString(messageId) ||
    !isRequiredString(senderId) ||
    !isRequiredString(senderName) ||
    !isRequiredString(userId) ||
    !isRequiredString(messageType) ||
    !Number.isInteger(version) ||
    version < 1
  ) {
    return null;
  }

  return {
    eventId,
    eventType,
    aggregateId,
    conversationId,
    messageId,
    senderId,
    senderAvatarUrl,
    senderName,
    notificationContent,
    userId,
    messageType,
    version,
    snapshot: parseSnapshot(data),
  };
}
