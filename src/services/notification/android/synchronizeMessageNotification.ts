import notifee, {
  AndroidStyle,
  type AndroidMessagingStyle,
} from '@notifee/react-native';
import { Platform } from 'react-native';
import { MESSAGE_EVENT_TYPES } from '../../../constants/messages';
import { NOTIFICATION_TEXT } from '../../../constants/notificationText';
import {
  ANDROID_NOTIFICATION_HISTORY,
  ANDROID_NOTIFICATION_LAUNCH_ACTIVITIES,
  ANDROID_NOTIFICATION_CHANNELS,
  NOTIFICATION_ICONS,
  NOTIFICATION_IDS,
  NOTIFICATION_PRESS_ACTIONS,
} from '../../../constants/notifications';
import { PLATFORMS } from '../../../constants/platform';
import { UI_TEXT } from '../../../constants/uiText';
import type { MessageNotificationData } from '../../../types/notification';
import {
  clearAndroidNotificationHistory,
  getAndroidNotificationHistory,
  saveAndroidNotificationHistory,
  type AndroidNotificationHistoryMessage,
} from './notificationHistory';

const synchronizationQueues = new Map<string, Promise<void>>();

function getNotificationId(conversationId: string): string {
  return `${NOTIFICATION_IDS.MESSAGE_PREFIX}${conversationId}`;
}

function getMessageTimestamp(event: MessageNotificationData): number {
  const timestamp = Date.parse(event.snapshot?.createdAt ?? '');

  return Number.isNaN(timestamp) ? Date.now() : timestamp;
}

function createMessagingStyle(
  userId: string,
  messages: AndroidNotificationHistoryMessage[],
): AndroidMessagingStyle {
  return {
    type: AndroidStyle.MESSAGING,
    person: {
      id: userId,
      name: UI_TEXT.YOU,
    },
    messages: messages.map(message => ({
      text: message.text,
      timestamp: message.timestamp,
      person: {
        id: message.senderId,
        name: message.senderName,
        icon: message.senderAvatarUrl ?? undefined,
      },
    })),
  };
}

async function isNotificationDisplayed(
  conversationId: string,
): Promise<boolean> {
  const notificationId = getNotificationId(conversationId);
  const displayedNotifications = await notifee.getDisplayedNotifications();
  return displayedNotifications.some(
    item => item.notification.id === notificationId,
  );
}

function createHistoryMessage(
  event: MessageNotificationData,
  text: string,
): AndroidNotificationHistoryMessage {
  return {
    messageId: event.messageId,
    text,
    timestamp: getMessageTimestamp(event),
    senderId: event.senderId,
    senderName: event.senderName,
    senderAvatarUrl: event.senderAvatarUrl,
  };
}

async function displayHistory(
  event: MessageNotificationData,
  messages: AndroidNotificationHistoryMessage[],
): Promise<void> {
  const latestMessage = messages[messages.length - 1];

  if (!latestMessage) {
    return;
  }

  await notifee.displayNotification({
    id: getNotificationId(event.conversationId),
    title: latestMessage.senderName,
    body: latestMessage.text,
    data: {
      eventId: event.eventId,
      conversationId: event.conversationId,
      messageId: latestMessage.messageId,
      senderId: latestMessage.senderId,
    },
    android: {
      channelId: ANDROID_NOTIFICATION_CHANNELS.MESSAGES.ID,
      smallIcon: NOTIFICATION_ICONS.SMALL,
      largeIcon: latestMessage.senderAvatarUrl ?? undefined,
      style: createMessagingStyle(event.userId, messages),
      pressAction: {
        id: NOTIFICATION_PRESS_ACTIONS.OPEN_CONVERSATION,
        launchActivity: ANDROID_NOTIFICATION_LAUNCH_ACTIVITIES.DEFAULT,
      },
    },
  });
}

async function displayCreatedMessage(
  event: MessageNotificationData,
): Promise<void> {
  const text =
    event.notificationContent ??
    event.snapshot?.content ??
    NOTIFICATION_TEXT.NEW_MESSAGE;
  const notificationDisplayed = await isNotificationDisplayed(
    event.conversationId,
  );
  const currentHistory = notificationDisplayed
    ? await getAndroidNotificationHistory(event.conversationId)
    : [];
  const messages = [
    ...currentHistory.filter(message => message.messageId !== event.messageId),
    createHistoryMessage(event, text),
  ].slice(-ANDROID_NOTIFICATION_HISTORY.MAX_MESSAGES);

  await displayHistory(event, messages);
  await saveAndroidNotificationHistory(event.conversationId, messages);
}

async function updateDisplayedMessage(
  event: MessageNotificationData,
): Promise<void> {
  if (!(await isNotificationDisplayed(event.conversationId))) {
    await clearAndroidNotificationHistory(event.conversationId);
    return;
  }

  const currentHistory = await getAndroidNotificationHistory(
    event.conversationId,
  );
  const messageIndex = currentHistory.findIndex(
    message => message.messageId === event.messageId,
  );

  if (messageIndex < 0) {
    return;
  }

  const currentMessage = currentHistory[messageIndex];
  const text =
    event.eventType === MESSAGE_EVENT_TYPES.DELETED
      ? NOTIFICATION_TEXT.DELETED_MESSAGE
      : event.notificationContent ??
        event.snapshot?.content ??
        NOTIFICATION_TEXT.NEW_MESSAGE;
  const updatedMessage = {
    ...createHistoryMessage(event, text),
    timestamp: currentMessage.timestamp,
  };
  const messages = currentHistory.map((message, index) =>
    index === messageIndex ? updatedMessage : message,
  );

  await displayHistory(event, messages);
  await saveAndroidNotificationHistory(event.conversationId, messages);
}

export async function dismissMessageNotification(
  conversationId: string,
): Promise<void> {
  if (Platform.OS !== PLATFORMS.ANDROID) {
    return;
  }

  await Promise.all([
    notifee.cancelNotification(getNotificationId(conversationId)),
    clearAndroidNotificationHistory(conversationId),
  ]);
}

async function applyAndroidNotificationEvent(
  event: MessageNotificationData,
): Promise<void> {
  if (event.eventType === MESSAGE_EVENT_TYPES.CREATED) {
    await displayCreatedMessage(event);
    return;
  }

  if (
    event.eventType === MESSAGE_EVENT_TYPES.UPDATED ||
    event.eventType === MESSAGE_EVENT_TYPES.DELETED
  ) {
    await updateDisplayedMessage(event);
  }
}

export function updateAndroidMessageNotification(
  event: MessageNotificationData,
): Promise<void> {
  if (Platform.OS !== PLATFORMS.ANDROID) {
    return Promise.resolve();
  }

  const previous = synchronizationQueues.get(event.conversationId);
  const processing = (previous ?? Promise.resolve())
    .catch(() => undefined)
    .then(() => applyAndroidNotificationEvent(event));
  const queued = processing.finally(() => {
    if (synchronizationQueues.get(event.conversationId) === queued) {
      synchronizationQueues.delete(event.conversationId);
    }
  });

  synchronizationQueues.set(event.conversationId, queued);

  return queued;
}
